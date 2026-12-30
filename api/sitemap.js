const {
  CATEGORIES,
  appPath,
  formatLastmod,
  getAppCategoryId,
  getPublicApps,
  getSiteUrl
} = require("../lib/seo.js");

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[char]);
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).setHeader("Allow", "GET").end();
  try {
    const siteUrl = getSiteUrl();
    const apps = await getPublicApps();
    const staticPaths = ["/", "/privacy", "/terms", "/about", "/contact"];
    const staticUrls = staticPaths.map(route => ({
      loc: new URL(route, siteUrl).href,
      lastmod: formatLastmod(),
      changefreq: route === "/" ? "daily" : "monthly",
      priority: route === "/" ? "1.0" : "0.5"
    }));
    const categoryUrls = CATEGORIES.map(category => {
      const url = new URL("/", siteUrl);
      url.searchParams.set("category", category.id);
      const latestUpdate = apps
        .filter(app => getAppCategoryId(app) === category.id)
        .map(app => app._updateTime)
        .filter(value => value && !Number.isNaN(Date.parse(value)))
        .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
      return {
        loc: url.href,
        lastmod: formatLastmod(latestUpdate),
        changefreq: "weekly",
        priority: "0.8"
      };
    });
    const appUrls = apps.map(app => ({
      loc: new URL(appPath(app), siteUrl).href,
      lastmod: formatLastmod(app._updateTime),
      changefreq: "weekly",
      priority: app.featured === true ? "0.9" : "0.7"
    }));
    const entries = [...staticUrls, ...categoryUrls, ...appUrls].map(item =>
      `<url><loc>${escapeXml(item.loc)}</loc><lastmod>${item.lastmod}</lastmod><changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`
    ).join("");
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`);
  } catch (error) {
    console.error("Sitemap generation failed", error);
    return res.status(500).end("Unable to generate sitemap");
  }
};
