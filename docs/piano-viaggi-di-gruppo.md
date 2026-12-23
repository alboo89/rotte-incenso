# Viaggi di gruppo: piano e istruzioni per Claude Code

Stato: da realizzare. Obiettivo: online entro la prima settimana di gennaio 2027.

## 1. Cosa ha chiesto Laura

Una sezione per i viaggi di gruppo in programma, costruita a livelli come
https://www.andrealillus.com/photo-tours, dove ogni livello apre il successivo:

| Livello | Sul sito di riferimento | Su Rotte d'incenso |
|---|---|---|
| 1 | Voce di menu «Photo Tours» | Voce «Viaggi di Gruppo», più un pulsante nella card dei Servizi |
| 2 | Elenco a righe (foto, date, nome, stato). La riga si apre: due frasi e «Scopri il programma» | Uguale, con la nostra grafica |
| 3 | Pagina del viaggio: foto, date/durata/gruppo/quota, racconto, mappa, contatto, galleria | Uguale |
| 4 | Fisarmoniche: itinerario, comprende, non comprende, consigli | Uguale, si aprono nella stessa pagina |

Del riferimento si riprende **solo la struttura**. Niente testi, foto, mappe o stile grafico.

**Fuori da questa versione:** mappamondo interattivo, recensioni, newsletter, iscrizione
o pagamento online, modulo dentro la pagina del viaggio, pagine di dettaglio delle destinazioni.

## 2. Decisioni prese

- Menu a 5 voci: Home, Destinazioni, Viaggi di Gruppo, Servizi, Contatti.
- La quota è un campo facoltativo: vuoto = «Quota su richiesta».
- «Richiedi informazioni» porta ai Contatti con il viaggio già indicato.
- Si parte in italiano. La versione inglese di un viaggio esce solo quando è compilata.
- Un blocco senza contenuto non compare.

## 3. Da chiarire con Laura (non blocca lo sviluppo, blocca la pubblicazione)

1. Quali viaggi, con quali date, testi e foto? Ne basta uno completo per uscire.
2. Chi è l'organizzatore dei viaggi e chi incassa? Se è ACT Travel, quali dati e condizioni
   vuole accanto alla quota?
3. La quota va mostrata?
4. Ha una mappa per ogni viaggio, o la si omette?
5. Quali fisarmoniche oltre alle tre fisse? («Consigli attrezzatura» è da fotografi: forse
   «Cosa portare» o «Documenti e visti».)

---

# Istruzioni per Claude Code

Leggi prima `README.md`, `.eleventy.js`, `src/_includes/base.njk`,
`src/_includes/pagina-destinazioni.njk`, `src/_includes/pagina-contatti.njk` e `src/admin/config.yml`.

## Regole

- `git pull --rebase` prima di iniziare e prima di ogni merge: Laura salva dal CMS su `main`.
- Lavora sui branch indicati in «Ordine di pubblicazione», mai direttamente
  su `main`. **Non fare push o merge su `main` senza conferma di Alberto**: fino al primo rilascio ogni push su `main` pubblica il sito.
- Non modificare i contenuti scritti da Laura (`src/_data/*.json`, `src/destinazioni/*.md`),
  salvo i campi nuovi indicati qui.
- Usa i token esistenti (`bg-base`, `bg-alt`, `text-h2`, `font-label`…). Niente nuovi colori o
  dimensioni arbitrarie. Attenzione: `rounded-full` vale 0.75rem; per un cerchio usa `rounded-[50%]`.
- Nessuna risorsa da terze parti: il sito non ha banner cookie proprio per questo.
- `config.yml`: modificalo in modo programmatico (PyYAML, `sort_keys=False`) conservando il
  commento in testa. In passato i find-replace lo hanno corrotto.
- Un commit per fase.

## Fase 0: anteprima automatica e pubblicazione con un clic

L'hosting resta su Netlify. Sul piano Free ogni deploy di **produzione** costa 15 crediti su 300 al
mese, anche se la build avviene su GitHub Actions; a crediti finiti il sito può andare in pausa.
I deploy di **anteprima** costano 0 crediti. Quindi:

| Azione | Risultato | Crediti |
|---|---|---|
| Laura salva, o Alberto fa push su `main` | si aggiorna l'anteprima | 0 |
| Laura clicca «Publish Changes», o Alberto lancia il workflow a mano | si aggiorna il sito vero | 15 |

Indirizzo fisso dell'anteprima: `https://anteprima--super-sorbet-8fbfa0.netlify.app`

