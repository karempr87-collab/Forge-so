const ISSUE_TYPES = {
  broken_link: "رابط تحميل بايظ",
  not_working: "التطبيق مش شغال",
  wrong_info: "معلومة غلط",
  app_request: "طلب تطبيق",
  other: "حاجة تانية"
};
const MAX_BODY_BYTES = 12000;
const MAX_MESSAGE_LENGTH = 1000;

function sendJson(res, status, body) {
  return res.status(status).setHeader("Content-Type", "application/json; charset=utf-8").send(JSON.stringify(body));
}

async function readRequestBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Request body too large"), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).setHeader("Allow", "POST").end();
  const contentLength = Number(req.headers?.["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return sendJson(res, 413, { ok: false });
  }

  let report;
  try {
    report = await readRequestBody(req);
  } catch (error) {
    return sendJson(res, error.status || 400, { ok: false });
  }

  if (!report || typeof report !== "object" || Array.isArray(report)) {
    return sendJson(res, 400, { ok: false });
  }
  if (Buffer.byteLength(JSON.stringify(report), "utf8") > MAX_BODY_BYTES) {
    return sendJson(res, 413, { ok: false });
  }
  if (typeof report.website === "string" && report.website.trim()) {
    return sendJson(res, 200, { ok: true });
  }

  const issueType = typeof report.issueType === "string"
    && Object.prototype.hasOwnProperty.call(ISSUE_TYPES, report.issueType)
    ? ISSUE_TYPES[report.issueType]
    : "";
  const appName = typeof report.appName === "string" ? report.appName.trim() : "";
  const message = typeof report.message === "string" ? report.message.trim() : "";
  let pageUrl;
  try {
    if (!process.env.SITE_URL) throw new Error("SITE_URL is required");
    pageUrl = new URL(report.pageUrl);
    const siteUrl = new URL(process.env.SITE_URL);
    if (pageUrl.origin !== siteUrl.origin || pageUrl.username || pageUrl.password || pageUrl.href.length > 2048) {
      return sendJson(res, 400, { ok: false });
    }
  } catch {
    return sendJson(res, 400, { ok: false });
  }
  if (!issueType || !appName || appName.length > 120 || !message || [...message].length > MAX_MESSAGE_LENGTH) {
    return sendJson(res, 400, { ok: false });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error("Telegram report delivery is not configured");
    return sendJson(res, 500, { ok: false });
  }

  const text = [
    "نوع المشكلة: " + issueType,
    "اسم التطبيق: " + appName,
    "رابط الصفحة: " + pageUrl.href,
    "نص الرسالة: " + message
  ].join("\n");

  try {
    const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Telegram API returned " + response.status);
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error("Telegram report delivery failed", error.name || "Error");
    return sendJson(res, 502, { ok: false });
  }
};
