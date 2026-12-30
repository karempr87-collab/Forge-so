import { app, SDK } from "./firebase.js";
import { h, icon, safeUrl, appIcon, byOrder, isOwner, avatar, shrink, uploadToImgbb, ratingBadge, timeAgo, CATEGORIES, categoryMeta, categoryLabel, appCategory } from "./common.js";
const A = await import(SDK + "firebase-auth.js");
const F = await import(SDK + "firebase-firestore.js");

const auth = A.getAuth(app), db = F.getFirestore(app);
auth.languageCode = "ar";
const $ = id => document.getElementById(id);
const KEY = "forge-imgbb-key";
const getKey = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
let apps = [], submissions = [], subFilter = "pending", featuredId = "", unsub = [], notice = "", dragging = false, loaded = false;
let commentUnsubs = [], commentsByApp = new Map(), cmtFilter = "all", sharedKeySet = false;
const userProfiles = new Map(), userUnsubs = new Map();

function toast(m) { const t = $("toast"); t.textContent = m; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 3500); }
const AR = {
  "auth/invalid-credential": "الإيميل أو كلمة السر غلط", "auth/invalid-email": "الإيميل مكتوب غلط",
  "auth/too-many-requests": "محاولات كتير، استنى شوية", "auth/unauthorized-domain": "الدومين ده مش مضاف في Authorized domains في Firebase",
  "auth/operation-not-allowed": "طريقة الدخول دي مش مفعلة في Firebase", "auth/popup-closed-by-user": "قفلت نافذة جوجل قبل ما تكمل",
  "auth/popup-blocked": "المتصفح منع نافذة جوجل، اسمح بالنوافذ المنبثقة", "auth/invalid-phone-number": "رقم الهاتف غلط، اكتبه بكود الدولة",
  "auth/invalid-verification-code": "الكود غلط", "auth/billing-not-enabled": "رسائل SMS محتاجة خطة Blaze في Firebase",
  "permission-denied": "Firestore رفض العملية. راجع قواعد الحماية وإن الإيميل فيها هو إيميلك"
};
const why = e => AR[e.code] || "حصلت مشكلة: " + (e.code || e.message);
const run = async (fn, ok) => { try { await fn(); if (ok) toast(ok); return true; } catch (e) { console.error(e); toast(why(e)); return false; } };

function clearCommentSubs() {
  commentUnsubs.forEach(f => f()); commentUnsubs = [];
  commentsByApp.clear();
}
function clearUserSubs() {
  userUnsubs.forEach(f => f()); userUnsubs.clear();
  userProfiles.clear();
}
function subscribeUserProfile(uid) {
  if (!uid || userUnsubs.has(uid)) return;
  userUnsubs.set(uid, F.onSnapshot(F.doc(db, "users", uid), s => {
    if (s.exists()) { userProfiles.set(uid, s.data()); renderComments(); }
  }, () => {}));
}

// ---------- الدخول ----------
A.onAuthStateChanged(auth, async u => {
  unsub.forEach(f => f()); unsub = [];
  clearCommentSubs(); clearUserSubs();
  if (!u) return loginView();
  if (isOwner(u)) return dashboard();
  if (u.email && u.email.toLowerCase() === (window.ADMIN_EMAIL || "").toLowerCase()) {
    try { await A.sendEmailVerification(u); notice = "بعتنالك رسالة تأكيد على الإيميل. اضغط اللينك اللي فيها وبعدين ادخل تاني (بص في Spam)."; }
    catch (e) { notice = "الإيميل لسه مش متأكد. " + why(e); }
  } else notice = "مرفوض: الحساب ده ملوش صلاحية دخول لوحة التحكم.";
  await A.signOut(auth);
});

const field = (label, input) => h("label", { class: "field" }, h("span", {}, label), input);
const inp = (props = {}) => h("input", { class: "in", ...props });
const button = (ic, label, props = {}) => h("button", { type: "button", class: "btn", ...props }, icon(ic), label);