- `config.yml`, sezione `backend`: `skip_ci: false`. **Non `true`**: fermerebbe anche l'anteprima.
  Serve definirlo perché compaia il pulsante «Publish Changes», che invia l'evento
  `repository_dispatch` di tipo `sveltia-cms-publish`.
- Workflow: `push` su `main` → anteprima; `repository_dispatch` e `workflow_dispatch` →
  produzione. **Un push non deve mai pubblicare in produzione.** Gruppi di concorrenza separati,
  così un salvataggio non annulla una pubblicazione in corso.
- Anteprima: build con `ANTEPRIMA=1`, poi
  `npx --yes netlify-cli@27 deploy --no-build --dir=_site --alias=anteprima`.
- Produzione: build normale, poi lo stesso comando con `--prod` e senza `--alias`.
- `--no-build` è necessario in entrambi: la CLI altrimenti rilancia la build per conto suo.
- `ANTEPRIMA=1` mostra una fascia «Anteprima: non ancora pubblicato», include le bozze dei viaggi e
  mette `noindex` in ogni pagina. Il `noindex` dell'anteprima deve restare anche dopo la Fase 7.
- Il modulo contatti nell'anteprima non deve inviare: disabilita il pulsante e spiega perché.
- L'anteprima è raggiungibile da chiunque abbia il link: niente dati riservati nelle bozze.
- Il messaggio di deploy deve reggere anche senza `head_commit`.
- Guida PDF (`scripts/genera-guida-pdf.py`): «salva, guarda l'anteprima, poi Publish Changes» in
  tutti i punti che dicono che basta salvare. Rigenera e controlla ogni pagina a occhio.
- README e commento in testa a `config.yml`: descrivi il nuovo flusso e togli l'affermazione che i
  deploy non consumano crediti.

Documentazione: https://sveltiacms.app/en/docs/deployments e https://cli.netlify.com/commands/deploy/

Dopo il rilascio va provato: un salvataggio cambia l'anteprima e non il sito; «Publish Changes»
aggiorna il sito con un solo run; nella pagina dei consumi Netlify l'anteprima non scala crediti.

## Fase 1: dati

Crea `src/viaggi/` con un file `.md` per viaggio e `src/viaggi/viaggi.json`:
`{ "tags": "viaggio", "layout": null, "permalink": false }`.

Tutto il contenuto sta nel front matter:

| Campo | Tipo | Note |
|---|---|---|
| `pubblicato` | booleano, default false | false = non esce nel sito |
| `stato` | `aperto` / `in_preparazione` / `completo` | etichette: Programma disponibile / In preparazione / Al completo |
| `ordine` | numero | ordine nell'elenco |
| `titolo`, `sottotitolo` | testo | |
| `periodo` | testo libero | «Dal 17 al 27 febbraio 2027». **Non chiamarlo `date`**: è riservato da Eleventy |
| `durata`, `gruppo`, `quota` | testo libero | facoltativi |
| `foto`, `foto_alt` | immagine, testo | |
| `anteprima` | testo | le due frasi nella riga aperta |
| `racconto` | markdown | «Cosa aspettarti» |
| `mappa`, `mappa_alt` | immagine, testo | facoltativi |
| `itinerario` | lista di `{giorno, titolo, testo}` | `testo` in markdown |
| `comprende`, `non_comprende` | testo, una voce per riga | più comodo da incollare di una lista |
| `sezioni` | lista di `{titolo, testo}` | fisarmoniche libere |
| `galleria` | lista di `{foto, alt}` | |
| `note_organizzatore` | markdown | organizzatore e condizioni, sotto la quota |
| `en` | oggetto con gli stessi testi | la versione EN esce solo se `en.titolo` e `en.racconto` sono compilati |

In `.eleventy.js`:

- collezione `viaggi`: solo `pubblicato: true`, ordinati per `ordine`. Con la variabile
  d'ambiente `ANTEPRIMA=1` include anche le bozze;
- collezione `viaggiEn`: sottoinsieme con l'inglese compilato;
- filtro `md` con markdown-it e `html: false` (dichiaralo tra le dipendenze) e filtro `righe`,
  che divide per a capo e scarta le righe vuote;
- shortcode `foto` con `@11ty/eleventy-img`: WebP + JPEG, larghezze 640/1200/1920, `loading="lazy"`
  tranne la foto di apertura. Laura carica file fino a 1,5 MB, anche con estensione `.JPG`.
  Deve gestire i percorsi `/assets/img/...` del CMS e non far fallire la build se il file manca.

Aggiungi un viaggio di esempio **inventato** con `pubblicato: false`, per provare tutti i blocchi.

