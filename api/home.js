const fs = require("fs");
const path = require("path");
const {
  CATEGORIES,
  getCategoryLabel,
  getRequestLanguage,
  getSiteUrl
} = require("../lib/seo.js");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function meta(name, content, property = false) {
  const key = property ? "property" : "name";
  return `<meta ${key}="${name}" content="${escapeHtml(content)}">`;
}

function injectHomepageSeo(html, siteUrl, language, categoryId) {
  const category = getCategoryLabel(categoryId, language);
  const title = language === "en"
    ? `Free Android Apps Download${category ? ` - ${category}` : ""} | Forge`
    : `تحميل تطبيقات أندرويد مجانية${category ? ` - ${category}` : ""} | Forge`;
  const description = language === "en"
    ? category
      ? `Browse and download free Android apps in ${category} on Forge, with clear app details and direct download links.`
      : "Download free Android apps from Forge. Discover useful tools, games, education, entertainment, and productivity apps with clear details and direct download links."
    : category
      ? `تصفح وحمّل تطبيقات أندرويد مجانية في تصنيف ${category} من Forge، مع معلومات واضحة وروابط تحميل مباشرة.`
      : "حمّل تطبيقات أندرويد مجانية من Forge. اكتشف أدوات وألعاب وتطبيقات تعليم وترفيه وإنتاجية مع معلومات واضحة وروابط تحميل مباشرة.";
  const canonicalUrl = new URL("/", siteUrl);
  if (categoryId) canonicalUrl.searchParams.set("category", categoryId);
  const canonical = canonicalUrl.href;
  const image = new URL("/assets/logo-512.png", siteUrl).href;
  const tags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    meta("description", description),
    meta("og:type", "website", true),
    meta("og:url", canonical, true),
    meta("og:title", title, true),
    meta("og:description", description, true),
    meta("og:image", image, true),
    meta("og:image:alt", "Forge", true),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:title", title),
    meta("twitter:description", description),
    meta("twitter:image", image),
    meta("twitter:image:alt", "Forge")
  ].join("\n");

  return html
    .replace(/<html\b[^>]*>/i, `<html lang="${language}" dir="${language === "ar" ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\s+name=["']description["'][^>]*>/i, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*>/i, "")
    .replace(/<\/head>/i, () => tags + "\n</head>");
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).setHeader("Allow", "GET").end();
  try {
    const siteUrl = getSiteUrl();
    const language = getRequestLanguage(req);
    const requestedCategory = typeof req.query?.category === "string" ? req.query.category : "";
    const categoryId = CATEGORIES.some(category => category.id === requestedCategory)
      ? requestedCategory
      : "";
    const template = await fs.promises.readFile(path.join(__dirname, "..", "index.html"), "utf8");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Vary", "Accept-Language");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).send(injectHomepageSeo(template, siteUrl, language, categoryId));
  } catch (error) {
    console.error("Homepage SEO render failed", error);
    return res.status(500).end("Unable to render homepage");
  }
};