let verifier, confirmation;
function loginView() {
  dragging = false; loaded = false;
  if ($("dlg").open) $("dlg").close();
  $("nav").replaceChildren(h("a", { href: "index.html" }, icon("home"), h("span", { class: "lbl" }, "المتجر")));
  const email = inp({ type: "email", autocomplete: "username", dir: "ltr", required: true });
  const pass = inp({ type: "password", autocomplete: "current-password", dir: "ltr", required: true });
  const phone = inp({ type: "tel", dir: "ltr", placeholder: "+201012345678" });
  const code = inp({ inputmode: "numeric", autocomplete: "one-time-code", dir: "ltr" });
  const msg = h("p", { class: "msg err", role: "alert" }, notice); notice = "";
  const attempt = async fn => { msg.textContent = ""; try { await fn(); } catch (e) { console.error(e); msg.textContent = why(e); } };
  const codeBox = h("div", { hidden: true }, field("الكود اللي وصلك", code),
    button("check_circle", "تأكيد الكود", { onclick: () => attempt(() => confirmation.confirm(code.value.trim())) }));
  $("view").replaceChildren(h("div", { class: "panel login" },
    h("h2", {}, icon("lock"), "دخول صاحب المتجر"), msg,
    button("account_circle", "الدخول بجوجل", { class: "btn primary big", onclick: () => attempt(() => A.signInWithPopup(auth, new A.GoogleAuthProvider())) }),
    h("form", { onsubmit: e => { e.preventDefault(); attempt(() => A.signInWithEmailAndPassword(auth, email.value.trim(), pass.value)); } },
      h("p", { class: "msg" }, "أو بالإيميل وكلمة السر"), field("الإيميل", email), field("كلمة السر", pass),
      h("div", { class: "row" }, button("login", "دخول", { type: "submit" }),
        button("mail", "نسيت كلمة السر", { onclick: () => attempt(async () => { await A.sendPasswordResetEmail(auth, email.value.trim()); toast("لو الإيميل مسجل هتوصلك رسالة"); }) }))),
    h("p", { class: "msg" }, "أو برقم الهاتف"), field("رقم الهاتف بكود الدولة", phone),
    button("sms", "ابعت الكود", { onclick: () => attempt(async () => {
      verifier ||= new A.RecaptchaVerifier(auth, "recaptcha", { size: "invisible" });
      try { confirmation = await A.signInWithPhoneNumber(auth, phone.value.replace(/\s/g, ""), verifier); }
      catch (e) { verifier.clear(); verifier = null; $("recaptcha").replaceChildren(); throw e; }
      codeBox.hidden = false; toast("اتبعت الكود");
    }) }), codeBox));
}

