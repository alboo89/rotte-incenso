const fs = require("node:fs");
const path = require("node:path");
const markdownIt = require("markdown-it");
const viaggi = require("./lib/viaggi.js");

// Testi scritti nel CMS: niente HTML e niente immagini (le foto hanno i loro campi,
// e una da un altro sito farebbe partire richieste a terzi). I titoli diventano
// tutti h3, cosi' l'h1 della pagina resta uno solo.
const md = markdownIt({ html: false }).disable("image");
md.renderer.rules.heading_open = () => "<h3>";
md.renderer.rules.heading_close = () => "</h3>\n";

const escAttr = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const RIDOTTE = {
  outputDir: "_site/assets/img/ridotte/",
  urlPath: "/assets/img/ridotte/",
  fixOrientation: true // le foto da telefono possono essere ruotate solo nei metadati
};

/* Percorso sotto src/ di un file indicato dal CMS, o null se non c'e'. */
function fileLocale(src) {
  let file = String(src);
  try { file = decodeURI(file); } catch { /* un % nel nome: si usa cosi' com'e' */ }
  file = path.join("src", file);
  return file.startsWith(path.join("src", "assets") + path.sep) && fs.existsSync(file) ? file : null;
}

/* {% foto "/assets/img/x.jpg", "descrizione", { classe, sizes, apertura } %}
   Genera WebP + JPEG in tre larghezze (PNG al posto del JPEG se l'originale e'
   PNG, per non perdere la trasparenza). "sizes" e' la larghezza a cui la foto
   viene davvero disegnata; "apertura: true" solo per la foto in cima alla pagina.
   Se il file manca o non si puo' leggere, avvisa e la build prosegue. */
async function foto(src, alt, { classe = "", sizes = "100vw", apertura = false } = {}) {
  if (!src) return "";
  const file = fileLocale(src);
  if (!file) {
    console.warn(`[foto] file mancante, foto saltata: ${src}`);
    return "";
  }
  const attributi = {
    alt: String(alt ?? ""),
    class: classe,
    sizes,
    loading: apertura ? "eager" : "lazy",
    decoding: "async",
    ...(apertura && { fetchpriority: "high" })
  };
  try {
    const { default: Image } = await import("@11ty/eleventy-img");
    const metadati = await Image(file, {
      widths: [640, 1200, 1920],
      formats: ["webp", /\.png$/i.test(file) ? "png" : "jpeg"],
      ...RIDOTTE
    });
    return Image.generateHTML(metadati, attributi);
  } catch (errore) {
    console.warn(`[foto] non riesco a ridurre ${src}, uso l'originale: ${errore.message}`);
    return `<img src="${escAttr(src)}" alt="${escAttr(alt)}" class="${escAttr(classe)}" loading="${attributi.loading}"/>`;
  }
}

/* Indirizzo della foto per le anteprime social: un JPEG da 1200 px, perche'
   WhatsApp scarta le immagini pesanti. Senza foto, l'immagine generica. */
async function fotoSocial(src) {
  const generica = "/assets/img/og-image.png";
  const file = src && fileLocale(src);
  if (!file) return generica;
  try {
    const { default: Image } = await import("@11ty/eleventy-img");
    const { jpeg } = await Image(file, { widths: [1200], formats: ["jpeg"], ...RIDOTTE });
    return jpeg[0].url;
  } catch {
    return generica;
  }
}

module.exports = function (eleventyConfig) {
  // Asset statici copiati cosi' come sono
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });

  // ANTEPRIMA=1 npm run build: fascia di avviso, noindex, modulo contatti spento.
  // Si chiama modo_anteprima perche' "anteprima" e' un campo dei viaggi di gruppo.
  eleventyConfig.addGlobalData("modo_anteprima", process.env.ANTEPRIMA === "1");

  eleventyConfig.addAsyncShortcode("foto", foto);
  eleventyConfig.addAsyncShortcode("foto_social", fotoSocial);

  // Le destinazioni ordinate per campo "ordine"
  eleventyConfig.addCollection("destinazioni", function (api) {
    return api.getFilteredByGlob("src/destinazioni/*.md")
      .sort((a, b) => (a.data.ordine || 99) - (b.data.ordine || 99));
  });

  // Viaggi di gruppo: le bozze compaiono solo con ANTEPRIMA=1. Chi e' ancora in
  // preparazione sta nell'elenco ma non ha una pagina sua (collezioni "Pagine").
  const raccolta = (nome, ...filtri) =>
    eleventyConfig.addCollection(nome, (api) =>
      api.getFilteredByGlob("src/viaggi/*.md")
        .filter((v) => viaggi.visibile(v) && filtri.every((f) => f(v)))
        .sort(viaggi.perOrdine));
  raccolta("viaggi");
  raccolta("viaggiEn", viaggi.haInglese);
  raccolta("viaggiPagine", viaggi.haPagina);
  raccolta("viaggiPagineEn", viaggi.haPagina, viaggi.haInglese);

  eleventyConfig.addWatchTarget("./lib/");
  eleventyConfig.addFilter("vista", viaggi.vista);
  eleventyConfig.addFilter("md", (s) => md.render(String(s ?? "")));
  eleventyConfig.addFilter("righe", (s) =>
    String(s ?? "").split(/\r?\n/).map((r) => r.trim()).filter(Boolean));
  // Valore da scrivere dentro uno <script>: "<" codificato, cosi' non puo' chiuderlo
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v ?? null).replace(/</g, "\\u003c"));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