## Fase 2: menu e layout

Il menu oggi usa indici numerici: inserire una voce in mezzo rompe altri punti.

- `ui.json`: aggiungi la voce dopo Destinazioni e una chiave `contatti_url` per lingua.
- `base.njk`: sostituisci i tre `t.nav[3][1]` («Prenota», menu mobile, CTA) con `t.contatti_url`.
- `attiva`: aggiorna Servizi e Contatti in tutte le pagine IT ed EN, o passa a chiavi testuali.
- La voce inglese «Group Trips» compare, nel menu e nel footer, solo se `collections.viaggiEn` non è vuota.
- `base.njk` deve reggere una pagina senza traduzione: niente `hreflang` verso l'altra lingua, e il
  selettore porta all'elenco inglese.
- `og:image`: usa la foto del viaggio quando c'è.
- Controlla il menu tra 768 e 1100 px: con 5 voci può andare a capo. Se serve, alza il breakpoint
  del menu mobile, anche in `brand.js` (`min-width: 768px`).

## Fase 3: elenco

`/viaggi-di-gruppo.html` e `/en/group-trips.html`, con template comune `pagina-viaggi.njk`.

- Intestazione come nelle altre pagine. Titolo e introduzione in `src/_data/pagina_viaggi.json`,
  con `it` ed `en`, modificabili dal CMS.
- Ogni viaggio è una riga `<details>`: miniatura, periodo, titolo, stato, icona che ruota.
  Su mobile la riga si impila senza scorrimento orizzontale.
- Aperta, mostra `anteprima` e un pulsante: «Scopri il viaggio» oppure, se `in_preparazione`,
  «Avvisami», che porta ai Contatti.
- Senza viaggi pubblicati: un messaggio breve e il link ai Contatti.
- In Servizi aggiungi alle voci i campi facoltativi `link` e `link_testo`; il pulsante appare se
  compilati. Impostali solo sulla card «Viaggi di Gruppo» italiana. Il «Coming Soon» lo toglie Laura.

## Fase 4: pagina del viaggio

`/viaggi-di-gruppo/<slug>.html` e `/en/group-trips/<slug>.html`, generate con la paginazione
(`size: 1`) sulle due collezioni. Lo slug viene dal nome del file. I viaggi `in_preparazione`
non hanno una pagina.

Ordine dei blocchi:

1. foto di apertura con titolo e sottotitolo, leggibili su qualsiasi foto;
2. fascia con periodo, durata, gruppo, quota (2×2 su mobile);
3. due colonne: racconto e, a lato, mappa e riquadro «Ti interessa questo viaggio?»;
   su mobile il riquadro va dopo il racconto;
4. fisarmoniche: Itinerario, La quota comprende, La quota non comprende, `sezioni`;
5. `note_organizzatore`;
6. galleria a griglia, senza librerie;
7. link «Tutti i viaggi di gruppo». Il CTA generico va spento: c'è già il riquadro.

Per le fisarmoniche usa `<details>/<summary>`, chiuse in partenza e con lo stile delle FAQ della
Home: funzionano da tastiera e senza JavaScript. Non riusare `toggleFaq`, legata a id numerici.
Icone: solo quelle in `icone.json`. Se ne serve una nuova, rilancia `scripts/subset-icone.py`.

## Fase 5: richiesta informazioni

I pulsanti portano a `/contatti.html?viaggio=<slug>` (EN: `/en/contact.html?viaggio=<slug>`).

- La pagina Contatti contiene l'elenco slug → titolo dei viaggi. Uno slug sconosciuto va ignorato:
  non scrivere mai nella pagina il testo preso dall'URL.
- Con uno slug valido: mostra «Richiesta per: <titolo>», aggiungi il campo `viaggio` e il titolo
  all'oggetto della mail.
- Nascondi **e disabilita** Stile di viaggio e Budget, che sono obbligatori e qui non hanno senso,
  più Destinazione e Durata.
- Senza parametro il modulo resta identico a oggi.
- Nella pagina del viaggio anche il messaggio WhatsApp precompilato cita il titolo.

## Fase 6: backoffice e guida

- `config.yml`: collezione `viaggi` (cartella, `create: true`) dopo Destinazioni, e file per
  `pagina_viaggi.json`. Etichette in italiano con un suggerimento sui campi meno ovvi; l'oggetto
  `en` chiuso in partenza. Campi `link` e `link_testo` nei Servizi.
- Verifica la sintassi sulla documentazione di Sveltia CMS e prova in locale con «Work with Local
  Repository»: crea, salva e riapri un viaggio completo.
