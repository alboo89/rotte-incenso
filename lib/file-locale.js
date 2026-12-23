const fs = require("node:fs");
const path = require("node:path");

/* Percorso sotto src/ di un file indicato dal CMS, o null se non c'e'. */
function fileLocale(src) {
  let file = String(src);
  try { file = decodeURI(file); } catch { /* un % nel nome: si usa cosi' com'e' */ }
  file = path.join("src", file);
  return file.startsWith(path.join("src", "assets") + path.sep) && fs.existsSync(file) ? file : null;
}

module.exports = { fileLocale };
