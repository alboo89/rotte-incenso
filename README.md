# Rotte d'incenso — sito di produzione

Eleventy (generatore statico) + Sveltia CMS (backoffice) + Tailwind compilato in build.
Nessun database, nessun costo di hosting: i contenuti sono file nel repository.

## Struttura

```
src/
  _includes/base.njk     layout unico: navbar, footer, CTA, WhatsApp
  _data/sito.json        contatti, WhatsApp, CTA, chiave form   ← editabile dal CMS
  _data/home.json        tutti i testi della Home               ← editabile dal CMS
  _data/servizi.json     pagina Servizi                         ← editabile dal CMS
  _data/contatti.json    pagina Contatti (incluse fasce budget) ← editabile dal CMS
  _data/pagina_viaggi.json  titolo e intro di «Viaggi di Gruppo» ← editabile dal CMS
  _data/ui.json          menu, etichette e pulsanti (IT/EN)
  destinazioni/*.md      una destinazione per file              ← editabile dal CMS
  viaggi/*.md            un viaggio di gruppo per file          ← editabile dal CMS
  admin/                 il backoffice (Sveltia CMS)
  assets/                brand.css, brand.js, immagini
lib/viaggi.js            regole dei viaggi di gruppo
tailwind.config.js       token di design (colori, tipografia)
```

## Comandi

```
npm install        una tantum
npm run dev        anteprima locale su http://localhost:8080
npm run build      genera il sito in _site/
```

## Messa online (una tantum)

1. Creare un repository GitHub e caricare questa cartella.
2. In `src/admin/config.yml` sostituire `IL-TUO-UTENTE/IL-TUO-REPO` col nome vero del repo.
3. Collegare il repo a Netlify e impostare la pubblicazione (vedi «Pubblicazione»).
4. Registrarsi su web3forms.com (gratis), ottenere la Access Key e inserirla
   dal CMS in Impostazioni → Chiave Web3Forms. Le richieste del form arrivano
   via email a Laura.
5. Per il login di Laura al backoffice: su GitHub creare una OAuth App
   (Settings → Developer settings) e configurarla su Netlify
   (Site settings → Access control → OAuth). Laura entra su /admin/ col suo
   account GitHub (da invitare come collaboratore del repo).

## Pubblicazione

| Azione | Risultato | Crediti Netlify |
|---|---|---|
| Laura salva dal CMS, o push su `main` | si aggiorna l'**anteprima** | 0 |
| «Publish Changes» nel backoffice, o workflow lanciato a mano | si aggiorna il **sito vero** | 15 |

Anteprima, a indirizzo fisso: https://anteprima--super-sorbet-8fbfa0.netlify.app
È raggiungibile da chiunque abbia il link: niente dati riservati nelle bozze.

Il sito **non viene compilato da Netlify**: lo compila GitHub Actions
(`.github/workflows/deploy.yml`), illimitato sui repository pubblici, e poi carica su
Netlify la cartella `_site` già pronta. I deploy di produzione costano comunque: sul
piano Free sono 15 crediti l'uno su 300 al mese, e a crediti finiti il sito va in
pausa. Conviene quindi raccogliere più modifiche e pubblicarle insieme.

Il pulsante «Publish Changes» compare perché in `src/admin/config.yml` è definito
`skip_ci: false`. Non metterlo a `true`: fermerebbe anche l'anteprima.

Per pubblicare a mano: tab Actions → «Pubblica il sito» → Run workflow (ramo `main`),
oppure `gh workflow run deploy.yml --ref main`.

La build di anteprima si prova in locale con `ANTEPRIMA=1 npm run build`: aggiunge la
fascia «Anteprima: non ancora pubblicato» e il `noindex`, include le bozze dei viaggi e
disattiva il modulo contatti.

Perché funzioni servono, una tantum:

1. Su Netlify, un token personale (User settings → Applications → New access token)
   e l'ID del progetto (Project configuration → Project ID).
2. Su GitHub, Settings → Secrets and variables → Actions, due segreti:
   `NETLIFY_AUTH_TOKEN` e `NETLIFY_SITE_ID`.
3. Sempre su Netlify, **disattivare le build automatiche** (Project configuration →
   Build & deploy → Stop builds): altrimenti ogni push pubblicherebbe in produzione
   per conto suo, consumando crediti.

## Privacy e cookie