// ---------- لوحة التحكم ----------
function dashboard() {
  $("nav").replaceChildren(
    h("a", { href: "index.html" }, icon("home"), h("span", { class: "lbl" }, "المتجر")),
    h("button", { onclick: () => $("list-panel").scrollIntoView() }, icon("apps"), h("span", { class: "lbl" }, "البرامج")),
    h("button", { onclick: () => $("subs-panel").scrollIntoView() }, icon("publish"), h("span", { class: "lbl" }, "طلبات النشر"), h("span", { id: "navSubBadge", class: "nav-badge", hidden: true })),
    h("button", { onclick: () => $("comments-panel").scrollIntoView() }, icon("chat_bubble"), h("span", { class: "lbl" }, "التعليقات")),
    h("button", { onclick: () => $("settings").scrollIntoView() }, icon("settings"), h("span", { class: "lbl" }, "الإعدادات")),
    h("button", { onclick: () => A.signOut(auth) }, icon("logout"), "خروج"));

  const key = inp({ type: "password", dir: "ltr", autocomplete: "off", placeholder: getKey() ? "المفتاح محفوظ على الجهاز ده" : "الصق المفتاح هنا" });
  const sharedStatus = h("p", { class: "msg" }, "جاري التحقق من حالة مشاركة المفتاح...");
  const saveKey = v => {
    try {
      v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY);
      key.value = "";
      key.placeholder = v ? "المفتاح محفوظ على الجهاز ده" : "الصق المفتاح هنا";
      toast(v ? "اتحفظ المفتاح على المتصفح" : "اتمسح المفتاح من المتصفح");
    } catch { toast("المتصفح مانع الحفظ"); }
  };

  $("view").replaceChildren(
    h("section", { class: "panel", id: "list-panel" },
      h("h2", {}, icon("apps"), "البرامج"),
      button("add", "إضافة برنامج", { class: "btn primary", onclick: () => editor() }),
      h("p", { class: "msg" }, "اسحب من علامة النقط عشان ترتب. النجمة = البرنامج المميز في البانر."),
      h("div", { id: "list" }, h("p", { class: "empty" }, "جاري التحميل..."))),
    h("section", { class: "panel", id: "subs-panel" },
      h("h2", {}, icon("publish"), "طلبات النشر ", h("span", { id: "adminSubCount", class: "muted-cnt" })),
      h("div", { id: "subFilterBar", class: "row", style: "margin-bottom:10px" }),
      h("div", { id: "adminSubs" }, h("p", { class: "empty" }, "جاري التحميل..."))),
    h("section", { class: "panel", id: "comments-panel" },
      h("h2", {}, icon("chat_bubble"), "التعليقات والردود ", h("span", { id: "adminCmtCount", class: "muted-cnt" })),
      h("div", { id: "cmtFilterBar", class: "row", style: "margin-bottom:10px" }),
      h("div", { id: "adminComments" }, h("p", { class: "empty" }, "جاري التحميل..."))),
    h("section", { class: "panel", id: "settings" },
      h("h2", {}, icon("settings"), "الإعدادات"),
      field("مفتاح ImgBB (لرفع صور البرامج وصور البروفايل)", key),
      h("div", { class: "row" },
        button("key", "حفظ على المتصفح ده", { onclick: () => key.value.trim() && saveKey(key.value.trim()) }),
        button("upload", "تفعيل رفع صور البروفايل للمستخدمين", { class: "btn primary", onclick: () => {
          const val = key.value.trim() || getKey();
          if (!val) return toast("الصق مفتاح ImgBB الأول");
          run(async () => {
            await F.setDoc(F.doc(db, "settings", "upload"), { imgbbKey: val, updatedAt: F.serverTimestamp() });
            saveKey(val);
          }, "اتفعّل رفع صور البروفايل للمستخدمين المسجلين");
        } }),
        button("delete", "مسح المفتاح", { onclick: () => {
          saveKey("");
          if (sharedKeySet) run(() => F.deleteDoc(F.doc(db, "settings", "upload")), "اتوقف رفع صور البروفايل");
        } })),
      sharedStatus,
      h("p", { class: "msg small-note" }, "ملاحظة: لما تفعّل رفع صور البروفايل، المفتاح بيتحفظ في Firestore (settings/upload) ويكون مقروء للمستخدمين المسجلين بس عشان يقدروا يرفعوا صورهم الشخصية من المتجر مباشرة. لو مش عايز تشاركه، المستخدمين يقدروا يحطوا رابط صورة https:// جاهز.")));

  unsub.push(F.onSnapshot(F.collection(db, "apps"), s => {
    apps = s.docs.map(d => ({ id: d.id, ...d.data() })).sort(byOrder);
    loaded = true;
    renderList();
    syncCommentListeners();
  }, e => toast(why(e))));

  unsub.push(F.onSnapshot(F.collection(db, "submissions"), s => {
    const tsVal = x => x.createdAt?.toMillis ? x.createdAt.toMillis() : Date.now();
    submissions = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => tsVal(b) - tsVal(a));
    renderSubmissions();
  }, e => toast(why(e))));

  unsub.push(F.onSnapshot(F.doc(db, "settings", "store"), s => {
    featuredId = s.data()?.featuredId || "";
    renderList();
  }, e => toast(why(e))));

  unsub.push(F.onSnapshot(F.doc(db, "settings", "upload"), s => {
    sharedKeySet = !!(s.exists() && s.data()?.imgbbKey);
    sharedStatus.className = "msg " + (sharedKeySet ? "ok" : "");
    sharedStatus.textContent = sharedKeySet
      ? "رفع صور البروفايل مفعّل للمستخدمين المسجلين."
      : "رفع صور البروفايل غير مفعّل بعد — اضغط «تفعيل رفع صور البروفايل للمستخدمين» بعد ما تحط المفتاح.";
  }, () => {
    sharedStatus.className = "msg";
    sharedStatus.textContent = "تعذر قراءة settings/upload — اتأكد من تحديث firestore.rules.";
  }));
}

