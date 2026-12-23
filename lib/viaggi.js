/* Regole dei viaggi di gruppo, in un punto solo: chi si vede, chi ha una pagina,
   quali testi mostrare in ciascuna lingua. */
const { fileLocale } = require("./file-locale.js");

// Il nome del file lo decide il CMS e puo' contenere accenti: nell'indirizzo no.
const slugify = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Due file che differiscono solo per gli accenti darebbero lo stesso indirizzo e
   la build si fermerebbe: il secondo prende "-2". Si contano anche le bozze, cosi'
   l'indirizzo e' lo stesso in anteprima e in produzione. */
const indirizzi = new Map();
function conIndirizzo(tutti) {
  const usati = new Set();
  indirizzi.clear();
  for (const v of [...tutti].sort((a, b) => (a.inputPath < b.inputPath ? -1 : 1))) {
    const base = slugify(v.fileSlug) || "viaggio";
    let slug = base;
    for (let n = 2; usati.has(slug); n++) slug = `${base}-${n}`;
    usati.add(slug);
    indirizzi.set(v.inputPath, slug);
  }
  return tutti;
}

const STATI = ["aperto", "in_preparazione", "completo"];
const PERCORSI = { it: "/viaggi-di-gruppo", en: "/en/group-trips" };

const testo = (v) => (v === null || v === undefined ? "" : String(v).trim());
const lista = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);

/* Descrizione per Google, tagliata a parola intera: sottotitolo e anteprima; se
   mancano, l'inizio del racconto; altrimenti titolo e periodo. */
function descrizione(v) {
  if (v.sottotitolo || v.anteprima) return riassunto(v.sottotitolo, v.anteprima);
  const racconto = v.racconto.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^\s*(#+|[-*]|\d+\.)\s+/gm, "").replace(/[*_`]/g, "");
  return racconto ? riassunto(racconto) : riassunto(v.titolo, v.periodo);
}
function riassunto(...parti) {
  const s = parti.filter(Boolean).join(". ").replace(/\s+/g, " ").replace(/([.!?…])\. /g, "$1 ");
  return s.length <= 160 ? s : s.slice(0, 158).replace(/\s+\S*$/, "") + "…";
}

const visibile = (v) => v.data.pubblicato === true || process.env.ANTEPRIMA === "1";
const statoDi = (v) => (STATI.includes(v.data.stato) ? v.data.stato : "in_preparazione");
const haPagina = (v) => statoDi(v) !== "in_preparazione";
const haInglese = (v) => Boolean(testo(v.data.en?.titolo) && testo(v.data.en?.racconto));
const perOrdine = (a, b) =>
  (a.data.ordine ?? 99) - (b.data.ordine ?? 99) || a.fileSlug.localeCompare(b.fileSlug);

/* I dati di un viaggio nella lingua chiesta. In inglese un testo mancante resta
   vuoto e il suo blocco non compare; fanno eccezione periodo, quota e descrizioni
   delle foto, che ripiegano sull'italiano: "quota su richiesta" sarebbe falso. */
function vista(viaggio, lang) {
  const d = viaggio.data;
  const t = lang === "en" ? d.en || {} : d;
  const slug = indirizzi.get(viaggio.inputPath);
  const o = {
    slug,
    url: `${PERCORSI[lang]}/${slug}.html`,
    ha_pagina: haPagina(viaggio),
    ha_inglese: haInglese(viaggio),
    bozza: d.pubblicato !== true,
    stato: statoDi(viaggio),
    foto: testo(d.foto),
    mappa: testo(d.mappa),
    periodo: testo(t.periodo) || testo(d.periodo),
    quota: testo(t.quota) || testo(d.quota),
    foto_alt: testo(t.foto_alt) || testo(d.foto_alt),
    mappa_alt: testo(t.mappa_alt) || testo(d.mappa_alt),
    itinerario: lista(t.itinerario).filter((g) => testo(g.titolo) || testo(g.testo)),
    sezioni: lista(t.sezioni).filter((s) => testo(s.titolo) && testo(s.testo)),
    galleria: lista(d.galleria)
      .filter((g) => testo(g.foto) && fileLocale(g.foto))
      .map((g) => ({ foto: g.foto, alt: (lang === "en" && testo(g.alt_en)) || testo(g.alt) }))
  };
  for (const campo of ["titolo", "sottotitolo", "durata", "gruppo", "anteprima", "racconto",
    "comprende", "non_comprende", "note_organizzatore"]) o[campo] = testo(t[campo]);
  return o;
}

/* Dati della pagina di un viaggio, usati da viaggio.11tydata.js e en-viaggio.11tydata.js.
   In JavaScript e non nel front matter: li' i testi verrebbero codificati due volte. */
function datiPagina(lang) {
  const messaggio = {
    it: (t) => `Ciao Laura, ho visto il viaggio di gruppo «${t}» e vorrei qualche informazione in più.`,
    en: (t) => `Hi Laura, I saw the group trip “${t}” and I would love some more information.`
  }[lang];
  const altra = lang === "it" ? "en" : "it";
  const v = (data) => vista(data.viaggio, lang);
  return {
    layout: "base.njk",
    lang,
    attiva: "viaggi",
    mostra_cta: false,
    eleventyComputed: {
      permalink: (data) => v(data).url.slice(1),
      titolo_pagina: (data) => v(data).titolo,
      descrizione: (data) => descrizione(v(data)),
      og_foto: (data) => v(data).foto,
      whatsapp_messaggio: (data) => messaggio(v(data).titolo),
      senza_traduzione: (data) => !v(data).ha_inglese,
      // senza traduzione il selettore porta all'elenco nell'altra lingua
      alt_url: (data) =>
        v(data).ha_inglese ? `${PERCORSI[altra]}/${v(data).slug}.html` : `${PERCORSI[altra]}.html`
    }
  };
}

module.exports = { conIndirizzo, visibile, haPagina, haInglese, perOrdine, vista, datiPagina };
