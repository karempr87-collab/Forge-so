const { getSiteUrl } = require("../lib/seo.js");

module.exports = function handler(req, res) {
  if (req.method !== "GET") return res.status(405).setHeader("Allow", "GET").end();
  try {
    const siteUrl = getSiteUrl();
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600");
    return res.status(200).send([
      "User-agent: *",
      "Allow: /",
      "Allow: /app/",
      "Allow: /privacy",
      "Allow: /terms",
      "Disallow: /admin.html",
      "Disallow: /admin/",
      "Disallow: /account",
      "Disallow: /profile",
      "Disallow: /library",
      "Disallow: /submit",
      "",
      `Sitemap: ${siteUrl}/sitemap.xml`,
      ""
    ].join("\n"));
  } catch (error) {
    console.error("Robots generation failed", error);
    return res.status(500).end("Unable to generate robots.txt");
  }
};