// ---------- طلبات النشر ----------
function renderSubmissions() {
  const box = $("adminSubs"), filterBar = $("subFilterBar"), countEl = $("adminSubCount"), badgeEl = $("navSubBadge");
  if (!box) return;
  const pendingCount = submissions.filter(s => s.status === "pending").length;
  if (countEl) countEl.textContent = "(" + pendingCount + " معلق)";
  if (badgeEl) {
    badgeEl.hidden = pendingCount === 0;
    badgeEl.textContent = String(pendingCount > 99 ? "99+" : pendingCount);
  }

  if (filterBar) {
    const sel = h("select", { class: "in", style: "max-width:260px", onchange: e => { subFilter = e.target.value; renderSubmissions(); } },
      h("option", { value: "pending" }, "قيد المراجعة (" + pendingCount + ")"),
      h("option", { value: "approved" }, "المقبولة (" + submissions.filter(s => s.status === "approved").length + ")"),
      h("option", { value: "rejected" }, "المرفوضة (" + submissions.filter(s => s.status === "rejected").length + ")"),
      h("option", { value: "all" }, "الكل (" + submissions.length + ")"));
    sel.value = subFilter;
    filterBar.replaceChildren(sel);
  }

  const shown = submissions.filter(s => subFilter === "all" || s.status === subFilter);
  if (!shown.length) return box.replaceChildren(h("p", { class: "empty" }, "مفيش طلبات هنا."));

  box.replaceChildren(...shown.map(s => {
    const statusCls = s.status === "approved" ? "available" : s.status === "rejected" ? "rejected" : "dev";
    const statusTxt = s.status === "approved" ? "مقبول" : s.status === "rejected" ? "مرفوض" : "قيد المراجعة";
    return h("div", { class: "admin-sub" },
      appIcon(s, "sm-icon"),
      h("div", { class: "cmt-body" },
        h("div", { class: "cmt-head" },
          h("strong", {}, s.nameAr || s.nameEn),
          h("span", { class: "chip " + statusCls }, statusTxt),
          categoryLabel(s.category, "ar") && h("span", { class: "chip" }, categoryLabel(s.category, "ar")),
          s.version && h("span", { class: "cmt-time", dir: "ltr" }, s.version),
          h("span", { class: "cmt-time" }, timeAgo(s.createdAt, "ar"))),
        h("p", { class: "cmt-text" }, s.shortAr || s.shortEn || ""),
        h("div", { class: "meta", style: "margin-top:4px" },
          h("span", {}, icon("person", "sm"), "الناشر: " + (s.publisherName || "مستخدم")),
          safeUrl(s.downloadUrl) && h("a", { href: s.downloadUrl, target: "_blank", rel: "noopener", style: "color:var(--accent)" }, icon("link", "sm"), "رابط التحميل")),
        s.status === "rejected" && s.rejectionReason && h("p", { class: "msg err small-note", style: "margin:4px 0 0" }, "سبب الرفض: " + s.rejectionReason),
        h("div", { class: "row", style: "margin-top:8px" },
          s.status === "pending" && button("check_circle", "مراجعة وتعديل وموافقة", { class: "btn primary sm-btn", onclick: () => editor({
            nameAr: s.nameAr || "", nameEn: s.nameEn || "",
            shortAr: s.shortAr || "", shortEn: s.shortEn || "",
            descAr: s.descAr || "", descEn: s.descEn || "",
            category: s.category || "tools",
            status: "available", version: s.version || "v1.0.0", size: s.size || "",
            downloadUrl: s.downloadUrl || "", icon: s.icon || "", images: [...(s.images || [])],
            publisherName: s.publisherName || "", publisherUid: s.uid || ""
          }, s) }),
          s.status === "pending" && button("close", "رفض مع سبب", { class: "btn danger sm-btn", onclick: () => askReject(s) }),
          button("delete", "حذف الطلب", { class: "btn sm-btn", onclick: () => confirmDeleteSub(s) }))));
  }));
}

function askReject(s) {
  const d = $("ask");
  const reasonIn = h("textarea", { class: "in", rows: "3", maxlength: "400", placeholder: "اكتب سبب الرفض (هيظهر للناشر في مكتبتي)..." });
  const msg = h("p", { class: "msg err" });
  d.replaceChildren(
    h("h2", { style: "font-size:17px;margin-bottom:8px" }, "رفض طلب «" + (s.nameAr || s.nameEn) + "»"),
    field("سبب الرفض", reasonIn),
    msg,
    h("div", { class: "row" },
      button("close", "تأكيد الرفض", { class: "btn danger", onclick: () => {
        const r = reasonIn.value.trim();
        if (!r) { msg.textContent = "اكتب سبب الرفض الأول عشان الناشر يعرف ليه."; return; }
        d.close();
        run(() => F.updateDoc(F.doc(db, "submissions", s.id), {
          status: "rejected",
          rejectionReason: r,
          reviewedAt: F.serverTimestamp()
        }), "اترفض الطلب واتحفظ السبب");
      } }),
      button("arrow_back", "إلغاء", { onclick: () => d.close() })));
  d.showModal();
}

function confirmDeleteSub(s) {
  const d = $("ask");
  d.replaceChildren(
    h("p", {}, "تأكيد حذف طلب «" + (s.nameAr || s.nameEn) + "» نهائياً؟"),
    h("div", { class: "row", style: "margin-top:14px" },
      button("delete", "احذف", { class: "btn danger", onclick: () => { d.close(); run(() => F.deleteDoc(F.doc(db, "submissions", s.id)), "اتحذف الطلب"); } }),
      button("close", "إلغاء", { onclick: () => d.close() })));
  d.showModal();
}

