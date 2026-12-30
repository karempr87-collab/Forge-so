const fs = require("fs");
const path = require("path");
const {
  appPath,
  getAppCategoryLabel,
  getDownloadCount,
  getPublicApp,
  getRequestLanguage,
  getSiteUrl
} = require("../lib/seo.js");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function truncate(value, limit) {
  return [...String(value || "").trim()].slice(0, limit).join("");
}

function meta(name, content, property = false) {
  const key = property ? "property" : "name";
  return `<meta ${key}="${name}" content="${escapeHtml(content)}">`;
}

function injectSeo(html, app, count, siteUrl, language) {
  const name = language === "en"
    ? app.nameEn || app.nameAr || app.id
    : app.nameAr || app.nameEn || app.id;
  const short = language === "en"
    ? app.shortEn || app.shortAr
    : app.shortAr || app.shortEn;
  const category = getAppCategoryLabel(app, language);
  const description = truncate(short || (language === "en"
    ? `${name} is a free Android app${category ? ` in the ${category} category` : ""}.`
    : `${name} تطبيق أندرويد مجاني${category ? ` ضمن تصنيف ${category}` : ""}.`), 155);
  const title = language === "en"
    ? `Download ${name} for Android Free | Forge`
    : `تحميل ${name} للأندرويد مجانًا | Forge`;
  const canonical = new URL(appPath(app), siteUrl).href;
  const image = /^https:\/\//i.test(app.icon || "") ? app.icon : siteUrl + "/assets/logo-512.png";
  const pageIcon = /^https:\/\//i.test(app.icon || "") ? app.icon : siteUrl + "/assets/logo-64.png";
  const arabicDescription = [app.shortAr, app.descAr]
    .find(value => typeof value === "string" && value.trim())
    || `تعرّف على ${app.nameAr || app.nameEn || "هذا التطبيق"} ومميزاته ومعلوماته قبل تحميله من Forge.`;
  const ratingCount = Number(app.ratingCount) || 0;
  const ratingValue = Number(app.ratingAvg) || 0;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    description,
    image,
    url: canonical,
    inLanguage: language,
    operatingSystem: "Android",
    applicationCategory: category || app.category || "UtilitiesApplication",
    downloadCount: count
  };
  structuredData.offers = {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD"
  };
  if (app.size) structuredData.fileSize = app.size;
  if (app.version) structuredData.softwareVersion = app.version;
  if (ratingCount > 0 && ratingValue > 0) {
    structuredData.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue,
      ratingCount
    };
  }
  const jsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  const heading = `<article class="detail" data-id="${escapeHtml(app.id)}"><div class="head"><img class="icon lg" src="${escapeHtml(pageIcon)}" alt="${escapeHtml(name)}"><div><h1>${escapeHtml(name)}</h1></div></div><section class="app-arabic-description" lang="ar" dir="rtl"><h2>عن التطبيق</h2><p class="pre">${escapeHtml(arabicDescription)}</p></section></article>`;
  const tags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    meta("description", description),
    meta("og:type", "website", true),
    meta("og:url", canonical, true),
    meta("og:title", title, true),
    meta("og:description", description, true),
    meta("og:image", image, true),
    meta("og:image:alt", name, true),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:title", title),
    meta("twitter:description", description),
    meta("twitter:image", image),
    meta("twitter:image:alt", name),
    `<script type="application/ld+json">${jsonLd}</script>`
  ].join("\n");

  return html
    .replace(/<html\b[^>]*>/i, `<html lang="${language}" dir="${language === "ar" ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\s+name=["']description["'][^>]*>/i, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*>/i, "")
    .replace(/<head([^>]*)>/i, "<head$1>\n<base href=\"/\">")
    .replace(/(<main\b[^>]*\bid=["']view["'][^>]*>)[\s\S]*?(<\/main>)/i, (_match, open, close) => open + heading + close)
    .replace(/<\/head>/i, () => tags + "\n</head>");
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).setHeader("Allow", "GET").end();
  const slug = typeof req.query.slug === "string" ? req.query.slug : "";
  const separator = slug.indexOf("--");
  if (separator < 0 || !/^[a-z0-9-]+--(?:[A-Za-z0-9_-]+|~[A-Za-z0-9_-]+)$/.test(slug)) {
    return res.status(404).end("Application not found");
  }

  let id;
  try {
    const token = slug.slice(separator + 2);
    id = token.startsWith("~")
      ? Buffer.from(token.slice(1), "base64url").toString("utf8")
      : decodeURIComponent(token);
  } catch {
    return res.status(404).end("Application not found");
  }
  if (!id) return res.status(404).end("Application not found");

  try {
    const siteUrl = getSiteUrl();
    const language = getRequestLanguage(req);
    const app = await getPublicApp(id);
    if (!app) return res.status(404).end("Application not found");
    const [count, template] = await Promise.all([
      getDownloadCount(id),
      fs.promises.readFile(path.join(__dirname, "..", "index.html"), "utf8")
    ]);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Vary", "Accept-Language");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.status(200).send(injectSeo(template, app, count, siteUrl, language));
  } catch (error) {
    console.error("Application SEO render failed", error);
    return res.status(500).end("Unable to render application page");
  }
};