Privacy e Cookie Policy esistono in IT ed EN, linkate nel footer. Il sito è costruito per
non usare cookie né tracker — font self-hosted, nessuna richiesta a terzi al
caricamento — quindi NON serve il banner di consenso. Titolare: Laura Atzori (persona
fisica, niente P.IVA da esporre finché lavora con ritenuta d'acconto). Resta consigliata
una revisione legale del testo. Se in futuro si aggiunge marketing, servirà il banner.

## Viaggi di gruppo

Un file per viaggio in `src/viaggi/`, tutto nel front matter. Le regole stanno in
`lib/viaggi.js`:

- `pubblicato: false` → il viaggio esce solo nella build di anteprima, segnato «Bozza»;
- `stato: in_preparazione` → solo una riga nell'elenco, senza pagina;
- la versione inglese esce solo con `en.titolo` e `en.racconto` compilati. «Group Trips»
  compare nel menu e nella sitemap quando c'è almeno un viaggio tradotto;
- l'indirizzo della pagina viene dal nome del file: rinominarlo rompe i link già condivisi.

I pulsanti portano a `/contatti.html?viaggio=<slug>`: `brand.js` prende il titolo da un
elenco scritto nella pagina, mai dall'URL.

`esempio-isole-di-sarame.md` è inventato e non pubblicato: si può eliminare quando c'è un
viaggio vero, insieme a `src/assets/img/mappa-segnaposto.png`.

## Fotografie

Lo shortcode `foto` (in `.eleventy.js`) riduce in build le foto caricate dal CMS: WebP e
JPEG a 640, 1200 e 1920 pixel. Se un file manca, la build avvisa e prosegue senza.

```
{% foto "/assets/img/x.jpg", "descrizione", { classe: "w-full", sizes: "50vw", apertura: true } %}
```

`sizes` è la larghezza a cui la foto viene mostrata; `apertura: true` va messo solo sulla
foto in cima alla pagina, perché le altre si caricano scorrendo.

## Bilingue

Il sito è in italiano (alla radice) e inglese (sotto `/en/`, con slug propri:
`/en/destinations.html`, `/en/services.html`, `/en/contact.html`). Il selettore
IT/EN in navbar porta alla pagina corrispondente nell'altra lingua. Ogni coppia
di pagine è collegata con `hreflang` (anche nella sitemap), quindi Google serve
la lingua giusta a ciascun visitatore.

I contenuti inglesi sono file separati (`home_en.json`, `servizi_en.json`,
`contatti_en.json`, più i campi `titolo_en`/`descrizione_en` nelle destinazioni):
Laura li modifica dal CMS esattamente come quelli italiani. Le traduzioni
attuali sono una prima stesura da rivedere.

## SEO — già incluso

- meta description per pagina (modificabile dal CMS), canonical, hreflang it/en/x-default
- Open Graph (titolo, descrizione, immagine `og-image.png` generata dal logo)
- `sitemap.xml` con le pagine e i viaggi pubblicati, e le alternanze dove c'è la traduzione
- favicon e apple-touch-icon
- semantica corretta (h1 unico, landmark), alt sulle immagini, CSS statico leggero

- `robots.txt` aperto, con l'indirizzo della sitemap
- `noindex` solo su `/admin/` e in tutte le pagine dell'anteprima

## SEO — Google Search Console

1. Aggiungere una proprietà «Dominio» per `rottedincenso.it` e verificarla con il
   record TXT nel DNS di Aruba.
2. Inviare `https://www.rottedincenso.it/sitemap.xml`.
3. Richiedere l'indicizzazione della Home. Possono servire giorni o settimane.

Nel tempo contano i contenuti: un sito di poche pagine si posiziona sul nome del brand,
non su «viaggi su misura vietnam».

## Guida per Laura

`docs/Guida-backoffice-Rotte-dincenso.pdf` — 10 pagine: come funziona, accesso,
modifica testi, fotografie, destinazioni, viaggi di gruppo, catalogo completo delle icone, bilingue
e cosa fare se qualcosa va storto. Da rigenerare se cambiano le icone o il flusso:

```
python3 scripts/genera-guida-pdf.py    # richiede reportlab, fonttools, brotli
```

Il catalogo delle icone nella guida si costruisce da `src/_data/icone.json`, quindi
resta allineato al menu del CMS da solo. Lo script pesca i font dal repository e i
codepoint delle icone da `node_modules` (serve `npm install`), perché ReportLab non
applica le legature OpenType: scrivere «favorite» stamperebbe la parola, non l'icona.

## Icone

`src/_data/icone.json` è la fonte unica: alimenta il menu a tendina del CMS
(Laura sceglie da un elenco, non scrive nomi a mano) e il subset del font.
Dopo averla modificata, rilanciare:

```
python3 scripts/subset-icone.py    # rigenera il font ridotto (richiede fonttools, brotli)
```

Lo script verifica 1:1 che ogni nome abbia la sua legatura: se un nome non esiste,
si ferma invece di produrre un font incompleto.

## Cosa modifica Laura dal CMS

Tutti i testi delle pagine in entrambe le lingue, le foto (caricamento diretto), le
destinazioni e i viaggi di gruppo (aggiunta/rimozione/riordino), le FAQ, le etichette e le
fasce di budget del form, il numero e i messaggi WhatsApp, i testi della CTA e le
descrizioni SEO. Ogni salvataggio aggiorna l'anteprima in un paio di minuti; il sito
vero cambia solo con «Publish Changes».