function syncCommentListeners() {
  clearCommentSubs();
  if (!apps.length) { renderComments(); return; }
  for (const a of apps) {
    commentUnsubs.push(F.onSnapshot(F.collection(db, "apps", a.id, "comments"), snap => {
      const list = snap.docs.map(d => ({ id: d.id, appId: a.id, appName: a.nameAr || a.nameEn, ...d.data() }));
      commentsByApp.set(a.id, list);
      for (const c of list) { if (c.uid) subscribeUserProfile(c.uid); }
      renderComments();
    }, e => console.error("admin comments", a.id, e)));
  }
}

function renderComments() {
  const box = $("adminComments"), filterBar = $("cmtFilterBar"), countEl = $("adminCmtCount");
  if (!box) return;

  const all = [];
  for (const arr of commentsByApp.values()) all.push(...arr);
  if (countEl) countEl.textContent = "(" + all.length + ")";

  if (filterBar) {
    const sel = h("select", { class: "in", style: "max-width:260px", onchange: e => { cmtFilter = e.target.value; renderComments(); } },
      h("option", { value: "all" }, "كل البرامج (" + all.length + ")"),
      ...apps.map(a => h("option", { value: a.id }, (a.nameAr || a.nameEn) + " (" + (commentsByApp.get(a.id)?.length || 0) + ")")));
    sel.value = cmtFilter;
    filterBar.replaceChildren(sel);
  }

  const tsVal = c => c.createdAt?.toMillis ? c.createdAt.toMillis() : Date.now();
  const shown = all.filter(c => cmtFilter === "all" || c.appId === cmtFilter).sort((a, b) => tsVal(b) - tsVal(a));
  if (!shown.length) return box.replaceChildren(h("p", { class: "empty" }, "مفيش تعليقات هنا لسه."));

  box.replaceChildren(...shown.map(c => {
    const live = c.uid ? userProfiles.get(c.uid) : null;
    const name = live?.displayName || c.authorName || "مستخدم";
    const photo = live ? safeUrl(live.photoURL || "") : safeUrl(c.authorPhoto || "");
    const childReplies = !c.parentId ? all.filter(x => x.appId === c.appId && x.parentId === c.id) : [];
    return h("div", { class: "admin-cmt" },
      avatar(photo, name, "sm"),
      h("div", { class: "cmt-body" },
        h("div", { class: "cmt-head" },
          h("strong", {}, name),
          h("span", { class: "chip" }, c.appName),
          c.parentId && h("span", { class: "chip dev" }, "رد"),
          h("span", { class: "cmt-time" }, timeAgo(c.createdAt, "ar"))),
        h("p", { class: "cmt-text" }, c.text)),
      h("button", { type: "button", class: "ib danger-ib", title: "حذف التعليق", "aria-label": "حذف تعليق " + name, onclick: () => confirmDeleteComment(c, childReplies) }, icon("delete")));
  }));
}

function confirmDeleteComment(c, childReplies = []) {
  const d = $("ask");
  const extra = !c.parentId && childReplies.length > 0 ? " ومعاه " + childReplies.length + " رد." : "";
  d.replaceChildren(
    h("p", {}, "تأكيد حذف التعليق ده نهائياً؟" + extra),
    h("p", { class: "msg" }, c.text),
    h("div", { class: "row" },
      button("delete", "احذف", { class: "btn danger", onclick: () => {
        d.close();
        run(async () => {
          if (!c.parentId && childReplies.length > 0) {
            const batch = F.writeBatch(db);
            batch.delete(F.doc(db, "apps", c.appId, "comments", c.id));
            for (const r of childReplies) batch.delete(F.doc(db, "apps", c.appId, "comments", r.id));
            await batch.commit();
          } else {
            await F.deleteDoc(F.doc(db, "apps", c.appId, "comments", c.id));
          }
        }, "اتحذف التعليق");
      } }),
      button("close", "إلغاء", { onclick: () => d.close() })));
  d.showModal();
}