- `sitemap.njk`: aggiungi elenco e viaggi, con le alternanze solo dove esiste la traduzione.
- `scripts/genera-guida-pdf.py`: nuova pagina sui viaggi di gruppo e data. Rigenera il PDF e
  controlla ogni pagina a occhio: riquadri sovrapposti e testo oltre i margini sono già capitati.
- Aggiorna il README.

## Fase 7: apertura ai motori di ricerca

Si realizza subito dopo la Fase 0, sullo stesso branch ma in un commit separato. Non serve
aspettare i viaggi di gruppo.

- `base.njk`: togli il meta `noindex`. `robots.txt`: `Allow: /` e riga `Sitemap:` con URL assoluto.
  Vanno cambiati insieme.
- `/admin/` resta `noindex`. Non bloccarlo in `robots.txt`: Google non leggerebbe il `noindex`.
- Sitemap: solo pagine pubblicate, senza bozze né redirect, URL identici ai canonical.
- Ogni pagina: titolo e descrizione propri, un solo `h1`.
- Da segnalare a Laura, senza riscriverle: la consulenza è di 30 minuti in alcuni testi, 30-45 o 45
  in altri; la card inglese «Tailor-Made Itineraries» mostra ancora «From €250», mentre quella
  italiana non ha più un prezzo.
- Le 8 foto grandi pesano 1-1,5 MB l'una: crea qui lo shortcode `foto` descritto nella Fase 1 e
  usalo in Home e Destinazioni, mantenendo l'aspetto attuale. La Fase 1 poi lo riusa.
- Togli i promemoria sul lancio da README e `netlify.toml`.

Passi di Alberto: proprietà «Dominio» su Google Search Console, record TXT di verifica su Aruba,
invio di `https://www.rottedincenso.it/sitemap.xml`, richiesta di indicizzazione della Home.
L'indicizzazione può richiedere giorni o settimane.

## Verifiche prima di chiedere conferma

- [ ] `npm ci && npm run build` da un clone pulito
- [ ] Senza `ANTEPRIMA=1` il viaggio di esempio non compare in nessun file di `_site`, sitemap compresa
- [ ] Con `ANTEPRIMA=1`: viaggio completo, viaggio con i soli campi minimi, `in_preparazione`, `completo`
- [ ] Zero viaggi pubblicati: elenco e menu restano corretti
- [ ] Viaggio con e senza inglese: selettore lingua e `hreflang` corretti
- [ ] «Prenota una Consulenza» e il CTA portano ancora ai Contatti, in entrambe le lingue
- [ ] Voce di menu attiva corretta su tutte le pagine
- [ ] Modulo: con slug valido, slug inventato e senza parametro. Non inviare richieste reali
- [ ] Screenshot a 375, 768, 1024 e 1440 px di elenco, viaggio, Servizi e Contatti
- [ ] Fisarmoniche da tastiera e con JavaScript disattivato
- [ ] Nessuna richiesta a domini esterni al caricamento

Per mostrare a Laura un branch non ancora unito, senza toccare la sua anteprima abituale:

```
ANTEPRIMA=1 npm run build && npx netlify-cli@27 deploy --no-build --dir=_site --alias=viaggi
```

## Ordine di pubblicazione

Un push su `main` aggiorna solo l'anteprima: per andare online serve lanciare il workflow a mano
(15 crediti).

1. **Primo rilascio: Fasi 0 e 7**, branch `pubblicazione-e-google`. Prima del merge Alberto avvisa
   Laura del nuovo pulsante «Publish Changes». Dopo il
   push controlla l'anteprima e lancia il workflow a mano: senza questa prima pubblicazione Laura
   non vede il pulsante. Poi completa i passi su Search Console.
2. **Secondo rilascio: Fasi 1-6**, branch `viaggi-di-gruppo`, quando Laura approva l'anteprima e la
   sezione 3 è chiusa. Ricompila **senza** `ANTEPRIMA=1`, `git pull --rebase`, merge su `main`,
   push, controllo dell'anteprima, workflow a mano.
3. Laura inserisce il primo viaggio, lo guarda in anteprima, lo segna come pubblicato e clicca «Publish Changes».

## Già fatto (23 dicembre 2026)

- Servizi: descrizione, punti elenco e prezzo sono facoltativi; se vuoti il blocco non compare.
  Eliminato il prezzo «.» da «Viaggi su Misura».
- «Tailandia» corretto in «Thailandia» nella descrizione della pagina Destinazioni.
- `deploy.yml`: controllo dei segreti e pulizia degli spazi.
