const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "chatka-c1bc6";
const PAGE_SIZE = 1000;
const CATEGORIES = [
  { id: "tools", ar: "أدوات", en: "Tools" },
  { id: "games", ar: "ألعاب", en: "Games" },
  { id: "education", ar: "تعليم", en: "Education" },
  { id: "entertainment", ar: "ترفيه", en: "Entertainment" },
  { id: "productivity", ar: "إنتاجية", en: "Productivity" }
];

function getRequestLanguage(req) {
  const requested = typeof req.query?.lang === "string" ? req.query.lang.toLowerCase() : "";
  if (requested === "ar" || requested === "en") return requested;
  const preferred = String(req.headers?.["accept-language"] || "")
    .split(",")[0].split(";")[0].trim().toLowerCase();
  return preferred.startsWith("en") ? "en" : "ar";
}

function getAppCategoryId(app) {
  if (CATEGORIES.some(category => category.id === app.category)) return app.category;
  const raw = [app.category, app.categoryAr, app.categoryEn].filter(Boolean).join(" ").toLowerCase();
  if (/لعب|ألعاب|العاب|game/.test(raw)) return "games";
  if (/تعليم|دراس|edu|learn/.test(raw)) return "education";
  if (/ترفيه|فيديو|صوت|ميديا|entertain|media|music/.test(raw)) return "entertainment";
  if (/إنتاج|انتاج|عمل|ملاحظ|produc|office|note/.test(raw)) return "productivity";
  if (/أدوات|ادوات|نظام|tool|system|util/.test(raw)) return "tools";
  return "";
}

function getCategoryLabel(id, language) {
  const category = CATEGORIES.find(entry => entry.id === id);
  return category ? category[language === "en" ? "en" : "ar"] : "";
}

function getAppCategoryLabel(app, language) {
  const id = getAppCategoryId(app);
  const localizedValue = language === "en" ? app.categoryEn : app.categoryAr;
  const localized = typeof localizedValue === "string" ? localizedValue.trim() : "";
  const fallback = language === "en" ? app.categoryAr : app.categoryEn;
  return (localized && localized.toLowerCase() !== id ? localized : "")
    || getCategoryLabel(id, language)
    || (typeof fallback === "string" ? fallback : "")
    || "";
}

function getSiteUrl() {
  const configured = (process.env.SITE_URL || "").trim();
  if (!configured) throw new Error("SITE_URL is required");
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an origin without a path, query, or fragment");
  }
  return url.origin;
}

function slugify(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function appSlug(app) {
  const id = String(app.id);
  const idPart = /^[A-Za-z0-9_-]+$/.test(id) ? id : "~" + Buffer.from(id, "utf8").toString("base64url");
  return (slugify(app.nameEn) || slugify(id) || "app") + "--" + idPart;
}

function appPath(app) {
  return "/app/" + appSlug(app);
}

function firestoreUrl(path) {
  return "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(FIREBASE_PROJECT_ID)
    + "/databases/(default)/documents/" + path;
}

function firestoreQueryUrl() {
  return "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(FIREBASE_PROJECT_ID)
    + "/databases/(default)/documents:runQuery";
}

function decodeValue(value) {
  if (Object.prototype.hasOwnProperty.call(value, "stringValue")) return value.stringValue;
  if (Object.prototype.hasOwnProperty.call(value, "integerValue")) return Number(value.integerValue);
  if (Object.prototype.hasOwnProperty.call(value, "doubleValue")) return value.doubleValue;
  if (Object.prototype.hasOwnProperty.call(value, "booleanValue")) return value.booleanValue;
  if (Object.prototype.hasOwnProperty.call(value, "nullValue")) return null;
  if (Object.prototype.hasOwnProperty.call(value, "timestampValue")) return value.timestampValue;
  if (Object.prototype.hasOwnProperty.call(value, "arrayValue")) {
    return (value.arrayValue.values || []).map(decodeValue);
  }
  if (Object.prototype.hasOwnProperty.call(value, "mapValue")) {
    return decodeFields(value.mapValue.fields || {});
  }
  return null;
}

function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeValue(value)]));
}

function decodeDocument(document) {
  const id = document.name.split("/").pop();
  return { id, ...decodeFields(document.fields || {}), _updateTime: document.updateTime || "" };
}

async function readDocument(path) {
  const response = await fetch(firestoreUrl(path));
  if (response.status === 404) return null;
  if (!response.ok) {
    const details = (await response.text()).slice(0, 300);
    const error = new Error("Firestore read failed (" + response.status + "): " + details);
    error.status = response.status;
    throw error;
  }
  return decodeDocument(await response.json());
}

async function getPublicApp(id) {
  try {
    const app = await readDocument("apps/" + encodeURIComponent(id));
    return app && app.hidden === false ? app : null;
  } catch (error) {
    if (error.status === 403) return null;
    throw error;
  }
}

async function getDownloadCount(id) {
  const doc = await readDocument("downloads/" + encodeURIComponent(id));
  if (!doc) return 0;
  const count = Number(doc?.count);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid download count for " + id);
  return count;
}

async function getPublicApps() {
  const apps = [];
  let offset = 0;
  for (;;) {
    const response = await fetch(firestoreQueryUrl(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "apps" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "hidden" },
              op: "EQUAL",
              value: { booleanValue: false }
            }
          },
          orderBy: [{ field: { fieldPath: "__name__" }, direction: "ASCENDING" }],
          limit: PAGE_SIZE,
          offset
        }
      })
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 300);
      throw new Error("Firestore app query failed (" + response.status + "): " + details);
    }
    const rows = await response.json();
    const failedRow = rows.find(row => row.error);
    if (failedRow) throw new Error("Firestore app query failed: " + JSON.stringify(failedRow.error));
    const documents = rows.filter(row => row.document).map(row => decodeDocument(row.document));
    apps.push(...documents);
    if (documents.length < PAGE_SIZE) return apps;
    offset += documents.length;
  }
}

function formatLastmod(value) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

module.exports = {
  CATEGORIES,
  appPath,
  formatLastmod,
  getAppCategoryId,
  getAppCategoryLabel,
  getCategoryLabel,
  getDownloadCount,
  getPublicApp,
  getPublicApps,
  getRequestLanguage,
  getSiteUrl
};