function renderList() {
  const box = $("list"); if (!box || dragging || !loaded) return;
  if (!apps.length) return box.replaceChildren(h("p", { class: "empty" }, "لسه مفيش برامج."),
    button("add", "إضافة CleanForge (أول برنامج)", { class: "btn primary", onclick: seed }));
  box.replaceChildren(...apps.map(a => {
    const name = a.nameAr || a.nameEn;
    const act = (ic, label, fn, cls = "") => h("button", { type: "button", class: "ib", title: label, "aria-label": label + " " + name, onclick: fn }, icon(ic, cls));
    return h("div", { class: "item" + (a.hidden ? " off" : ""), "data-id": a.id },
      h("button", { type: "button", class: "ib handle", "aria-label": "رتب " + name + " (أو بأسهم الكيبورد)", onpointerdown: startDrag, onkeydown: keyMove }, icon("drag_indicator")),
      appIcon(a),
      h("div", { class: "name" },
        h("strong", {}, name),
        h("div", { class: "meta" }, a.status === "available" ? "متاح الآن" : "قيد التطوير", a.hidden ? " · مخفي" : "", ratingBadge(a))),
      h("div", { class: "acts" },
        act("star", "اجعله المميز", () => { if (a.hidden) return toast("أظهر البرنامج الأول"); run(() => F.setDoc(F.doc(db, "settings", "store"), { featuredId: a.id }), "بقى هو المميز"); }, a.id === featuredId ? "fill active" : ""),
        act(a.hidden ? "visibility_off" : "visibility", a.hidden ? "إظهار" : "إخفاء", () => run(() => F.updateDoc(F.doc(db, "apps", a.id), { hidden: !a.hidden }), a.hidden ? "ظهر في المتجر" : "اتخفى من المتجر")),
        act("edit", "تعديل", () => editor(a)),
        act("delete", "حذف", () => confirmDelete(a))));
  }));
}
function confirmDelete(a) {
  const d = $("ask");
  d.replaceChildren(h("p", {}, "تأكيد حذف «" + (a.nameAr || a.nameEn) + "» نهائياً؟"), h("p", { class: "msg" }, "لو عايز تخفيه بس، استخدم علامة العين."),
    h("div", { class: "row" }, button("delete", "احذف", { class: "btn danger", onclick: () => { d.close(); run(() => F.deleteDoc(F.doc(db, "apps", a.id)), "اتحذف"); } }),
      button("close", "إلغاء", { onclick: () => d.close() })));
  d.showModal();
}
async function saveOrder() {
  const batch = F.writeBatch(db);
  [...$("list").children].forEach((el, i) => batch.update(F.doc(db, "apps", el.dataset.id), { order: i }));
  await run(() => batch.commit(), "اتحفظ الترتيب");
}
// سحب وإفلات بالماوس واللمس
function startDrag(e) {
  const row = e.currentTarget.closest(".item"), box = row.parentElement, handle = e.currentTarget;
  e.preventDefault(); dragging = true; row.classList.add("drag");
  const move = ev => {
    if (ev.clientY < 90) scrollBy(0, -12); else if (ev.clientY > innerHeight - 70) scrollBy(0, 12);
    const next = [...box.children].find(c => c !== row && ev.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
    if (next !== row.nextElementSibling) box.insertBefore(row, next || null);
  };
  const end = async () => {
    removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
    row.classList.remove("drag"); await saveOrder(); dragging = false; renderList();
  };
  if (handle.hasPointerCapture?.(e.pointerId)) handle.releasePointerCapture(e.pointerId);
  addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
}
async function keyMove(e) {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  const row = e.currentTarget.closest(".item"), other = e.key === "ArrowUp" ? row.previousElementSibling : row.nextElementSibling;
  if (!other) return;
  e.key === "ArrowUp" ? other.before(row) : other.after(row);
  await saveOrder();
}
async function seed() {
  await run(async () => {
    await F.setDoc(F.doc(db, "apps", "cleanforge"), {
      nameAr: "CleanForge", nameEn: "CleanForge",
      shortAr: "برنامج مجاني لتنظيف ويندوز من الملفات المؤقتة وكاش المتصفحات",
      shortEn: "Free tool that cleans temporary files and browser caches on Windows",
      descAr: "برنامج مجاني لتنظيف ويندوز من الملفات المؤقتة وكاش المتصفحات، ويوريك أكبر الملفات اللي واكلة مساحة القرص",
      descEn: "A free program that cleans temporary files and browser caches on Windows, and shows you the largest files taking up disk space.",
      featuresAr: ["تنظيف الملفات المؤقتة", "تنظيف كاش المتصفحات", "عرض أكبر الملفات على القرص", "مجاني"],
      featuresEn: ["Cleans temporary files", "Cleans browser caches", "Shows the largest files on disk", "Free"],
      category: "tools", categoryAr: "أدوات", categoryEn: "Tools",
      icon: "", images: [], status: "available", version: "v1.0.0", size: "27.5 MB",
      downloadUrl: "https://github.com/karempr86-oss/CleanForge-v1.0.0/releases/download/v1.0.0/CleanForge-Setup.exe",
      hidden: false, order: 0,
      ratingAvg: 0, ratingCount: 0, ratingSum: 0
    });
    await F.setDoc(F.doc(db, "settings", "store"), { featuredId: "cleanforge" });
  }, "اتضاف CleanForge");
}

// ---------- الصور ----------
async function upload(dataUrl) {
  const key = getKey();
  if (!key) throw new Error("حط مفتاح ImgBB في الإعدادات الأول");
  try { return await uploadToImgbb(dataUrl, key); }
  catch (e) {
    if (e.message === "NO_IMGBB_KEY") throw new Error("حط مفتاح ImgBB في الإعدادات الأول");
    if (e.message === "NETWORK_ERROR") throw new Error("مفيش اتصال بـ ImgBB، جرب تاني");
    if (e.message.startsWith("IMGBB_REJECTED:")) throw new Error("ImgBB رفض الرفع: " + e.message.slice(15));
    throw e;
  }
}

// ---------- نموذج البرنامج (يستخدم أيضاً لمراجعة طلبات النشر والموافقة عليها) ----------
function editor(a = {}, submission = null) {
  const d = $("dlg"), f = {};
  let iconUrl = a.icon || "", images = [...(a.images || [])], busy = 0;
  const input = (k, label, props = {}, area) => {
    const v = Array.isArray(a[k]) ? a[k].join("\n") : a[k] || "";
    f[k] = h(area ? "textarea" : "input", { class: "in", ...props }); f[k].value = v;
    return field(label, f[k]);
  };
  f.category = h("select", { class: "in" }, CATEGORIES.map(c => h("option", { value: c.id }, c.ar)));
  f.category.value = appCategory(a) || "tools";
  f.status = h("select", { class: "in" }, h("option", { value: "available" }, "متاح الآن"), h("option", { value: "dev" }, "قيد التطوير"));
  f.status.value = a.status || "dev";
  const msg = h("p", { class: "msg", role: "alert" }), thumbs = h("div", { class: "thumbs" }), iconBox = h("div", { class: "thumbs" });
  const save = button("check_circle", submission ? "موافقة ونشر في المتجر" : "حفظ", { class: "btn primary", type: "submit" });
  const say = (m, err) => { msg.textContent = m; msg.className = "msg" + (err ? " err" : ""); };
  const small = (ic, label, fn) => h("button", { type: "button", class: "ib", "aria-label": label, onclick: fn }, icon(ic, ic === "arrow_back" ? "flip" : ""));
  const draw = () => {
    iconBox.replaceChildren(...(iconUrl ? [h("div", { class: "thumb" }, h("img", { src: iconUrl, alt: "معاينة الأيقونة", onerror: () => say("اللينك ده مش بيفتح كصورة", true) }),
      h("div", { class: "row" }, small("delete", "شيل الأيقونة", () => { iconUrl = ""; draw(); })))] : []));
    thumbs.replaceChildren(...images.map((u, i) => h("div", { class: "thumb" }, h("img", { src: u, alt: "معاينة", onerror: () => say("في صورة اللينك بتاعها مش بيفتح", true) }),
      h("div", { class: "row" },
        i > 0 && small("arrow_back", "قدّم الصورة", () => { [images[i - 1], images[i]] = [images[i], images[i - 1]]; draw(); }),
        small("delete", "شيل الصورة", () => { images.splice(i, 1); draw(); })))));
  };
  const picker = (max, multiple, done, previewBox) => h("input", { type: "file", class: "in", accept: "image/*", multiple, onchange: async e => {
    const files = [...e.target.files]; e.target.value = "";
    for (const file of files) {
      busy++; save.disabled = true; let temp;
      try {
        const data = await shrink(file, max);
        temp = h("div", { class: "thumb" }, h("img", { src: data, alt: "جاري الرفع" }), h("small", {}, "جاري الرفع...")); previewBox.append(temp);
        say("جاري رفع " + file.name);
        done(await upload(data)); say("اترفعت الصورة. متنساش تدوس حفظ."); draw();
      } catch (err) { temp?.remove(); say("فشل رفع " + file.name + ": " + (err.name === "EncodingError" ? "الملف مش صورة مدعومة" : err.message), true); }
      finally { busy--; save.disabled = busy > 0; }
    }
  } });
  const paste = (label, add) => {
    const i = inp({ type: "url", dir: "ltr", placeholder: "https://..." });
    return field(label, h("div", { class: "row" }, i, button("link", "استخدم اللينك", { onclick: () => {
      if (!safeUrl(i.value.trim())) return say("اللينك لازم يبدأ بـ https://", true);
      add(i.value.trim()); i.value = ""; say(""); draw();
    } })));
  };
  const lines = el => el.value.split("\n").map(s => s.trim()).filter(Boolean);
  const form = h("form", { novalidate: true, onsubmit: async e => {
    e.preventDefault(); if (busy) return;
    const v = k => f[k].value.trim();
    if (!v("nameAr") || !v("shortAr")) return say("الاسم بالعربي والوصف القصير مطلوبين", true);
    const link = v("downloadUrl");
    if (link && !safeUrl(link)) return say("لينك التحميل لازم يبدأ بـ https://", true);
    if (v("status") === "available" && !link) return say("البرنامج المتاح لازم له لينك تحميل", true);
    const catId = f.category.value;
    const catObj = categoryMeta(catId) || CATEGORIES[0];
    const data = {};
    for (const k of ["nameAr","nameEn","shortAr","shortEn","descAr","descEn","status","size","version","downloadUrl"]) data[k] = v(k);
    if (!data.nameEn) data.nameEn = data.nameAr;
    if (!data.shortEn) data.shortEn = data.shortAr;
    const featuredOrder = Number(f.featuredOrder.value);
    Object.assign(data, {
      category: catObj.id, categoryAr: catObj.ar, categoryEn: catObj.en,
      featuresAr: lines(f.featuresAr), featuresEn: lines(f.featuresEn),
      icon: iconUrl, images,
      featured: f.featured.checked,
      featuredOrder: Number.isSafeInteger(featuredOrder) && featuredOrder >= 0 ? featuredOrder : 0
    });
    if (a.publisherName) data.publisherName = a.publisherName;
    if (a.publisherUid) data.publisherUid = a.publisherUid;
    save.disabled = true;

    let ok = false;
    if (submission) {
      ok = await run(async () => {
        const appRef = F.doc(F.collection(db, "apps"));
        const batch = F.writeBatch(db);
        batch.set(appRef, {
          ...data,
          hidden: false,
          order: apps.length ? Math.max(...apps.map(x => x.order ?? 0)) + 1 : 0,
          ratingAvg: 0, ratingCount: 0, ratingSum: 0
        });
        batch.update(F.doc(db, "submissions", submission.id), {
          status: "approved",
          approvedAppId: appRef.id,
          reviewedAt: F.serverTimestamp()
        });
        await batch.commit();
      }, "تمت الموافقة ونشر التطبيق في المتجر!");
    } else {
      // عند التعديل لا نلمس حقول التقييم (ratingAvg / ratingCount / ratingSum)
      ok = await run(() => a.id ? F.updateDoc(F.doc(db, "apps", a.id), data)
        : F.addDoc(F.collection(db, "apps"), { ...data, hidden: false, order: apps.length ? Math.max(...apps.map(x => x.order ?? 0)) + 1 : 0, ratingAvg: 0, ratingCount: 0, ratingSum: 0 }), "اتحفظ");
    }
    save.disabled = false;
    if (ok) d.close(); else say("متحفظش، حاول تاني", true);
  } },
    h("h2", {}, submission ? "مراجعة طلب نشر" : a.id ? "تعديل برنامج" : "إضافة برنامج"),
    submission && h("p", { class: "msg info" }, "مقدم من: " + (submission.publisherName || "مستخدم") + " — تقدر تعدّل أي خانة قبل الموافقة."),
    h("div", { class: "two" },
      input("nameAr", "الاسم بالعربي"), input("nameEn", "الاسم بالإنجليزي", { dir: "ltr" }),
      input("shortAr", "الوصف القصير بالعربي"), input("shortEn", "الوصف القصير بالإنجليزي", { dir: "ltr" }),
      input("descAr", "الوصف الكامل بالعربي", {}, true), input("descEn", "الوصف الكامل بالإنجليزي", { dir: "ltr" }, true),
      input("featuresAr", "المميزات بالعربي (كل ميزة في سطر)", {}, true), input("featuresEn", "المميزات بالإنجليزي", { dir: "ltr" }, true),
      field("التصنيف", f.category),
      field("الحالة", f.status), input("size", "الحجم", { dir: "ltr", placeholder: "27.5 MB" }),
      input("featuredOrder", "ترتيب التطبيقات المميزة", { type: "number", min: "0", step: "1" }),
      input("version", "رقم الإصدار", { dir: "ltr", placeholder: "v1.0.0" }), input("downloadUrl", "لينك التحميل (https://)", { dir: "ltr", type: "url" })),
    field("تطبيق مميز", f.featured = h("input", { type: "checkbox", checked: a.featured === true })),
    field("الأيقونة (ارفع صورة)", picker(256, false, u => iconUrl = u, iconBox)), paste("أو لينك أيقونة جاهز", u => iconUrl = u), iconBox,
    field("صور البرنامج (ممكن أكتر من صورة)", picker(1280, true, u => images.push(u), thumbs)), paste("أو لينك صورة جاهز", u => images.push(u)),
    thumbs,
    msg, h("div", { class: "savebar" }, save, button("close", "إلغاء", { onclick: () => d.close() })));
  d.replaceChildren(form); draw(); d.showModal(); d.scrollTop = 0;
}
