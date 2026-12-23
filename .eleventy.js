module.exports = function (eleventyConfig) {
  // Asset statici copiati cosi' come sono
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });

  // ANTEPRIMA=1 npm run build: fascia di avviso, noindex, modulo contatti spento.
  // Si chiama modo_anteprima perche' "anteprima" e' un campo dei viaggi di gruppo.
  eleventyConfig.addGlobalData("modo_anteprima", process.env.ANTEPRIMA === "1");

  // Le destinazioni ordinate per campo "ordine"
  eleventyConfig.addCollection("destinazioni", function (api) {
    return api.getFilteredByGlob("src/destinazioni/*.md")
      .sort((a, b) => (a.data.ordine || 99) - (b.data.ordine || 99));
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
