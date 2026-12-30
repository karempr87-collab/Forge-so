import { app, SDK } from "./firebase.js";
import {
  h, icon, safeUrl, appIcon, byOrder, isOwner, avatar, shrink, uploadToImgbb,
  ratingStats, ratingBadge, timeAgo, CATEGORIES, categoryLabel, appCategory, compareVersions
} from "./common.js";
const A = await import(SDK + "firebase-auth.js");
const F = await import(SDK + "firebase-firestore.js");

const MAX_COMMENT = 500;
const HOME_SLIDER_NAMES = ["Photo Organizer", "WhatsApp", "Brave Browser", "NewPipe", "Signal"];
const HOME_SLIDER_INTERVAL = 5000;
const APP_TAG_FILTERS = [
  { ar: "خلفيات", en: "Wallpapers" },
  { ar: "محادثة أونلاين", en: "Online chat" },
  { ar: "مدير ملفات", en: "File manager" },
  { ar: "أنمي ومانجا", en: "Anime & Manga" },
  { ar: "أفلام ومسلسلات", en: "Movies & TV" },
  { ar: "موسيقى", en: "Music" },
  { ar: "تحسين صور وفيديو", en: "Photo & video tools" },
  { ar: "مونتاج وحماية", en: "Editing & security" }
];
const T = {
  ar: {
    home: "الرئيسية", apps: "البرامج", search: "ابحث باسم البرنامج أو وصفه", all: "الكل",
    homeTitle: "تحميل تطبيقات أندرويد مجانية | Forge",
    available: "متاح الآن", dev: "قيد التطوير", featured: "البرنامج المميز",
    loadMore: "عرض المزيد",
    retry: "إعادة المحاولة",
    retryLoadError: "حصلت مشكلة أثناء تحميل البيانات.",
    details: "التفاصيل", download: "تحميل", soon: "التحميل مش متاح لسه",
    features: "المميزات", about: "عن البرنامج", back: "رجوع",
    oldVersions: "الإصدارات القديمة", latestVersion: "الأحدث", versionDownload: "تحميل",
    releaseDate: "تاريخ الإصدار", fileSize: "الحجم",
    antiAds: "فيه إعلانات", antiTracking: "بيتتبع استخدامك",
    antiNonFreeNet: "بيعتمد على خدمات مغلقة", antiNonFreeDep: "بيعتمد على مكتبات مغلقة",
    antiKnownVuln: "فيه ثغرة معروفة", antiWarnings: "تحذيرات التطبيق",
    permissionsTitle: "الأذونات اللي بيطلبها", permissionInternet: "الوصول للإنترنت",
    permissionCamera: "الكاميرا", permissionMicrophone: "الميكروفون",
    permissionFineLocation: "الموقع الدقيق", permissionFiles: "الملفات",
    permissionNotifications: "الإشعارات", permissionVibrate: "الاهتزاز",
    permissionWakeLock: "منع الجهاز من النوم", permissionBoot: "يشتغل بعد إعادة التشغيل",
    permissionForegroundService: "خدمة في الخلفية", permissionNetworkState: "معرفة حالة الشبكة",
    permissionWifiState: "معرفة حالة الواي فاي", permissionWifiChange: "تغيير إعدادات الواي فاي",
    permissionBluetooth: "البلوتوث", permissionNfc: "الاتصال قريب المدى",
    permissionFingerprint: "بصمة الإصبع", permissionExactAlarm: "منبهات دقيقة",
    permissionIgnoreBattery: "تجاهل توفير البطارية", permissionReadContacts: "قراءة جهات الاتصال",
    permissionWriteContacts: "تعديل جهات الاتصال", permissionCallPhone: "إجراء مكالمات",
    permissionPhoneState: "حالة الهاتف", permissionSendSms: "إرسال رسائل",
    permissionReceiveSms: "استقبال رسائل", permissionBodySensors: "حساسات الجسم",
    permissionActivityRecognition: "تتبع النشاط البدني", permissionFlashlight: "الكشاف",
    permissionAudioSettings: "إعدادات الصوت", permissionOverlay: "الظهور فوق التطبيقات",
    permissionInstallPackages: "تثبيت تطبيقات", permissionQueryPackages: "رؤية التطبيقات المثبتة",
    showAll: "عرض الكل", showLess: "عرض أقل",
    packageName: "اسم الحزمة", minAndroid: "أقل إصدار أندرويد", whatsNew: "إيه الجديد",
    loading: "جاري التحميل...", none: "مفيش برامج مطابقة",
    error: "تعذر تحميل البرامج. اتأكد من الإنترنت وحدّث الصفحة.",
    missing: "البرنامج ده مش موجود", why: "ليه Forge؟",
    why1: "برامج خفيفة", why2: "مجانية", why3: "بتحترم خصوصيتك",
    win: "البرنامج ده بيشتغل على ويندوز. انسخ اللينك وافتحه من الكمبيوتر.",
    copy: "نسخ رابط الصفحة", share: "مشاركة", copied: "تم نسخ الرابط",
    tiktok: "تيك توك", other: "EN", close: "إغلاق", shot: "صورة من البرنامج",
    // auth & profile
    login: "دخول", logout: "تسجيل الخروج", profile: "البروفايل", admin: "لوحة التحكم",
    signinTitle: "تسجيل الدخول", signupTitle: "إنشاء حساب جديد",
    signinTab: "دخول", signupTab: "حساب جديد",
    googleBtn: "المتابعة بحساب جوجل", orEmail: "أو بالإيميل وكلمة السر",
    nameLbl: "الاسم", emailLbl: "الإيميل", passLbl: "كلمة السر",
    forgot: "نسيت كلمة السر", resetSent: "لو الإيميل مسجل هتوصلك رسالة لاستعادة كلمة السر",
    signedIn: "أهلاً بيك يا ", signedOut: "تم تسجيل الخروج",
    needAuthProfile: "سجّل دخول عشان تعدّل البروفايل بتاعك",
    profileTitle: "البروفايل الشخصي", changePhoto: "تغيير الصورة",
    uploading: "جاري رفع الصورة...", photoUploaded: "اترفعت الصورة — متنساش تدوس حفظ",
    photoUrlLbl: "أو رابط صورة جاهز (https://)", useLink: "استخدام",
    resetGoogle: "استعادة صورة جوجل", removePhoto: "إزالة الصورة",
    save: "حفظ التغييرات", saving: "جاري الحفظ...", saved: "اتحفظت بيانات البروفايل",
    nameReq: "الاسم مطلوب (من 1 لـ 40 حرف)", urlHttps: "الرابط لازم يبدأ بـ https://",
    noImgbb: "رفع الصور مش متفعّل لسه من لوحة التحكم. تقدر تحط رابط صورة https:// مباشر.",
    imgbbFail: "فشل رفع الصورة: ", notImage: "الملف ده مش صورة مدعومة",
    joined: "عضو في Forge", accountNote: "الاسم والصورة دي هيظهروا جنب تعليقاتك وردودك لكل المستخدمين.",
    // favorites, library & downloads
    library: "مكتبتي", favorites: "المفضلة", myDownloads: "تحميلاتي", mySubmissions: "طلباتي",
    favAdd: "أضف للمفضلة", favRemove: "شيل من المفضلة",
    favAdded: "اتضاف للمفضلة", favRemoved: "اتشال من المفضلة",
    favLogin: "سجّل دخول عشان تضيف البرنامج للمفضلة",
    needAuthLibrary: "سجّل دخول عشان تشوف مفضلتك وتحميلاتك وطلبات النشر.",
    noFavorites: "لسه ماضفتش برامج للمفضلة. اضغط على القلب جنب أي برنامج.",
    noDownloads: "لسه ماحملتش برامج من المتجر.",
    noSubmissions: "لسه ماقدمتش طلبات نشر. جرّب زر «انشر تطبيقك»!",
    downloadedVer: "الإصدار المحمّل:", downloadedOn: "تاريخ التحميل:",
    // updates bell
    updates: "التحديثات", noUpdates: "كل برامجك محدّثة لآخر إصدار!",
    updateAvail: "تحديث متاح", updateBtn: "تحديث", updateRecorded: "اتسجّل الإصدار الجديد",
    // submissions
    submitApp: "انشر تطبيقك", submitTitle: "نشر تطبيق جديد",
    submitNote: "طلبك هيتراجع من إدارة Forge قبل ما يظهر في المتجر.",
    needAuthSubmit: "سجّل دخول عشان تقدر تنشر تطبيقك في Forge.",
    subNameAr: "اسم التطبيق بالعربي *", subNameEn: "اسم التطبيق بالإنجليزي (اختياري)",
    subShortAr: "وصف مختصر بالعربي *", subShortEn: "وصف مختصر بالإنجليزي (اختياري)",
    subDescAr: "الوصف الكامل بالعربي (اختياري)", subDescEn: "الوصف الكامل بالإنجليزي (اختياري)",
    subCategory: "التصنيف *", subVersion: "رقم الإصدار *", subSize: "الحجم (اختياري)",
    subUrl: "رابط التحميل (https://) *",
    subIcon: "الأيقونة (ارفع صورة)", subIconLink: "أو رابط أيقونة https://",
    subShots: "لقطات الشاشة (ممكن أكتر من صورة)", subShotLink: "أو رابط لقطة شاشة https://",
    sendSub: "إرسال للمراجعة", subSent: "تم إرسال طلبك للمراجعة بنجاح!",
    subReqErr: "املأ الاسم بالعربي، الوصف المختصر، ورابط تحميل صحيح يبدأ بـ https://",
    subStatusPending: "قيد المراجعة", subStatusApproved: "اتقبل", subStatusRejected: "اترفض",
    rejectReason: "سبب الرفض:", viewApp: "عرض التطبيق", cancelSub: "حذف الطلب",
    cancelSubAsk: "متأكد إنك عايز تحذف طلب النشر ده؟", subDeleted: "تم حذف الطلب",
    publishedBy: "نشر بواسطة:", imgWait: "استنى لحد ما الصور تخلص رفع",
    // ratings
    ratingsTitle: "التقييمات", ratingsWord: "تقييم", noRatings: "لسه مفيش تقييمات",
    ratePrompt: "اضغط على النجوم لتقييم البرنامج",
    yourRating: "تقييمك:", rateSaved: "شكراً! تم حفظ تقييمك",
    rateUpdated: "تم تحديث تقييمك", rateLogin: "سجّل دخول عشان تقيّم البرنامج",
    starOf: "نجمة من 5",
    // comments
    commentsTitle: "التعليقات", writeComment: "اكتب تعليقك...",
    writeReply: "اكتب ردك...", send: "إرسال", reply: "رد",
    delete: "حذف", cancel: "إلغاء", confirmDelete: "تأكيد الحذف",
    deleteCmtAsk: "متأكد إنك عايز تحذف التعليق ده؟",
    deleteWithRepliesAsk: "متأكد؟ هيتحذف التعليق ومعاه كل الردود اللي تحته.",
    cmtAdded: "تم نشر تعليقك", replyAdded: "تم نشر ردك", cmtDeleted: "تم حذف التعليق",
    cmtEmpty: "اكتب تعليق الأول", cmtTooLong: "التعليق أطول من المسموح",
    noComments: "لسه مفيش تعليقات. كن أول من يعلّق!",
    loginToComment: "سجّل دخول عشان تكتب تعليق أو ترد على غيرك.",
    loginToReply: "سجّل دخول عشان ترد على التعليق",
    deletedParent: "تم حذف التعليق الأصلي",
    prev: "السابق", next: "التالي", userFallback: "مستخدم",
    // downloads counter & static pages
    downloadsWord: "تحميل", preparing: "جاري التحضير...", secUnit: "ث",
    dlStarted: "تم بدء التحميل", dlCountError: "تعذر تحديث عداد التحميل",
    privacyTitle: "سياسة الخصوصية", termsTitle: "شروط الاستخدام", aboutTitle: "من نحن", contactTitle: "اتصل بنا",
    copyEmail: "نسخ الإيميل", emailCopied: "تم نسخ البريد الإلكتروني", sendEmail: "راسلنا بالإيميل",
    featuredApps: "تطبيقات مميزة", mostDownloaded: "الأكثر تحميلًا", latestApps: "أحدث التطبيقات",
    similarApps: "تطبيقات مشابهة", technicalInfo: "معلومات تقنية",
    lastRelease: "تاريخ آخر إصدار", sha256: "بصمة SHA-256",
    architectures: "المعالجات المدعومة", copySha256: "نسخ بصمة SHA-256",
    hashCopied: "اتنسخت", copyFailed: "تعذر النسخ",
    reportIssue: "بلغ عن مشكلة", contactUs: "تواصل معنا",
    reportTitle: "الإبلاغ عن مشكلة", issueType: "نوع المشكلة",
    issueBrokenLink: "رابط تحميل بايظ", issueNotWorking: "التطبيق مش شغال",
    issueWrongInfo: "معلومة غلط", issueRequest: "طلب تطبيق", issueOther: "حاجة تانية",
    reportMessage: "رسالتك", reportPlaceholder: "اكتب تفاصيل المشكلة أو طلبك (حد أقصى 1000 حرف)",
    reportSend: "إرسال البلاغ", reportSent: "وصلنا بلاغك، شكرًا ليك",
    reportFailed: "حصلت مشكلة، حاول تاني", reportWait: "من فضلك استنى 30 ثانية قبل إرسال بلاغ آخر",
    // errors
    errGeneric: "حصلت مشكلة: ",
    errBadCred: "الإيميل أو كلمة السر غلط",
    errBadEmail: "الإيميل مكتوب غلط",
    errEmailUsed: "الإيميل ده مسجل قبل كده",
    errWeakPass: "كلمة السر قصيرة (لازم 6 حروف أو أكتر)",
    errTooMany: "محاولات كتير، استنى شوية وجرب تاني",
    errUnauthDomain: "الدومين ده مش مضاف في Authorized domains في Firebase",
    errNotAllowed: "طريقة الدخول دي مش مفعلة في Firebase Console",
    errPopupClosed: "قفلت نافذة جوجل قبل ما تكمل",
    errPopupBlocked: "المتصفح منع نافذة جوجل، اسمح بالنوافذ المنبثقة",
    errPerm: "Firestore رفض العملية — اتأكد إنك حدّثت قواعد الحماية",
    errNet: "مفيش اتصال بالإنترنت"
  },
  en: {
    home: "Home", apps: "Apps", search: "Search by app name or description", all: "All",
    homeTitle: "Free Android Apps Download | Forge",
    available: "Available now", dev: "In development", featured: "Featured",
    loadMore: "Load more",
    retry: "Retry",
    retryLoadError: "There was a problem loading the data.",
    details: "Details", download: "Download", soon: "Download not available yet",
    features: "Features", about: "About", back: "Back",
    oldVersions: "Previous versions", latestVersion: "Latest", versionDownload: "Download",
    releaseDate: "Release date", fileSize: "Size",
    antiAds: "Contains ads", antiTracking: "Tracks your usage",
    antiNonFreeNet: "Depends on non-free network services", antiNonFreeDep: "Depends on non-free libraries",
    antiKnownVuln: "Known vulnerability", antiWarnings: "App warnings",
    permissionsTitle: "Requested permissions", permissionInternet: "Internet access",
    permissionCamera: "Camera", permissionMicrophone: "Microphone",
    permissionFineLocation: "Precise location", permissionFiles: "Files",
    permissionNotifications: "Notifications", permissionVibrate: "Vibration",
    permissionWakeLock: "Keep device awake", permissionBoot: "Run after restart",
    permissionForegroundService: "Background service", permissionNetworkState: "View network status",
    permissionWifiState: "View Wi-Fi status", permissionWifiChange: "Change Wi-Fi settings",
    permissionBluetooth: "Bluetooth", permissionNfc: "Near-field communication",
    permissionFingerprint: "Fingerprint authentication", permissionExactAlarm: "Exact alarms",
    permissionIgnoreBattery: "Ignore battery optimization", permissionReadContacts: "Read contacts",
    permissionWriteContacts: "Edit contacts", permissionCallPhone: "Make calls",
    permissionPhoneState: "Phone status", permissionSendSms: "Send SMS",
    permissionReceiveSms: "Receive SMS", permissionBodySensors: "Body sensors",
    permissionActivityRecognition: "Track physical activity", permissionFlashlight: "Flashlight",
    permissionAudioSettings: "Audio settings", permissionOverlay: "Display over other apps",
    permissionInstallPackages: "Install apps", permissionQueryPackages: "View installed apps",
    showAll: "Show all", showLess: "Show less",
    packageName: "Package name", minAndroid: "Minimum Android version", whatsNew: "What's new",
    loading: "Loading...", none: "No matching apps",
    error: "Could not load apps. Check your connection and refresh.",
    missing: "This app was not found", why: "Why Forge?",
    why1: "Lightweight apps", why2: "Free", why3: "Respects your privacy",
    win: "This app runs on Windows. Copy the link and open it on your computer.",
    copy: "Copy page link", share: "Share", copied: "Link copied",
    tiktok: "TikTok", other: "عربي", close: "Close", shot: "App screenshot",
    // auth & profile
    login: "Sign in", logout: "Sign out", profile: "Profile", admin: "Admin panel",
    signinTitle: "Sign in", signupTitle: "Create account",
    signinTab: "Sign in", signupTab: "Sign up",
    googleBtn: "Continue with Google", orEmail: "Or with email and password",
    nameLbl: "Display name", emailLbl: "Email", passLbl: "Password",
    forgot: "Forgot password", resetSent: "If this email is registered, a reset link has been sent",
    signedIn: "Welcome, ", signedOut: "Signed out",
    needAuthProfile: "Sign in to edit your profile",
    profileTitle: "Your Profile", changePhoto: "Change photo",
    uploading: "Uploading photo...", photoUploaded: "Photo uploaded — don't forget to save",
    photoUrlLbl: "Or paste a direct image URL (https://)", useLink: "Use",
    resetGoogle: "Reset Google photo", removePhoto: "Remove photo",
    save: "Save changes", saving: "Saving...", saved: "Profile saved",
    nameReq: "Name is required (1–40 chars)", urlHttps: "URL must start with https://",
    noImgbb: "Image upload isn't enabled in Admin settings yet. You can paste an https:// image URL instead.",
    imgbbFail: "Upload failed: ", notImage: "Unsupported image file",
    joined: "Forge member", accountNote: "Your name and photo appear next to your comments and replies for everyone.",
    // favorites, library & downloads
    library: "My Library", favorites: "Favorites", myDownloads: "Downloads", mySubmissions: "Submissions",
    favAdd: "Add to favorites", favRemove: "Remove from favorites",
    favAdded: "Added to favorites", favRemoved: "Removed from favorites",
    favLogin: "Sign in to save favorites",
    needAuthLibrary: "Sign in to view your favorites, downloads, and app submissions.",
    noFavorites: "No favorite apps yet. Tap the heart on any app.",
    noDownloads: "You haven't downloaded any apps yet.",
    noSubmissions: "You haven't submitted any apps yet. Try «Publish your app»!",
    downloadedVer: "Downloaded:", downloadedOn: "Date:",
    // updates bell
    updates: "Updates", noUpdates: "All your apps are up to date!",
    updateAvail: "Update available", updateBtn: "Update", updateRecorded: "New version recorded",
    // submissions
    submitApp: "Publish app", submitTitle: "Submit an App",
    submitNote: "Your submission will be reviewed by Forge admins before appearing in the store.",
    needAuthSubmit: "Sign in to submit your app to Forge.",
    subNameAr: "App name (Arabic) *", subNameEn: "App name (English, optional)",
    subShortAr: "Short description (Arabic) *", subShortEn: "Short description (English, optional)",
    subDescAr: "Full description (Arabic, optional)", subDescEn: "Full description (English, optional)",
    subCategory: "Category *", subVersion: "Version *", subSize: "Size (optional)",
    subUrl: "Download URL (https://) *",
    subIcon: "App icon (upload image)", subIconLink: "Or icon URL https://",
    subShots: "Screenshots (multiple allowed)", subShotLink: "Or screenshot URL https://",
    sendSub: "Submit for review", subSent: "Submission sent for review!",
    subReqErr: "Fill in the Arabic name, short description, and a valid https:// download URL.",
    subStatusPending: "Pending review", subStatusApproved: "Approved", subStatusRejected: "Rejected",
    rejectReason: "Reason:", viewApp: "Open app", cancelSub: "Delete request",
    cancelSubAsk: "Delete this pending submission?", subDeleted: "Submission deleted",
    publishedBy: "Published by:", imgWait: "Wait for images to finish uploading",
    // ratings
    ratingsTitle: "Ratings", ratingsWord: "ratings", noRatings: "No ratings yet",
    ratePrompt: "Tap a star to rate this app",
    yourRating: "Your rating:", rateSaved: "Thanks! Rating saved",
    rateUpdated: "Rating updated", rateLogin: "Sign in to rate this app",
    starOf: "stars out of 5",
    // comments
    commentsTitle: "Comments", writeComment: "Write a comment...",
    writeReply: "Write a reply...", send: "Post", reply: "Reply",
    delete: "Delete", cancel: "Cancel", confirmDelete: "Confirm delete",
    deleteCmtAsk: "Are you sure you want to delete this comment?",
    deleteWithRepliesAsk: "Delete this comment and all replies under it?",
    cmtAdded: "Comment posted", replyAdded: "Reply posted", cmtDeleted: "Comment deleted",
    cmtEmpty: "Write something first", cmtTooLong: "Comment is too long",
    noComments: "No comments yet. Be the first to comment!",
    loginToComment: "Sign in to post a comment or reply.",
    loginToReply: "Sign in to reply to this comment",
    deletedParent: "Original comment deleted",
    prev: "Previous", next: "Next", userFallback: "User",
    // downloads counter & static pages
    downloadsWord: "downloads", preparing: "Preparing...", secUnit: "s",
    dlStarted: "Download started", dlCountError: "Could not update the download counter",
    privacyTitle: "Privacy Policy", termsTitle: "Terms of Use", aboutTitle: "About Us", contactTitle: "Contact Us",
    copyEmail: "Copy email", emailCopied: "Email copied", sendEmail: "Email us",
    featuredApps: "Featured Apps", mostDownloaded: "Most downloaded", latestApps: "Latest apps",
    similarApps: "Similar Apps", technicalInfo: "Technical information",
    lastRelease: "Last release", sha256: "SHA-256",
    architectures: "Supported architectures", copySha256: "Copy SHA-256",
    hashCopied: "Copied", copyFailed: "Could not copy",
    reportIssue: "Report a problem", contactUs: "Contact us",
    reportTitle: "Report a problem", issueType: "Issue type",
    issueBrokenLink: "Broken download link", issueNotWorking: "App isn't working",
    issueWrongInfo: "Incorrect information", issueRequest: "App request", issueOther: "Something else",
    reportMessage: "Message", reportPlaceholder: "Describe the issue or request (max 1000 characters)",
    reportSend: "Send report", reportSent: "Your report has been received. Thank you.",
    reportFailed: "Something went wrong. Please try again.", reportWait: "Please wait 30 seconds before sending another report",
    // errors
    errGeneric: "Error: ",
    errBadCred: "Wrong email or password",
    errBadEmail: "Invalid email address",
    errEmailUsed: "This email is already registered",
    errWeakPass: "Password is too short (min 6 characters)",
    errTooMany: "Too many attempts, please wait and try again",
    errUnauthDomain: "This domain is not in Firebase Authorized domains",
    errNotAllowed: "This sign-in method is not enabled in Firebase Console",
    errPopupClosed: "Google sign-in popup was closed",
    errPopupBlocked: "Popup was blocked by browser — allow popups and retry",
    errPerm: "Firestore denied the request — check your security rules",
    errNet: "Network error"
  }
};

const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const requestedLanguage = new URLSearchParams(location.search).get("lang");
let lang = requestedLanguage === "en" ? "en"
  : requestedLanguage === "ar" ? "ar"
    : read("forge-lang") === "en" || document.documentElement.lang === "en" ? "en" : "ar";
let apps = null, failed = false, q = "", filter = "all", catFilter = requestedCategory(), tagFilter = "";
let showAppsSkeleton = false, appsLoadingTimer = null, appsUnsub = null, fadeInLoadedContent = false;
const APPS_PER_BATCH = 24;
let visibleBatches = 1;
let currentUser = null, myProfile = null, sharedImgbbKey = "", authReady = false;
let myDownloads = new Map(), mySubmissions = [];
let downloadCounts = new Map();
let restoredAppsFromCache = false, restoredDownloadsFromCache = false;
const downloadingIds = new Set();
let libTab = "favorites";
let menuOpen = false, notifOpen = false;
let activeAppId = null, activeViewKey = "";
let similarMarqueeCleanup = null;
let heroSliderCleanup = null;
const homeMarqueeCleanups = new Map();
let activeComments = [], activeMyRating = 0;
let replyOpenFor = null;
let detailUnsubs = [], myProfileUnsub = null, uploadKeyUnsub = null, downloadsUnsub = null, subsUnsub = null;
const userProfiles = new Map(), userUnsubs = new Map();
let lastReportSentAt = Number(read("forge-report-sent-at")) || 0;
let reportSubmitting = false;

const PUBLIC_CACHE_DB = "forge-public-store-cache";
let publicCacheDbPromise;
function openPublicCacheDb() {
  if (!publicCacheDbPromise) {
    publicCacheDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(PUBLIC_CACHE_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore("snapshots");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return publicCacheDbPromise;
}
function sanitizePublicCache(value) {
  if (value && typeof value.toDate === "function") return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(sanitizePublicCache);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, sanitizePublicCache(entry)]));
  }
  return value;
}
async function readPublicCache(key) {
  const db = await openPublicCacheDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("snapshots", "readonly").objectStore("snapshots").get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function writePublicCache(key, value) {
  try {
    const db = await openPublicCacheDb();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction("snapshots", "readwrite");
      transaction.objectStore("snapshots").put(sanitizePublicCache(value), key);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error("Public cache write aborted"));
    });
  } catch (error) {
    console.warn("Could not cache public Forge data", error);
  }
}

const $ = id => document.getElementById(id);
const t = k => T[lang][k];
function adSlot(format, placement) {
  const native = format === "native";
  const ad = native
    ? [
      h("script", {
        async: true,
        fetchpriority: "high",
        "data-cfasync": "false",
        src: "https://bauval.org/21/497a5f75d599f37d87de625e0b28f87f"
      }),
      h("div", {
        id: "container-497a5f75d599f37d87de625e0b28f87f",
        class: "ad-slot__native-content"
      })
    ]
    : [
      h("script", {}, "atOptions = { 'key' : '82af3bd914677308ef72a28f158e5ae7', 'format' : 'iframe', 'height' : 250, 'width' : 300, 'params' : {} };"),
      h("script", {
        "data-cfasync": "false",
        src: "https://bauval.org/22/82af3bd914677308ef72a28f158e5ae7"
      }),
      h("div", { class: "ad-slot__banner-content" })
    ];
  return h("aside", {
    class: "ad-slot " + (native ? "ad-slot--native " : "ad-slot--banner ") + placement,
    "data-ad-placement": placement,
    "aria-label": "إعلان"
  }, h("span", {}, "إعلان"), ...ad);
}

function arabicAppDescription(app) {
  const description = [app.descAr, app.shortAr]
    .find(value => typeof value === "string" && value.trim());
  return description || `تعرّف على ${app.nameAr || app.nameEn || "هذا التطبيق"} ومميزاته ومعلوماته قبل تحميله من Forge.`;
}
const loc = (a, f) => (lang === "en" ? a[f + "En"] || a[f + "Ar"] : a[f + "Ar"] || a[f + "En"]) || "";
const list = (a, f) => { const v = loc(a, f); return Array.isArray(v) ? v : []; };
const norm = s => String(s || "").toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const encodeRouteId = id => {
  const bytes = new TextEncoder().encode(String(id));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};
const appSlug = a => {
  const slugify = value => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const id = String(a.id);
  const idPart = /^[A-Za-z0-9_-]+$/.test(id) ? id : "~" + encodeRouteId(id);
  return (slugify(a.nameEn) || slugify(id) || "app") + "--" + idPart;
};
const isLocalHost = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const href = a => isLocalHost
  ? "#/app/" + encodeURIComponent(String(a.id))
  : "/app/" + appSlug(a);
const shareUrl = a => {
  const url = new URL(isLocalHost ? location.pathname + href(a) : href(a), location.origin);
  if (!isLocalHost) url.searchParams.set("lang", lang);
  return url.href;
};
const homeHref = () => location.pathname === "/" || location.pathname === "/index.html" ? "#/" : "/";
const appIdFromSlug = slug => {
  const separator = slug.indexOf("--");
  if (separator < 0) return "";
  try {
    let token = slug.slice(separator + 2);
    if (!token.startsWith("~")) return decodeURIComponent(token);
    token = token.slice(1).replace(/-/g, "+").replace(/_/g, "/");
    const padded = token + "=".repeat((4 - token.length % 4) % 4);
    return new TextDecoder().decode(Uint8Array.from(atob(padded), char => char.charCodeAt(0)));
  } catch { return ""; }
};
const getFavorites = () => (Array.isArray(myProfile?.favorites) ? myProfile.favorites : []);
const isFav = id => getFavorites().includes(id);

const auth = A.getAuth(app);
const db = F.getFirestore(app);

function authErr(e) {
  const map = {
    "auth/invalid-credential": "errBadCred",
    "auth/invalid-email": "errBadEmail",
    "auth/email-already-in-use": "errEmailUsed",
    "auth/weak-password": "errWeakPass",
    "auth/too-many-requests": "errTooMany",
    "auth/unauthorized-domain": "errUnauthDomain",
    "auth/operation-not-allowed": "errNotAllowed",
    "auth/popup-closed-by-user": "errPopupClosed",
    "auth/popup-blocked": "errPopupBlocked",
    "auth/network-request-failed": "errNet",
    "permission-denied": "errPerm"
  };
  return map[e?.code] ? t(map[e.code]) : t("errGeneric") + (e?.code || e?.message || "");
}
function toast(m) {
  const el = $("toast");
  el.textContent = m; el.hidden = false;
  clearTimeout(el._h); el._h = setTimeout(() => el.hidden = true, 2800);
}
const getImgbbKey = () => (sharedImgbbKey || read("forge-imgbb-key") || (window.IMGBB_KEY || "")).trim();
const getMyName = () => (myProfile?.displayName || currentUser?.displayName || (currentUser?.email || "").split("@")[0] || t("userFallback")).slice(0, 40);
const getMyPhoto = () => safeUrl(myProfile?.photoURL ?? currentUser?.photoURL ?? "");
const displayCat = a => {
  const cid = appCategory(a);
  return cid ? categoryLabel(cid, lang) : loc(a, "category");
};

// ==================== Downloads & Updates ====================
function getAvailableUpdates() {
  if (!currentUser || !apps || !myDownloads.size) return [];
  const out = [];
  for (const [appId, dl] of myDownloads.entries()) {
    const a = apps.find(x => x.id === appId);
    if (!a || a.status !== "available" || !a.version) continue;
    if (compareVersions(a.version, dl.version) > 0) {
      out.push({ app: a, oldVersion: dl.version || "—", newVersion: a.version });
    }
  }
  return out;
}

async function recordDownload(a, silent = false) {
  if (!currentUser || !a?.id) return;
  const ver = (a.version || "1.0.0").trim().slice(0, 40);
  try {
    await F.setDoc(F.doc(db, "users", currentUser.uid, "downloads", a.id), {
      appId: a.id,
      version: ver,
      downloadedAt: F.serverTimestamp()
    });
    if (!silent) toast(t("updateRecorded") + ": " + ver);
  } catch (e) { console.error("recordDownload", e); }
}

function renderNotifArea() {
  const box = $("notifArea"); if (!box) return;
  if (!currentUser) { notifOpen = false; box.replaceChildren(); return; }
  const updates = getAvailableUpdates();
  const btn = h("button", {
    type: "button",
    class: "notif-btn",
    "aria-label": t("updates"),
    "aria-expanded": String(notifOpen),
    onclick: e => { e.stopPropagation(); menuOpen = false; notifOpen = !notifOpen; renderAuthArea(); renderNotifArea(); }
  },
    icon("notifications"),
    updates.length > 0 && h("span", { class: "notif-badge" }, String(updates.length > 9 ? "9+" : updates.length)));

  const menu = notifOpen ? h("div", { class: "notif-menu", role: "menu", onclick: e => e.stopPropagation() },
    h("div", { class: "um-head" }, icon("update", "sm"), h("strong", {}, t("updates") + (updates.length ? " (" + updates.length + ")" : ""))),
    updates.length === 0
      ? h("p", { class: "notif-empty" }, t("noUpdates"))
      : h("div", { class: "notif-list" }, updates.map(u =>
        h("div", { class: "notif-item" },
          appIcon(u.app, "xs-icon"),
          h("div", { class: "notif-meta" },
            h("strong", {}, loc(u.app, "name")),
            h("small", { dir: "ltr" }, (u.oldVersion || "—") + " → " + u.newVersion)),
          h("button", { type: "button", class: "btn primary sm-btn", onclick: async () => {
            notifOpen = false; renderNotifArea();
            await recordDownload(u.app, false);
            location.href = href(u.app);
          } }, icon("update", "sm"), t("updateBtn")))))) : null;

  box.replaceChildren(h("div", { class: "notif-wrap" }, btn, menu));
}

// ==================== Favorites ====================
async function toggleFavorite(appId, btnEl) {
  if (!currentUser) return openAuthModal(t("favLogin"));
  const adding = !isFav(appId);
  const nextFavs = adding
    ? [...new Set([...getFavorites(), appId])]
    : getFavorites().filter(x => x !== appId);
  // تحديث فوري للواجهة
  myProfile = { ...(myProfile || {}), favorites: nextFavs };
  if (btnEl) {
    btnEl.classList.toggle("is-fav", adding);
    btnEl.firstChild?.classList.toggle("fill", adding);
    btnEl.setAttribute("aria-pressed", String(adding));
    btnEl.setAttribute("aria-label", t(adding ? "favRemove" : "favAdd"));
  }
  try {
    const ref = F.doc(db, "users", currentUser.uid);
    const snap = await F.getDoc(ref);
    if (snap.exists()) {
      await F.updateDoc(ref, { favorites: adding ? F.arrayUnion(appId) : F.arrayRemove(appId) });
    } else {
      await F.setDoc(ref, {
        displayName: getMyName(),
        photoURL: getMyPhoto(),
        favorites: nextFavs,
        createdAt: F.serverTimestamp(),
        updatedAt: F.serverTimestamp()
      });
    }
    toast(t(adding ? "favAdded" : "favRemoved"));
    if (location.hash === "#/library" && libTab === "favorites") libraryView();
  } catch (e) {
    console.error("favorite failed", e);
    toast(authErr(e));
  }
}

function favButton(a, cls = "") {
  const on = isFav(a.id);
  return h("button", {
    type: "button",
    class: "fav-btn " + cls + (on ? " is-fav" : ""),
    "data-fav-id": a.id,
    "aria-label": t(on ? "favRemove" : "favAdd"),
    "aria-pressed": String(on),
    title: t(on ? "favRemove" : "favAdd"),
    onclick: e => { e.preventDefault(); e.stopPropagation(); toggleFavorite(a.id, e.currentTarget); }
  }, icon("favorite", on ? "fill" : ""));
}

function syncFavButtons() {
  document.querySelectorAll("[data-fav-id]").forEach(btn => {
    const on = isFav(btn.dataset.favId);
    btn.classList.toggle("is-fav", on);
    btn.firstChild?.classList.toggle("fill", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", t(on ? "favRemove" : "favAdd"));
    btn.setAttribute("title", t(on ? "favRemove" : "favAdd"));
  });
}

// ==================== User Profiles & Auth ====================
async function ensureUserProfile(u) {
  if (!u) return;
  const ref = F.doc(db, "users", u.uid);
  try {
    const snap = await F.getDoc(ref);
    if (!snap.exists()) {
      const displayName = (u.displayName || (u.email || "").split("@")[0] || t("userFallback")).trim().slice(0, 40);
      const photoURL = safeUrl(u.photoURL || "");
      await F.setDoc(ref, {
        displayName,
        photoURL,
        favorites: [],
        createdAt: F.serverTimestamp(),
        updatedAt: F.serverTimestamp()
      });
    }
  } catch (e) { console.error("ensureUserProfile", e); }
}

function subscribeUserProfile(uid) {
  if (!uid || userUnsubs.has(uid)) return;
  const unsub = F.onSnapshot(F.doc(db, "users", uid), s => {
    if (s.exists()) {
      userProfiles.set(uid, s.data());
      if (activeAppId) refreshCommentsList();
    }
  }, () => {});
  userUnsubs.set(uid, unsub);
}

function authorInfo(c) {
  const live = c.uid ? userProfiles.get(c.uid) : null;
  return {
    name: live?.displayName || c.authorName || t("userFallback"),
    photo: live ? safeUrl(live.photoURL || "") : safeUrl(c.authorPhoto || "")
  };
}

function renderAuthArea() {
  const box = $("authArea"); if (!box) return;
  if (!currentUser) {
    menuOpen = false;
    box.replaceChildren(h("button", {
      type: "button",
      class: "auth-btn",
      onclick: () => openAuthModal()
    }, icon("login", "sm"), h("span", {}, t("login"))));
    return;
  }
  const name = getMyName();
  const photo = getMyPhoto();
  const pill = h("button", {
    type: "button",
    class: "user-pill",
    "aria-expanded": String(menuOpen),
    "aria-haspopup": "menu",
    onclick: e => { e.stopPropagation(); notifOpen = false; menuOpen = !menuOpen; renderNotifArea(); renderAuthArea(); }
  }, avatar(photo, name, "xs"), h("span", { class: "user-name" }, name));
  const menu = menuOpen ? h("div", { class: "user-menu", role: "menu", onclick: e => e.stopPropagation() },
    h("div", { class: "um-head" }, avatar(photo, name, "sm"), h("div", { class: "um-meta" }, h("strong", {}, name), h("small", { dir: "ltr" }, currentUser.email || ""))),
    h("a", { href: "#/profile", role: "menuitem", onclick: () => { menuOpen = false; renderAuthArea(); } }, icon("person", "sm"), t("profile")),
    h("a", { href: "#/library", role: "menuitem", onclick: () => { menuOpen = false; renderAuthArea(); } }, icon("bookmarks", "sm"), t("library")),
    h("a", { href: "#/submit", role: "menuitem", onclick: () => { menuOpen = false; renderAuthArea(); } }, icon("add_circle", "sm"), t("submitApp")),
    isOwner(currentUser) && h("a", { href: "admin.html", role: "menuitem" }, icon("settings", "sm"), t("admin")),
    h("button", { type: "button", role: "menuitem", class: "um-out", onclick: async () => {
      menuOpen = false;
      await A.signOut(auth);
      toast(t("signedOut"));
    } }, icon("logout", "sm"), t("logout"))) : null;
  box.replaceChildren(h("div", { class: "user-wrap" }, pill, menu));
}

document.addEventListener("click", () => {
  let changed = false;
  if (menuOpen) { menuOpen = false; changed = true; }
  if (notifOpen) { notifOpen = false; changed = true; }
  if (changed) { renderAuthArea(); renderNotifArea(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && (menuOpen || notifOpen)) {
    menuOpen = false; notifOpen = false;
    renderAuthArea(); renderNotifArea();
  }
});

function openAuthModal(reason = "", defaultMode = "signin") {
  const dlg = $("authDlg");
  let mode = defaultMode;
  const msg = h("p", { class: "msg" + (reason ? " info" : ""), role: "alert" }, reason);
  const nameIn = h("input", { class: "in", type: "text", autocomplete: "name", maxlength: "40", placeholder: t("nameLbl") });
  const emailIn = h("input", { class: "in", type: "email", autocomplete: "email", dir: "ltr", required: true });
  const passIn = h("input", { class: "in", type: "password", autocomplete: "current-password", dir: "ltr", required: true, minlength: "6" });
  const nameField = h("label", { class: "field" }, h("span", {}, t("nameLbl")), nameIn);
  const submitBtn = h("button", { type: "submit", class: "btn primary big-sm" }, icon("login"), t("signinTab"));
  const forgotBtn = h("button", { type: "button", class: "btn", onclick: async () => {
    const em = emailIn.value.trim();
    if (!em) { msg.className = "msg err"; msg.textContent = t("errBadEmail"); return; }
    try { await A.sendPasswordResetEmail(auth, em); msg.className = "msg ok"; msg.textContent = t("resetSent"); }
    catch (e) { msg.className = "msg err"; msg.textContent = authErr(e); }
  } }, icon("mail", "sm"), t("forgot"));
  const titleEl = h("h2", {}, icon("account_circle"), t("signinTitle"));
  const tabIn = h("button", { type: "button", class: "active" }, t("signinTab"));
  const tabUp = h("button", { type: "button" }, t("signupTab"));

  const setMode = m => {
    mode = m;
    tabIn.classList.toggle("active", m === "signin");
    tabUp.classList.toggle("active", m === "signup");
    titleEl.replaceChildren(icon("account_circle"), t(m === "signin" ? "signinTitle" : "signupTitle"));
    nameField.hidden = m === "signin";
    passIn.autocomplete = m === "signin" ? "current-password" : "new-password";
    submitBtn.replaceChildren(icon(m === "signin" ? "login" : "person"), t(m === "signin" ? "signinTab" : "signupTab"));
    forgotBtn.hidden = m === "signup";
    if (!reason) msg.textContent = "";
    reason = "";
  };
  tabIn.onclick = () => setMode("signin");
  tabUp.onclick = () => setMode("signup");

  const googleBtn = h("button", { type: "button", class: "btn primary big-sm google-btn", onclick: async () => {
    msg.textContent = ""; googleBtn.disabled = true;
    try {
      const cred = await A.signInWithPopup(auth, new A.GoogleAuthProvider());
      await ensureUserProfile(cred.user);
      dlg.close();
      toast(t("signedIn") + (cred.user.displayName || ""));
    } catch (e) { msg.className = "msg err"; msg.textContent = authErr(e); }
    finally { googleBtn.disabled = false; }
  } }, icon("account_circle"), t("googleBtn"));

  const form = h("form", { onsubmit: async e => {
    e.preventDefault();
    msg.textContent = ""; submitBtn.disabled = true;
    const em = emailIn.value.trim(), pw = passIn.value;
    try {
      if (mode === "signup") {
        const nm = nameIn.value.trim();
        if (!nm || nm.length > 40) { msg.className = "msg err"; msg.textContent = t("nameReq"); return; }
        const cred = await A.createUserWithEmailAndPassword(auth, em, pw);
        await A.updateProfile(cred.user, { displayName: nm }).catch(() => {});
        await F.setDoc(F.doc(db, "users", cred.user.uid), {
          displayName: nm,
          photoURL: "",
          favorites: [],
          createdAt: F.serverTimestamp(),
          updatedAt: F.serverTimestamp()
        });
        dlg.close();
        toast(t("signedIn") + nm);
      } else {
        const cred = await A.signInWithEmailAndPassword(auth, em, pw);
        await ensureUserProfile(cred.user);
        dlg.close();
        toast(t("signedIn") + (cred.user.displayName || em.split("@")[0]));
      }
    } catch (err) { msg.className = "msg err"; msg.textContent = authErr(err); }
    finally { submitBtn.disabled = false; }
  } },
    nameField,
    h("label", { class: "field" }, h("span", {}, t("emailLbl")), emailIn),
    h("label", { class: "field" }, h("span", {}, t("passLbl")), passIn),
    h("div", { class: "row" }, submitBtn, forgotBtn));

  dlg.replaceChildren(
    h("div", { class: "dlg-head" }, titleEl, h("button", { type: "button", class: "ib", "aria-label": t("close"), onclick: () => dlg.close() }, icon("close"))),
    msg,
    googleBtn,
    h("div", { class: "auth-sep" }, h("span", {}, t("orEmail"))),
    h("div", { class: "tabs compact" }, tabIn, tabUp),
    form);
  setMode(mode);
  if (!dlg.open) dlg.showModal();
}

function askConfirm(message, onYes) {
  const d = $("ask");
  d.replaceChildren(
    h("p", {}, message),
    h("div", { class: "row", style: "margin-top:16px" },
      h("button", { type: "button", class: "btn danger", onclick: () => { d.close(); onYes(); } }, icon("delete", "sm"), t("confirmDelete")),
      h("button", { type: "button", class: "btn", onclick: () => d.close() }, icon("close", "sm"), t("cancel"))));
  d.showModal();
}

// ==================== Store Views ====================
const chip = a => h("span", { class: "chip " + (a.status === "available" ? "available" : "dev") }, t(a.status === "available" ? "available" : "dev"));

const getContactEmail = () => (window.CONTACT_EMAIL || window.ADMIN_EMAIL || "").trim();

function parseSizeMB(raw) {
  if (raw == null || raw === "") return 0;
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const normalized = String(raw).replace(/[٠-٩]/g, d => String(arabicDigits.indexOf(d))).replace(/,/g, ".").trim();
  const m = normalized.match(/(\d+(?:\.\d+)?)\s*(gb|g\.b|جيجا|ج\.ب|mb|m\.b|ميجا|م\.ب|kb|k\.b|كيلو|ك\.ب)?/i);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val) || val <= 0) return 0;
  const unit = (m[2] || "mb").toLowerCase();
  if (/^(gb|g\.b|جيجا|ج\.ب)$/.test(unit)) return Math.round(val * 1024 * 10) / 10;
  if (/^(kb|k\.b|كيلو|ك\.ب)$/.test(unit)) return Math.max(0.1, Math.round((val / 1024) * 10) / 10);
  return Math.round(val * 10) / 10;
}

function downloadDelaySec(sizeMB) {
  if (sizeMB >= 10 && sizeMB <= 60) return 3;
  if (sizeMB > 60 && sizeMB <= 100) return 5;
  if (sizeMB > 100 && sizeMB <= 200) return 7;
  if (sizeMB > 200) return 7;
  return 3;
}

function syncDownloadCounts() {
  document.querySelectorAll(".dl-count[data-dl-id]").forEach(el => {
    const id = el.getAttribute("data-dl-id");
    const count = downloadCounts.get(id) ?? 0;
    const numEl = el.querySelector(".dl-num");
    if (numEl) numEl.textContent = String(count);
  });
  syncSimilarApps();
  syncHomeMarquees(homeShowcasesVisible());
}

function dlCountBadge(a, cls = "") {
  const count = downloadCounts.get(a.id) ?? 0;
  return h("span", {
    class: "dl-count" + (cls ? " " + cls : ""),
    "data-dl-id": a.id,
    "data-id": a.id,
    "aria-label": count + " " + t("downloadsWord")
  },
    h("span", { class: "dl-arrow", "aria-hidden": "true" }, "⬇"),
    h("span", { class: "dl-num" }, String(count)),
    h("span", { class: "dl-word" }, t("downloadsWord")));
}

async function incrementPublicDownload(appId) {
  if (!appId) throw new Error("MISSING_PRODUCT_ID");
  try {
    await F.setDoc(F.doc(db, "downloads", appId), {
      count: F.increment(1)
    }, { merge: true });
    return true;
  } catch (e) {
    console.error("downloads increment", e);
    toast(authErr(e));
    return false;
  }
}

function triggerFileDownload(url) {
  const aEl = document.createElement("a");
  aEl.href = url;
  aEl.rel = "noopener";
  aEl.target = "_blank";
  aEl.style.display = "none";
  document.body.appendChild(aEl);
  aEl.click();
  aEl.remove();
}

function startTimedDownload(a, btn, compact) {
  const url = safeUrl(a.downloadUrl);
  if (!url || btn.disabled || downloadingIds.has(a.id)) return;
  const sizeMB = parseSizeMB(a.size);
  const totalSec = downloadDelaySec(sizeMB);

  downloadingIds.add(a.id);
  btn.disabled = true;
  btn.classList.add("is-loading");
  btn.setAttribute("aria-busy", "true");

  const bar = btn.querySelector(".dl-bar");
  const label = btn.querySelector(".dl-label");
  let remaining = totalSec;

  const paintLabel = sec => {
    label.replaceChildren(
      icon("download", compact ? "sm" : ""),
      t("preparing") + " " + sec + t("secUnit"));
  };
  if (bar) {
    bar.style.transition = "none";
    bar.style.width = "0%";
    void bar.offsetWidth;
    bar.style.transition = "width " + totalSec + "s linear";
    bar.style.width = "100%";
  }
  paintLabel(remaining);

  const timer = setInterval(async () => {
    remaining -= 1;
    if (remaining > 0) {
      paintLabel(remaining);
      return;
    }
    clearInterval(timer);
    triggerFileDownload(url);
    const counted = await incrementPublicDownload(a.id);
    await recordDownload(a, true);
    if (counted) {
      label.replaceChildren(icon("check_circle", compact ? "sm" : ""), t("dlStarted"));
      toast(t("dlStarted"));
    } else {
      label.replaceChildren(icon("error", compact ? "sm" : ""), t("dlCountError"));
    }
    setTimeout(() => {
      downloadingIds.delete(a.id);
      if (bar) {
        bar.style.transition = "none";
        bar.style.width = "0%";
      }
      btn.disabled = false;
      btn.classList.remove("is-loading");
      btn.removeAttribute("aria-busy");
      label.replaceChildren(icon("download", compact ? "sm" : ""), t("download"));
    }, 1500);
  }, 1000);
}

const dlButton = (a, compact = false) => {
  const url = safeUrl(a.downloadUrl);
  const sizeMB = parseSizeMB(a.size);
  const btnCls = compact ? "btn primary card-dl-btn dl-btn" : "btn primary big dl-btn";
  const btn = a.status === "available" && url
    ? h("button", {
      type: "button",
      class: btnCls,
      "data-id": a.id,
      "data-size": String(sizeMB),
      "data-url": url,
      onclick: e => {
        e.preventDefault();
        e.stopPropagation();
        startTimedDownload(a, btn, compact);
      }
    },
      h("span", { class: "dl-bar", "aria-hidden": "true" }),
      h("span", { class: "dl-label" }, icon("download", compact ? "sm" : ""), t("download")))
    : h("button", {
      type: "button",
      class: compact ? "btn card-dl-btn dl-btn" : "btn big dl-btn",
      "data-id": a.id,
      "data-size": String(sizeMB),
      "data-url": "",
      disabled: true
    }, icon("construction", compact ? "sm" : ""), t(compact ? "dev" : "soon"));

  return h("div", { class: "dl-wrap" + (compact ? " card-dl-wrap" : "") },
    btn,
    dlCountBadge(a));
};

// كارت برنامج مع عداد التحميلات المباشر وزر التحميل بالعد التنازلي
function card(a) {
  const cat = displayCat(a);
  const sizeMB = parseSizeMB(a.size);
  const url = safeUrl(a.downloadUrl);
  return h("article", {
    class: "card",
    "data-id": a.id,
    "data-size": String(sizeMB),
    "data-url": url
  },
    h("a", { class: "card-link", href: href(a), draggable: "false" },
      h("div", { class: "top" },
        appIcon(a, "sm-icon"),
        h("div", { class: "card-head" },
          h("h3", {}, loc(a, "name")),
          h("div", { class: "card-chips" },
            chip(a),
            cat && h("span", { class: "card-cat" }, cat)))),
      h("p", { class: "card-desc" }, loc(a, "short")),
      a.publisherName && h("div", { class: "card-pub" }, icon("person", "sm"), h("span", {}, a.publisherName)),
      h("div", { class: "card-foot" },
        ratingBadge(a),
        a.size && h("span", { class: "card-size" }, h("bdi", {}, a.size)))),
    favButton(a, "card-fav"),
    h("div", { class: "card-dl-row" }, dlButton(a, true)));
}

function featuredAppsView() {
  if (q.trim() || filter !== "all" || catFilter !== "all" || tagFilter) return null;
  const featured = featuredApps();
  if (!featured.length) return null;
  return h("section", { class: "featured-section" },
    h("h2", {}, icon("star", "fill star-on"), t("featuredApps")),
    h("div", { class: "featured-grid", role: "region", "aria-label": t("featuredApps") }, featured.map(card)));
}

function skeletonBlock(cls = "", width = "") {
  return h("span", { class: "skeleton " + cls, style: width ? "width:" + width : "", "aria-hidden": "true" });
}

function skeletonCard() {
  return h("article", { class: "card skeleton-card", "aria-hidden": "true" },
    h("div", { class: "top" },
      skeletonBlock("skeleton-icon sm-icon"),
      h("div", { class: "card-head" }, skeletonBlock("skeleton-line skeleton-title"), skeletonBlock("skeleton-line skeleton-chip"))),
    h("div", { class: "skeleton-line skeleton-description" },
      skeletonBlock(), skeletonBlock("skeleton-line-short")),
    h("div", { class: "card-foot" }, skeletonBlock("skeleton-rating"), skeletonBlock("skeleton-size")),
    skeletonBlock("skeleton-fav"),
    h("div", { class: "card-dl-row" }, skeletonBlock("skeleton-button")));
}

function featuredSkeleton() {
  return h("section", { class: "featured-section skeleton-featured", "aria-hidden": "true" },
    skeletonBlock("skeleton-heading"),
    h("div", { class: "featured-grid" }, Array.from({ length: 4 }, skeletonCard)));
}

function heroSkeleton() {
  return h("section", { class: "hero hero-slider hero-skeleton", "aria-hidden": "true" },
    h("div", { class: "hero-skeleton-content" },
      skeletonBlock("skeleton-line skeleton-tag"),
      h("div", { class: "row" }, skeletonBlock("skeleton-icon skeleton-icon-lg"), skeletonBlock("skeleton-line skeleton-hero-title")),
      h("div", { class: "skeleton-lines" }, skeletonBlock(), skeletonBlock("skeleton-line-short")),
      h("div", { class: "row" }, skeletonBlock("skeleton-button skeleton-button-lg"), skeletonBlock("skeleton-button skeleton-button-lg"))),
    h("div", { class: "hero-slider-dots", "aria-hidden": "true" }, Array.from({ length: 5 }, () => skeletonBlock("hero-slider-dot-skeleton"))),
    h("div", { class: "hero-slider-progress", "aria-hidden": "true" }));
}

function resultsSkeleton() {
  return h("section", { class: "skeleton-results", "aria-hidden": "true" },
    skeletonBlock("skeleton-heading"),
    h("div", { class: "strip app-grid" }, Array.from({ length: 12 }, skeletonCard)));
}

function detailSkeleton() {
  return h("article", { class: "detail detail-skeleton", "aria-hidden": "true" },
    skeletonBlock("skeleton-button skeleton-back"),
    h("div", { class: "head" },
      skeletonBlock("skeleton-icon skeleton-icon-lg"),
      h("div", { class: "skeleton-detail-heading" },
        skeletonBlock("skeleton-line skeleton-detail-title"),
        skeletonBlock("skeleton-line skeleton-meta"))),
    skeletonBlock("skeleton-button skeleton-download"),
    h("div", { class: "skeleton-gallery" }, Array.from({ length: 3 }, () => skeletonBlock("skeleton-gallery-image"))),
    h("section", { class: "skeleton-copy" },
      skeletonBlock("skeleton-heading"),
      skeletonBlock("skeleton-line"), skeletonBlock("skeleton-line"), skeletonBlock("skeleton-line skeleton-line-short")));
}

function loadErrorView() {
  return h("div", { class: "load-error", role: "alert" },
    h("p", {}, t("retryLoadError")),
    h("button", { type: "button", class: "btn", onclick: retryApps }, t("retry")));
}

function featuredApps() {
  return [...(apps || [])].filter(a => a.featured === true)
    .sort((a, b) => (Number(a.featuredOrder) || 0) - (Number(b.featuredOrder) || 0) || byOrder(a, b));
}

function homeShowcasesVisible() {
  return !q.trim() && filter === "all" && catFilter === "all" && !tagFilter;
}

function mostDownloadedApps() {
  const ranked = [...(apps || [])].sort((a, b) =>
    (downloadCounts.get(b.id) || 0) - (downloadCounts.get(a.id) || 0) || byOrder(a, b))
    .slice(0, 16);
  return ranked.some(a => (downloadCounts.get(a.id) || 0) > 0) ? ranked : [];
}

function latestApps() {
  return [...(apps || [])]
    .filter(a => Number.isFinite(dateTimestamp(a.releaseDate)))
    .sort((a, b) => dateTimestamp(b.releaseDate) - dateTimestamp(a.releaseDate) || byOrder(a, b))
    .slice(0, 16);
}

function homeMarqueeSection(id, title) {
  return h("section", { class: "home-marquee-section", hidden: true },
    h("h2", {}, t(title)),
    h("div", { id, class: "app-marquee-grid", role: "region", "aria-label": t(title) }));
}

function renderAppMarqueeRows(container, items, title) {
  const midpoint = Math.ceil(items.length / 2);
  const rows = [items.slice(0, midpoint), items.slice(midpoint)];
  container.replaceChildren(...rows.map((row, index) => h("div", {
    class: "app-marquee-row",
    role: "group",
    "aria-label": title + " " + (index + 1),
    tabindex: "0"
  }, ...row.map(appMarqueeCard), ...row.map(appMarqueeCard))));
  return rows.map(row => row.length);
}

function stopHomeMarquees() {
  homeMarqueeCleanups.forEach(cleanup => cleanup());
  homeMarqueeCleanups.clear();
}

function syncHomeMarquees(visible) {
  const sections = [
    ["mostDownloadedApps", "mostDownloaded", mostDownloadedApps()],
    ["latestApps", "latestApps", latestApps()]
  ];
  for (const [id, title, items] of sections) {
    const box = $(id);
    if (!box) continue;
    const section = box.closest(".home-marquee-section");
    const show = visible && items.length > 0;
    section.hidden = !show;
    if (!show) {
      homeMarqueeCleanups.get(id)?.();
      homeMarqueeCleanups.delete(id);
      continue;
    }

    const signature = JSON.stringify(items.map(a =>
      [a.id, loc(a, "name"), displayCat(a), a.icon, a.ratingAvg, a.ratingCount]));
    if (box.dataset.marqueeSignature !== signature) {
      homeMarqueeCleanups.get(id)?.();
      homeMarqueeCleanups.delete(id);
      box.dataset.marqueeSignature = signature;
      box.dataset.rowItemCounts = JSON.stringify(renderAppMarqueeRows(box, items, t(title)));
    }
    if (!homeMarqueeCleanups.has(id)) {
      const rowItemCounts = JSON.parse(box.dataset.rowItemCounts);
      homeMarqueeCleanups.set(id, setupAppMarquee(box, rowItemCounts));
    }
  }
}

function similarAppsFor(a) {
  const category = appCategory(a);
  if (!category) return [];
  return [...(apps || [])].filter(other => other.id !== a.id && appCategory(other) === category)
    .sort((left, right) => Number(right.featured === true) - Number(left.featured === true)
      || (downloadCounts.get(right.id) || 0) - (downloadCounts.get(left.id) || 0)
      || (Number(left.featuredOrder) || 0) - (Number(right.featuredOrder) || 0)
      || byOrder(left, right))
    .slice(0, 16);
}

function stopSimilarMarquee() {
  similarMarqueeCleanup?.();
  similarMarqueeCleanup = null;
}

function appMarqueeCard(a) {
  const category = displayCat(a);
  return h("a", { class: "app-marquee-card", href: href(a), draggable: "false" },
    appIcon(a, "marquee-icon"),
    h("span", { class: "app-marquee-name" }, loc(a, "name")),
    category && h("span", { class: "app-marquee-category" }, category),
    ratingBadge(a, "app-marquee-rating"));
}

function setupAppMarquee(container, rowItemCounts) {
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const tracks = [...container.querySelectorAll(".app-marquee-row")].map((strip, index) => {
    const cycleItemCount = rowItemCounts[index];
    const firstCard = strip.children[0];
    const nextCycleCard = strip.children[cycleItemCount];
    const cycleWidth = firstCard && nextCycleCard
      ? nextCycleCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left
      : 0;
    return {
      strip,
      cycleWidth,
      direction: index === 0 ? "right" : "left",
      canAnimate: cycleWidth > strip.clientWidth,
      scrollPosition: index === 0 ? cycleWidth : 0
    };
  });
  const canAnimate = tracks.some(track => track.canAnimate);
  let frame = 0, resumeTimer = 0, lastFrame = 0;
  let pointerDown = false, pointerId = null, activeTrack = null, startX = 0, startScroll = 0;
  let dragged = false, suppressClickUntil = 0;

  const pause = () => {
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
  };
  const animate = now => {
    if (motionPreference.matches || container.matches(":hover") || pointerDown || !canAnimate) return pause();
    const elapsed = lastFrame ? Math.min(now - lastFrame, 50) : 0;
    lastFrame = now;
    for (const track of tracks) {
      if (!track.canAnimate) continue;
      const distance = elapsed * 0.022;
      if (track.direction === "right") {
        const next = track.scrollPosition - distance;
        track.scrollPosition = next > 0 ? next : track.cycleWidth - ((-next) % track.cycleWidth);
      } else {
        const next = track.scrollPosition + distance;
        track.scrollPosition = next < track.cycleWidth ? next : next % track.cycleWidth;
      }
      track.strip.scrollLeft = track.scrollPosition;
    }
    frame = requestAnimationFrame(animate);
  };
  const resumeAfterDelay = () => {
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    if (motionPreference.matches || pointerDown || !canAnimate) return;
    resumeTimer = setTimeout(() => {
      resumeTimer = 0;
      if (motionPreference.matches || container.matches(":hover") || pointerDown) return;
      lastFrame = 0;
      if (!frame) frame = requestAnimationFrame(animate);
    }, 2000);
  };
  const onPointerEnter = event => {
    if (event.pointerType !== "mouse" || container.contains(event.relatedTarget)) return;
    pause();
  };
  const onPointerLeave = event => {
    if (event.pointerType !== "mouse" || container.contains(event.relatedTarget)) return;
    resumeAfterDelay();
  };
  const onPointerDown = (event, track) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointerDown = true;
    pointerId = event.pointerId;
    activeTrack = track;
    startX = event.clientX;
    startScroll = track.strip.scrollLeft;
    dragged = false;
    container.classList.add("app-marquee-dragging");
    pause();
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
  };
  const onPointerMove = event => {
    if (!pointerDown || event.pointerId !== pointerId) return;
    const distance = event.clientX - startX;
    if (Math.abs(distance) > 5) dragged = true;
    if (!dragged) return;
    event.preventDefault();
    activeTrack.scrollPosition = startScroll - distance;
    activeTrack.strip.scrollLeft = activeTrack.scrollPosition;
  };
  const onPointerEnd = event => {
    if (!pointerDown || event.pointerId !== pointerId) return;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerEnd);
    window.removeEventListener("pointercancel", onPointerEnd);
    pointerDown = false;
    pointerId = null;
    activeTrack = null;
    container.classList.remove("app-marquee-dragging");
    if (dragged) suppressClickUntil = performance.now() + 350;
    resumeAfterDelay();
  };
  const onClick = event => {
    if (event.detail === 0 || performance.now() >= suppressClickUntil) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const onMotionPreferenceChange = () => {
    if (motionPreference.matches) pause();
    else resumeAfterDelay();
  };

  container.addEventListener("pointerover", onPointerEnter);
  container.addEventListener("pointerout", onPointerLeave);
  container.addEventListener("click", onClick, true);
  const onTrackPointerDown = tracks.map(track => {
    const listener = event => onPointerDown(event, track);
    track.strip.addEventListener("pointerdown", listener);
    return [track.strip, listener];
  });
  motionPreference.addEventListener("change", onMotionPreferenceChange);

  if (canAnimate && !motionPreference.matches) {
    tracks.forEach(track => {
      if (track.canAnimate) track.strip.scrollLeft = track.scrollPosition;
    });
    frame = requestAnimationFrame(animate);
  }

  return () => {
    pause();
    container.removeEventListener("pointerover", onPointerEnter);
    container.removeEventListener("pointerout", onPointerLeave);
    container.removeEventListener("click", onClick, true);
    onTrackPointerDown.forEach(([strip, listener]) => strip.removeEventListener("pointerdown", listener));
    motionPreference.removeEventListener("change", onMotionPreferenceChange);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerEnd);
    window.removeEventListener("pointercancel", onPointerEnd);
  };
}

function syncSimilarApps() {
  const box = $("similarApps");
  if (!box || !activeAppId) { stopSimilarMarquee(); return; }
  const current = apps?.find(a => a.id === activeAppId);
  const similar = current ? similarAppsFor(current) : [];
  const signature = JSON.stringify(similar.map(a => [a.id, loc(a, "name"), displayCat(a), a.icon, a.ratingAvg, a.ratingCount]));
  if (box.dataset.similarSignature === signature) return;

  stopSimilarMarquee();
  box.dataset.similarSignature = signature;
  const rowItemCounts = renderAppMarqueeRows(box, similar, t("similarApps"));
  box.parentElement.hidden = similar.length === 0;
  if (similar.length) similarMarqueeCleanup = setupAppMarquee(box, rowItemCounts);
}

function setupCarousel(strip, prevBtn, nextBtn) {
  const isRtl = () => document.documentElement.dir === "rtl";
  const updateArrows = () => {
    const overflow = strip.scrollWidth > strip.clientWidth + 4;
    prevBtn.hidden = !overflow;
    nextBtn.hidden = !overflow;
    if (!overflow) return;
    const pos = Math.abs(strip.scrollLeft);
    const max = strip.scrollWidth - strip.clientWidth - 2;
    prevBtn.disabled = pos <= 2;
    nextBtn.disabled = pos >= max;
  };
  const step = dir => {
    const amount = Math.max(220, Math.round(strip.clientWidth * 0.75));
    const sign = isRtl() ? -dir : dir;
    strip.scrollBy({ left: sign * amount, behavior: "smooth" });
  };
  prevBtn.onclick = () => step(-1);
  nextBtn.onclick = () => step(1);
  strip.addEventListener("scroll", updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(strip);

  strip.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(".fav-btn")) return;
    let moved = false;
    const startX = e.clientX;
    const startScroll = strip.scrollLeft;
    strip.classList.add("grabbing");
    const onMove = ev => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) strip.scrollLeft = startScroll - dx;
    };
    const onStop = () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onStop);
      removeEventListener("pointercancel", onStop);
      strip.classList.remove("grabbing");
      if (moved) {
        const blockClick = ev => { ev.preventDefault(); ev.stopPropagation(); };
        strip.addEventListener("click", blockClick, { capture: true, once: true });
        setTimeout(() => strip.removeEventListener("click", blockClick, { capture: true }), 50);
      }
    };
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onStop);
    addEventListener("pointercancel", onStop);
  });
  requestAnimationFrame(updateArrows);
}

function matchesSearch(a, rawQ) {
  const needle = norm(rawQ.trim());
  if (!needle) return true;
  const hay = norm([a.nameAr, a.nameEn, a.shortAr, a.shortEn, a.descAr, a.descEn, a.publisherName, ...appTags(a)].filter(Boolean).join(" "));
  return hay.includes(needle);
}

function appTags(app) {
  const value = app.tagAr;
  const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[،,]/) : [];
  return values.map(tag => String(tag).trim()).filter(tag => APP_TAG_FILTERS.some(filter => filter.ar === tag));
}

function requestedCategory() {
  const category = new URLSearchParams(location.search).get("category");
  return CATEGORIES.some(entry => entry.id === category) ? category : "all";
}

function homePageTitle() {
  const category = CATEGORIES.find(entry => entry.id === catFilter);
  if (!category) return t("homeTitle");
  return lang === "en"
    ? `Free Android Apps Download - ${category.en} | Forge`
    : `تحميل تطبيقات أندرويد مجانية - ${category.ar} | Forge`;
}

function clearLegacyPageParam() {
  const url = new URL(location.href);
  if (!url.searchParams.has("page")) return;
  url.searchParams.delete("page");
  history.replaceState(history.state, "", url);
}

function writeCategoryToUrl(category) {
  const url = new URL(location.href);
  if (category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", category);
  history.pushState(history.state, "", url);
}

function resetVisibleBatches() {
  visibleBatches = 1;
}

function syncTagFilters() {
  const box = $("tagFilters");
  if (!box) return;
  const candidates = (apps || []).filter(app => catFilter === "all" || appCategory(app) === catFilter);
  const found = new Set(candidates.flatMap(appTags));
  const available = APP_TAG_FILTERS.filter(tag => found.has(tag.ar));
  if (tagFilter && !available.some(tag => tag.ar === tagFilter)) {
    tagFilter = "";
    resetVisibleBatches();
  }
  box.hidden = available.length === 0;
  box.replaceChildren(...[
    { ar: t("all"), en: t("all"), value: "" },
    ...available.map(tag => ({ ...tag, value: tag.ar }))
  ].map(tag => {
    const label = tag.value ? (lang === "en" ? tag.en : tag.ar) : t("all");
    return h("button", {
      type: "button",
      class: tagFilter === tag.value ? "active" : "",
      "aria-pressed": String(tagFilter === tag.value),
      onclick: () => {
        tagFilter = tag.value;
        resetVisibleBatches();
        results();
      }
    }, label);
  }));
}

function results() {
  const box = $("results"); if (!box) return;
  if (failed) return box.replaceChildren(loadErrorView());
  if (!apps) return box.replaceChildren(showAppsSkeleton ? resultsSkeleton() : null);
  clearLegacyPageParam();
  syncTagFilters();
  const found = apps.filter(a =>
    (filter === "all" || a.status === filter)
    && (catFilter === "all" || appCategory(a) === catFilter)
    && (!tagFilter || appTags(a).includes(tagFilter))
    && matchesSearch(a, q));
  const totalBatches = Math.max(1, Math.ceil(found.length / APPS_PER_BATCH));
  visibleBatches = Math.min(visibleBatches, totalBatches);
  let featuredSection = document.querySelector(".featured-section");
  const showFeatured = !q.trim() && filter === "all" && catFilter === "all" && !tagFilter;
  if (featuredSection) featuredSection.hidden = !showFeatured;
  else if (showFeatured) {
    featuredSection = featuredAppsView();
    if (featuredSection) box.before(featuredSection);
  }
  syncHomeMarquees(showFeatured);
  if (!found.length) return box.replaceChildren(h("p", { class: "empty" }, t("none")));

  const visibleApps = found.slice(0, visibleBatches * APPS_PER_BATCH);
  const appItems = [];
  visibleApps.forEach((app, index) => {
    appItems.push(card(app));
    if (index + 1 >= 12 && (index + 1 - 12) % 24 === 0) {
      appItems.push(adSlot("native", "ad-slot--grid"));
    }
  });
  const strip = h("div", { class: "strip app-grid", id: "appGrid", role: "region", "aria-label": t("apps") }, appItems);
  const prevBtn = h("button", { type: "button", class: "car-btn prev", "aria-label": t("prev") },
    icon(lang === "ar" ? "chevron_right" : "chevron_left"));
  const nextBtn = h("button", { type: "button", class: "car-btn next", "aria-label": t("next") },
    icon(lang === "ar" ? "chevron_left" : "chevron_right"));
  const loadMore = visibleApps.length < found.length && h("div", { class: "load-more-wrap" },
    h("button", {
      type: "button",
      class: "btn",
      onclick: () => {
        visibleBatches++;
        results();
      }
    }, t("loadMore")));
  box.replaceChildren(h("div", { class: "carousel-wrap" }, prevBtn, strip, nextBtn), ...(loadMore ? [loadMore] : []));
  setupCarousel(strip, prevBtn, nextBtn);
}

function hero() {
  stopHeroSlider();
  if (!apps || q) return null;
  const slides = HOME_SLIDER_NAMES.map(name => {
    const target = name.toLowerCase();
    return apps.find(a => a.hidden !== true && String(a.nameEn || "").trim().toLowerCase() === target);
  }).filter(Boolean);
  if (!slides.length) return null;

  const orderedSlides = lang === "ar" ? [...slides].reverse() : slides;
  const track = h("div", { class: "hero-slider-track", "aria-live": "off" },
    orderedSlides.map((a, index) => {
      const image = (a.images || []).map(safeUrl).find(Boolean);
      const category = displayCat(a);
      return h("article", {
        class: "hero-slide",
        dir: lang,
        "aria-hidden": String(index !== (lang === "ar" ? slides.length - 1 : 0)),
        "aria-roledescription": "slide",
        "aria-label": t("featured") + " " + (lang === "ar" ? slides.length - index : index + 1)
      },
        image && h("div", {
          class: "hero-slide-image",
          style: "background-image:url(\"" + image + "\")",
          "aria-hidden": "true"
        }),
        h("div", { class: "hero-slide-content" },
          h("div", { class: "tag" },
            icon("star", "sm fill active"),
            h("span", {}, t("featured")),
            category && h("span", { class: "hero-slide-category" }, category)),
          h("div", { class: "row hero-slide-heading" }, appIcon(a, "lg"), h("h1", {}, loc(a, "name"))),
          h("p", {}, loc(a, "short")),
          h("div", { class: "row hero-slide-actions" },
            dlButton(a),
            h("a", { class: "btn", href: href(a) }, icon("info"), t("details")))));
    }));
  track.style.width = orderedSlides.length * 100 + "%";
  for (const slide of track.children) slide.style.width = 100 / orderedSlides.length + "%";

  const slider = h("section", {
    class: "hero hero-slider",
    role: "region",
    "aria-roledescription": "carousel",
    "aria-label": t("featuredApps"),
    onpointerenter: e => { if (e.pointerType !== "touch") sliderPause(true, "hover"); },
    onpointerleave: e => { if (e.pointerType !== "touch") sliderPause(false, "hover"); },
    onpointerdown: e => {
      if (e.pointerType === "touch") sliderPointerStart = e.clientX;
      sliderPause(true, "touch");
    },
    onpointerup: e => {
      if (e.pointerType === "touch" && sliderPointerStart !== null) {
        const distance = e.clientX - sliderPointerStart;
        if (Math.abs(distance) > 48) {
          const next = lang === "ar" ? distance > 0 : distance < 0;
          goToHeroSlide(slider, currentHeroSlide + (next ? 1 : -1), false);
        }
      }
      sliderPointerStart = null;
      sliderPause(false, "touch");
    },
    onpointercancel: () => {
      sliderPointerStart = null;
      sliderPause(false, "touch");
    }
  },
    track,
    h("button", {
      type: "button",
      class: "hero-slider-arrow prev",
      "aria-label": t("prev"),
      hidden: slides.length < 2,
      onclick: () => goToHeroSlide(slider, currentHeroSlide - 1, false)
    }, icon(lang === "ar" ? "chevron_right" : "chevron_left")),
    h("button", {
      type: "button",
      class: "hero-slider-arrow next",
      "aria-label": t("next"),
      hidden: slides.length < 2,
      onclick: () => goToHeroSlide(slider, currentHeroSlide + 1, false)
    }, icon(lang === "ar" ? "chevron_left" : "chevron_right")),
    h("div", { class: "hero-slider-dots", dir: lang },
      slides.map((a, index) => h("button", {
        type: "button",
        class: "hero-slider-dot" + (index === 0 ? " active" : ""),
        "aria-label": t("featured") + " " + (index + 1),
        "aria-pressed": String(index === 0),
        onclick: () => goToHeroSlide(slider, index, false)
      }))),
    h("div", { class: "hero-slider-progress" + (lang === "ar" ? " rtl" : ""), "aria-hidden": "true" }));
  startHeroSlider(slider, track, slides.length);
  return slider;
}

let currentHeroSlide = 0, sliderPointerStart = null, heroSliderControls = null;
function startHeroSlider(slider, track, count) {
  const progress = slider.querySelector(".hero-slider-progress");
  const dots = [...slider.querySelectorAll(".hero-slider-dot")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer = null, deadline = 0, remaining = HOME_SLIDER_INTERVAL;
  let hovered = false, touching = false;
  currentHeroSlide = 0;

  const setTrack = () => {
    const physicalIndex = lang === "ar" ? count - 1 - currentHeroSlide : currentHeroSlide;
    track.style.transform = "translateX(-" + (physicalIndex * 100 / count) + "%)";
    [...track.children].forEach((slide, index) => {
      const activeIndex = lang === "ar" ? count - 1 - index : index;
      slide.setAttribute("aria-hidden", String(activeIndex !== currentHeroSlide));
    });
    dots.forEach((dot, index) => {
      const active = index === currentHeroSlide;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-pressed", String(active));
    });
  };
  const resetProgress = () => {
    progress.classList.remove("running", "paused");
    progress.style.setProperty("--progress-duration", remaining + "ms");
    if (!reducedMotion.matches) {
      void progress.offsetWidth;
      progress.classList.add("running");
      if (hovered || touching) progress.classList.add("paused");
    }
  };
  const schedule = duration => {
    clearTimeout(timer);
    timer = null;
    if (reducedMotion.matches || hovered || touching || count < 2) return;
    remaining = duration;
    deadline = Date.now() + duration;
    timer = setTimeout(() => {
      currentHeroSlide = (currentHeroSlide + 1) % count;
      setTrack();
      remaining = HOME_SLIDER_INTERVAL;
      resetProgress();
      schedule(remaining);
    }, duration);
  };
  const pause = () => {
    if (timer !== null) {
      remaining = Math.max(0, deadline - Date.now());
      clearTimeout(timer);
      timer = null;
    }
    progress.classList.add("paused");
  };
  const resume = () => {
    progress.classList.remove("paused");
    schedule(remaining);
  };
  const syncPause = () => {
    if (hovered || touching) pause();
    else resume();
  };
  const onMotionChange = () => {
    clearTimeout(timer);
    timer = null;
    remaining = HOME_SLIDER_INTERVAL;
    if (reducedMotion.matches) progress.classList.remove("running", "paused");
    else {
      resetProgress();
      syncPause();
    }
  };
  const onPointerState = (paused, source) => {
    if (source === "hover") hovered = paused;
    else touching = paused;
    syncPause();
  };
  sliderPause = onPointerState;
  setTrack();
  resetProgress();
  schedule(remaining);
  reducedMotion.addEventListener("change", onMotionChange);
  heroSliderControls = {
    goTo: (index, manual) => {
      currentHeroSlide = (index + count) % count;
      setTrack();
      if (manual) {
        remaining = HOME_SLIDER_INTERVAL;
        resetProgress();
        schedule(remaining);
      }
    },
    cleanup: () => {
      clearTimeout(timer);
      reducedMotion.removeEventListener("change", onMotionChange);
      sliderPause = () => {};
      heroSliderControls = null;
    }
  };
  heroSliderCleanup = heroSliderControls.cleanup;
}

function goToHeroSlide(slider, index, automatic) {
  if (!slider.isConnected || !heroSliderControls) return;
  heroSliderControls.goTo(index, !automatic);
}

let sliderPause = () => {};
function stopHeroSlider() {
  heroSliderCleanup?.();
  heroSliderCleanup = null;
}
function home() {
  stopHomeMarquees();
  const catTabs = h("div", { class: "tabs cat-tabs", id: "apps" },
    [{ id: "all", ar: t("all"), en: t("all") }, ...CATEGORIES].map(c =>
      h("button", {
        type: "button",
        class: c.id === catFilter ? "active" : "",
        "aria-pressed": String(c.id === catFilter),
        onclick: e => {
          catFilter = c.id;
          tagFilter = "";
          resetVisibleBatches();
          writeCategoryToUrl(catFilter);
          for (const b of catTabs.children) { b.classList.toggle("active", b === e.currentTarget); b.setAttribute("aria-pressed", String(b === e.currentTarget)); }
          results();
        }
      }, lang === "en" ? c.en : c.ar)));

  const statusTabs = h("div", { class: "tabs status-tabs" }, ["all", "available", "dev"].map(k =>
    h("button", {
      type: "button",
      class: k === filter ? "active" : "",
      "aria-pressed": String(k === filter),
      onclick: e => {
        filter = k;
        resetVisibleBatches();
        for (const b of statusTabs.children) { b.classList.toggle("active", b === e.currentTarget); b.setAttribute("aria-pressed", String(b === e.currentTarget)); }
        results();
      }
    }, t(k))));

  const publishCta = h("button", {
    type: "button",
    class: "btn primary sm-btn",
    onclick: () => currentUser ? (location.hash = "#/submit") : openAuthModal(t("needAuthSubmit"))
  }, icon("publish", "sm"), t("submitApp"));

  $("view").replaceChildren(
    h("div", { id: "hero" }, hero() || (!apps && showAppsSkeleton ? heroSkeleton() : null)),
    adSlot("banner", "ad-slot--home"),
    h("div", { class: "filters-bar" }, catTabs, h("div", { class: "tabs tag-tabs", id: "tagFilters", hidden: true }), h("div", { class: "filters-sub" }, statusTabs, publishCta)),
    apps ? featuredAppsView() : showAppsSkeleton ? featuredSkeleton() : null,
    homeMarqueeSection("mostDownloadedApps", "mostDownloaded"),
    homeMarqueeSection("latestApps", "latestApps"),
    h("div", { id: "results" }),
    h("section", { class: "why" }, h("h2", {}, t("why")), h("ul", {},
      [["bolt", "why1"], ["money_off", "why2"], ["shield", "why3"]].map(([i, k]) => h("li", {}, icon(i), t(k))))));
  results();
}

// ==================== My Library Page (#/library) ====================
function libraryView() {
  const view = $("view");
  const back = h("a", { class: "btn", href: homeHref() }, icon("arrow_back", "flip"), t("back"));
  if (!authReady) return view.replaceChildren(h("p", { class: "empty" }, t("loading")));
  if (!currentUser) {
    return view.replaceChildren(h("section", { class: "panel profile-panel empty-auth" },
      icon("bookmarks", "xl"),
      h("h1", {}, t("library")),
      h("p", { class: "msg" }, t("needAuthLibrary")),
      h("div", { class: "row", style: "justify-content:center" },
        h("button", { type: "button", class: "btn primary", onclick: () => openAuthModal(t("needAuthLibrary")) }, icon("login"), t("login")),
        back)));
  }

  const favIds = getFavorites();
  const favApps = (apps || []).filter(a => favIds.includes(a.id));
  const dlList = [...myDownloads.values()].sort((a, b) => {
    const ta = a.downloadedAt?.toMillis ? a.downloadedAt.toMillis() : 0;
    const tb = b.downloadedAt?.toMillis ? b.downloadedAt.toMillis() : 0;
    return tb - ta;
  });

  const tabs = h("div", { class: "tabs compact" },
    [["favorites", "favorites", favApps.length], ["downloads", "myDownloads", dlList.length], ["submissions", "mySubmissions", mySubmissions.length]].map(([id, k, cnt]) =>
      h("button", {
        type: "button",
        class: libTab === id ? "active" : "",
        onclick: () => { libTab = id; libraryView(); }
      }, t(k) + " (" + cnt + ")")));

  let body;
  if (libTab === "favorites") {
    body = !favApps.length
      ? h("p", { class: "empty" }, t("noFavorites"))
      : h("div", { class: "lib-grid" }, favApps.map(card));
  } else if (libTab === "downloads") {
    body = !dlList.length
      ? h("p", { class: "empty" }, t("noDownloads"))
      : h("div", { class: "lib-list" }, dlList.map(dl => {
        const a = apps?.find(x => x.id === dl.appId);
        if (!a) return null;
        const hasUpdate = a.status === "available" && a.version && compareVersions(a.version, dl.version) > 0;
        return h("div", { class: "lib-item" },
          appIcon(a, "sm-icon"),
          h("div", { class: "lib-info" },
            h("strong", {}, loc(a, "name")),
            h("div", { class: "meta" },
              h("span", {}, t("downloadedVer") + " ", h("bdi", {}, dl.version || "—")),
              h("span", {}, t("downloadedOn") + " " + timeAgo(dl.downloadedAt, lang)),
              hasUpdate && h("span", { class: "chip available" }, t("updateAvail") + ": " + a.version))),
          h("div", { class: "row" },
            hasUpdate && h("button", { type: "button", class: "btn primary sm-btn", onclick: async () => {
              await recordDownload(a, false);
              location.href = href(a);
            } }, icon("update", "sm"), t("updateBtn")),
            h("a", { class: "btn sm-btn", href: href(a) }, icon("info", "sm"), t("details"))));
      }).filter(Boolean));
  } else {
    body = !mySubmissions.length
      ? h("div", { class: "empty" },
        h("p", {}, t("noSubmissions")),
        h("a", { class: "btn primary sm-btn", href: "#/submit", style: "margin-top:12px" }, icon("publish", "sm"), t("submitApp")))
      : h("div", { class: "lib-list" }, mySubmissions.map(s => {
        const statusCls = s.status === "approved" ? "available" : s.status === "rejected" ? "rejected" : "dev";
        const statusTxt = s.status === "approved" ? t("subStatusApproved") : s.status === "rejected" ? t("subStatusRejected") : t("subStatusPending");
        return h("div", { class: "lib-item" },
          appIcon(s, "sm-icon"),
          h("div", { class: "lib-info" },
            h("div", { class: "row", style: "gap:8px" },
              h("strong", {}, loc(s, "name")),
              h("span", { class: "chip " + statusCls }, statusTxt)),
            h("div", { class: "meta" },
              categoryLabel(s.category, lang) && h("span", {}, categoryLabel(s.category, lang)),
              s.version && h("span", {}, h("bdi", {}, s.version)),
              h("span", {}, timeAgo(s.createdAt, lang))),
            s.status === "rejected" && s.rejectionReason && h("p", { class: "msg err small-note", style: "margin:4px 0 0" }, t("rejectReason") + " " + s.rejectionReason)),
          h("div", { class: "row" },
            s.status === "approved" && s.approvedAppId && h("a", { class: "btn primary sm-btn", href: "#/app/" + encodeURIComponent(s.approvedAppId) }, icon("info", "sm"), t("viewApp")),
            s.status === "pending" && h("button", { type: "button", class: "btn danger sm-btn", onclick: () => {
              askConfirm(t("cancelSubAsk"), async () => {
                try { await F.deleteDoc(F.doc(db, "submissions", s.id)); toast(t("subDeleted")); }
                catch (e) { toast(authErr(e)); }
              });
            } }, icon("delete", "sm"), t("cancelSub"))));
      }));
  }

  view.replaceChildren(h("section", { class: "panel lib-panel" },
    h("div", { class: "profile-head" },
      h("h1", {}, icon("bookmarks"), t("library")),
      h("div", { class: "row" },
        h("a", { class: "btn primary sm-btn", href: "#/submit" }, icon("publish", "sm"), t("submitApp")),
        back)),
    tabs,
    body));
}

// ==================== Submit App Page (#/submit) ====================
function submitView() {
  const view = $("view");
  const back = h("a", { class: "btn", href: homeHref() }, icon("arrow_back", "flip"), t("back"));
  if (!authReady) return view.replaceChildren(h("p", { class: "empty" }, t("loading")));
  if (!currentUser) {
    return view.replaceChildren(h("section", { class: "panel profile-panel empty-auth" },
      icon("publish", "xl"),
      h("h1", {}, t("submitTitle")),
      h("p", { class: "msg" }, t("needAuthSubmit")),
      h("div", { class: "row", style: "justify-content:center" },
        h("button", { type: "button", class: "btn primary", onclick: () => openAuthModal(t("needAuthSubmit")) }, icon("login"), t("login")),
        back)));
  }

  let iconUrl = "", images = [], busy = 0;
  const f = {};
  const field = (label, input) => h("label", { class: "field" }, h("span", {}, label), input);
  const inp = (props = {}) => h("input", { class: "in", ...props });
  const input = (k, label, props = {}, area = false) => {
    f[k] = h(area ? "textarea" : "input", { class: "in", ...props });
    return field(label, f[k]);
  };
  f.category = h("select", { class: "in" }, CATEGORIES.map(c => h("option", { value: c.id }, lang === "en" ? c.en : c.ar)));
  f.version = inp({ type: "text", dir: "ltr", value: "v1.0.0", placeholder: "v1.0.0", maxlength: "30" });
  const msg = h("p", { class: "msg", role: "alert" });
  const iconBox = h("div", { class: "thumbs" });
  const thumbs = h("div", { class: "thumbs" });
  const submitBtn = h("button", { type: "submit", class: "btn primary" }, icon("publish"), t("sendSub"));
  const say = (m, err = false) => { msg.textContent = m; msg.className = "msg" + (err ? " err" : ""); };
  const small = (ic, label, fn) => h("button", { type: "button", class: "ib", "aria-label": label, onclick: fn }, icon(ic));

  const draw = () => {
    iconBox.replaceChildren(...(iconUrl ? [h("div", { class: "thumb" }, h("img", { src: iconUrl, alt: "" }),
      h("div", { class: "row" }, small("delete", t("delete"), () => { iconUrl = ""; draw(); })))] : []));
    thumbs.replaceChildren(...images.map((u, i) => h("div", { class: "thumb" }, h("img", { src: u, alt: "" }),
      h("div", { class: "row" }, small("delete", t("delete"), () => { images.splice(i, 1); draw(); })))));
  };

  const picker = (max, multiple, done, previewBox) => h("input", {
    type: "file", class: "in", accept: "image/*", multiple,
    onchange: async e => {
      const files = [...e.target.files]; e.target.value = "";
      const key = getImgbbKey();
      if (!key) return say(t("noImgbb"), true);
      for (const file of files) {
        busy++; submitBtn.disabled = true; let temp;
        try {
          const data = await shrink(file, max);
          temp = h("div", { class: "thumb" }, h("img", { src: data, alt: "" }), h("small", {}, t("uploading")));
          previewBox.append(temp);
          say(t("uploading"));
          const url = await uploadToImgbb(data, key);
          done(url);
          say(t("photoUploaded"));
          draw();
        } catch (err) {
          temp?.remove();
          say(err.name === "EncodingError" ? t("notImage") : t("imgbbFail") + err.message, true);
        } finally { busy--; submitBtn.disabled = busy > 0; }
      }
    }
  });

  const paste = (label, add) => {
    const i = inp({ type: "url", dir: "ltr", placeholder: "https://..." });
    return field(label, h("div", { class: "row" }, i, h("button", { type: "button", class: "btn sm-btn", onclick: () => {
      if (!safeUrl(i.value.trim())) return say(t("urlHttps"), true);
      add(i.value.trim()); i.value = ""; say(""); draw();
    } }, icon("link", "sm"), t("useLink"))));
  };

  const form = h("form", { novalidate: true, onsubmit: async e => {
    e.preventDefault();
    if (busy > 0) return say(t("imgWait"), true);
    const v = k => (f[k]?.value || "").trim();
    const nameAr = v("nameAr"), shortAr = v("shortAr"), downloadUrl = v("downloadUrl");
    if (!nameAr || !shortAr || !safeUrl(downloadUrl)) return say(t("subReqErr"), true);
    if (iconUrl && !safeUrl(iconUrl)) return say(t("urlHttps"), true);
    const catId = f.category.value;
    submitBtn.disabled = true;
    try {
      await F.addDoc(F.collection(db, "submissions"), {
        uid: currentUser.uid,
        publisherName: getMyName().slice(0, 40),
        status: "pending",
        nameAr: nameAr.slice(0, 80),
        nameEn: (v("nameEn") || nameAr).slice(0, 80),
        shortAr: shortAr.slice(0, 200),
        shortEn: (v("shortEn") || shortAr).slice(0, 200),
        descAr: v("descAr").slice(0, 2000),
        descEn: v("descEn").slice(0, 2000),
        category: catId,
        version: (v("version") || "v1.0.0").slice(0, 30),
        size: v("size").slice(0, 30),
        downloadUrl,
        icon: iconUrl,
        images: images.slice(0, 8),
        createdAt: F.serverTimestamp()
      });
      toast(t("subSent"));
      libTab = "submissions";
      location.hash = "#/library";
    } catch (err) {
      console.error("submit failed", err);
      say(authErr(err), true);
    } finally { submitBtn.disabled = false; }
  } },
    h("div", { class: "two" },
      input("nameAr", t("subNameAr"), { maxlength: "80", required: true }),
      input("nameEn", t("subNameEn"), { dir: "ltr", maxlength: "80" }),
      input("shortAr", t("subShortAr"), { maxlength: "200", required: true }),
      input("shortEn", t("subShortEn"), { dir: "ltr", maxlength: "200" }),
      input("descAr", t("subDescAr"), { maxlength: "2000" }, true),
      input("descEn", t("subDescEn"), { dir: "ltr", maxlength: "2000" }, true),
      field(t("subCategory"), f.category),
      field(t("subVersion"), f.version),
      input("size", t("subSize"), { dir: "ltr", placeholder: "15 MB", maxlength: "30" }),
      input("downloadUrl", t("subUrl"), { dir: "ltr", type: "url", placeholder: "https://github.com/...", required: true })),
    !getImgbbKey() && h("p", { class: "msg small-note" }, t("noImgbb")),
    field(t("subIcon"), picker(256, false, u => iconUrl = u, iconBox)),
    paste(t("subIconLink"), u => iconUrl = u),
    iconBox,
    field(t("subShots"), picker(1280, true, u => { if (images.length < 8) images.push(u); }, thumbs)),
    paste(t("subShotLink"), u => { if (images.length < 8) images.push(u); }),
    thumbs,
    msg,
    h("div", { class: "row", style: "margin-top:12px" }, submitBtn, back));

  view.replaceChildren(h("section", { class: "panel lib-panel" },
    h("div", { class: "profile-head" },
      h("h1", {}, icon("publish"), t("submitTitle")),
      back),
    h("p", { class: "msg" }, t("submitNote")),
    form));
}

// ==================== Profile Page ====================
function profileView() {
  const view = $("view");
  const back = h("a", { class: "btn", href: homeHref() }, icon("arrow_back", "flip"), t("back"));
  if (!authReady) return view.replaceChildren(h("p", { class: "empty" }, t("loading")));
  if (!currentUser) {
    return view.replaceChildren(h("section", { class: "panel profile-panel empty-auth" },
      icon("account_circle", "xl"),
      h("h1", {}, t("profileTitle")),
      h("p", { class: "msg" }, t("needAuthProfile")),
      h("div", { class: "row", style: "justify-content:center" },
        h("button", { type: "button", class: "btn primary", onclick: () => openAuthModal(t("needAuthProfile")) }, icon("login"), t("login")),
        back)));
  }

  let draftPhoto = getMyPhoto();
  let uploading = false;
  const googlePhoto = safeUrl(currentUser.providerData?.find(p => p.providerId === "google.com")?.photoURL || "");
  const nameIn = h("input", { class: "in", type: "text", maxlength: "40", value: getMyName(), required: true });
  const linkIn = h("input", { class: "in", type: "url", dir: "ltr", placeholder: "https://..." });
  const msg = h("p", { class: "msg", role: "alert" });
  const avatarSlot = h("div", { class: "profile-avatar-slot" });
  const saveBtn = h("button", { type: "submit", class: "btn primary" }, icon("check_circle"), t("save"));
  const resetGoogleBtn = h("button", { type: "button", class: "btn", onclick: () => { draftPhoto = googlePhoto; drawAvatar(); } }, icon("account_circle", "sm"), t("resetGoogle"));
  const removeBtn = h("button", { type: "button", class: "btn danger", onclick: () => { draftPhoto = ""; drawAvatar(); } }, icon("delete", "sm"), t("removePhoto"));

  const say = (m, cls = "") => { msg.textContent = m; msg.className = "msg " + cls; };
  const drawAvatar = () => {
    avatarSlot.replaceChildren(avatar(draftPhoto, nameIn.value.trim() || getMyName(), "lg"));
    resetGoogleBtn.hidden = !googlePhoto || draftPhoto === googlePhoto;
    removeBtn.hidden = !draftPhoto;
  };
  nameIn.addEventListener("input", drawAvatar);

  const fileIn = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async e => {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    const key = getImgbbKey();
    if (!key) return say(t("noImgbb"), "err");
    uploading = true; saveBtn.disabled = true; say(t("uploading"));
    try {
      const dataUrl = await shrink(file, 256);
      const url = await uploadToImgbb(dataUrl, key);
      draftPhoto = url;
      drawAvatar();
      say(t("photoUploaded"), "ok");
    } catch (err) {
      if (err.message === "NO_IMGBB_KEY") say(t("noImgbb"), "err");
      else if (err.name === "EncodingError") say(t("notImage"), "err");
      else say(t("imgbbFail") + err.message, "err");
    } finally { uploading = false; saveBtn.disabled = false; }
  } });

  const uploadBtn = h("button", { type: "button", class: "btn", onclick: () => fileIn.click() }, icon("upload", "sm"), t("changePhoto"));

  const form = h("form", { novalidate: true, onsubmit: async e => {
    e.preventDefault();
    if (uploading) return;
    const nm = nameIn.value.trim();
    if (!nm || nm.length > 40) return say(t("nameReq"), "err");
    if (draftPhoto && !safeUrl(draftPhoto)) return say(t("urlHttps"), "err");
    saveBtn.disabled = true;
    say(t("saving"));
    try {
      const ref = F.doc(db, "users", currentUser.uid);
      const snap = await F.getDoc(ref);
      const payload = { displayName: nm, photoURL: draftPhoto, updatedAt: F.serverTimestamp() };
      if (!snap.exists()) { payload.createdAt = F.serverTimestamp(); payload.favorites = []; }
      await F.setDoc(ref, payload, { merge: true });
      await A.updateProfile(currentUser, { displayName: nm, photoURL: draftPhoto || "" }).catch(() => {});
      myProfile = { ...(myProfile || {}), displayName: nm, photoURL: draftPhoto };
      userProfiles.set(currentUser.uid, myProfile);
      renderAuthArea();
      say(t("saved"), "ok");
      toast(t("saved"));
    } catch (err) {
      console.error(err);
      say(authErr(err), "err");
    } finally { saveBtn.disabled = false; }
  } },
    h("div", { class: "profile-top" },
      avatarSlot,
      h("div", { class: "profile-actions" },
        h("div", { class: "row" }, uploadBtn, fileIn, resetGoogleBtn, removeBtn),
        !getImgbbKey() && h("p", { class: "msg small-note" }, t("noImgbb")))),
    h("label", { class: "field" }, h("span", {}, t("photoUrlLbl")),
      h("div", { class: "row" }, linkIn, h("button", { type: "button", class: "btn", onclick: () => {
        const u = linkIn.value.trim();
        if (!safeUrl(u)) return say(t("urlHttps"), "err");
        draftPhoto = u; linkIn.value = ""; say(""); drawAvatar();
      } }, icon("link", "sm"), t("useLink")))),
    h("label", { class: "field" }, h("span", {}, t("nameLbl")), nameIn),
    h("p", { class: "msg small-note" }, t("accountNote")),
    msg,
    h("div", { class: "row" }, saveBtn, back));

  view.replaceChildren(h("section", { class: "panel profile-panel" },
    h("div", { class: "profile-head" },
      h("h1", {}, icon("person"), t("profileTitle")),
      h("span", { class: "chip available" }, t("joined"))),
    currentUser.email && h("p", { class: "msg", dir: "ltr", style: "margin-top:0" }, currentUser.email),
    form));
  drawAvatar();
}

// ==================== Ratings & Comments ====================
function clearDetailSubs() {
  stopSimilarMarquee();
  detailUnsubs.forEach(f => f());
  detailUnsubs = [];
  activeAppId = null;
  activeComments = [];
  activeMyRating = 0;
  replyOpenFor = null;
}

async function submitRating(appId, val) {
  if (!currentUser) return openAuthModal(t("rateLogin"));
  const wasRated = activeMyRating > 0;
  const appRef = F.doc(db, "apps", appId);
  const rateRef = F.doc(db, "apps", appId, "ratings", currentUser.uid);
  try {
    await F.runTransaction(db, async tx => {
      const appSnap = await tx.get(appRef);
      if (!appSnap.exists()) throw new Error("APP_MISSING");
      const rateSnap = await tx.get(rateRef);
      const data = appSnap.data();
      let count = Number(data.ratingCount) || 0;
      let sum = Number(data.ratingSum) || 0;
      if (rateSnap.exists()) {
        const oldVal = Number(rateSnap.data().value) || 0;
        sum = sum - oldVal + val;
      } else {
        count += 1;
        sum += val;
      }
      const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : 0;
      tx.set(rateRef, { uid: currentUser.uid, value: val, updatedAt: F.serverTimestamp() });
      tx.update(appRef, { ratingCount: count, ratingSum: sum, ratingAvg: avg });
    });
    activeMyRating = val;
    toast(t(wasRated ? "rateUpdated" : "rateSaved"));
    refreshRatingBox();
  } catch (e) {
    console.error("rating failed", e);
    toast(authErr(e));
  }
}

function buildRatingContent(a) {
  const { text, count } = ratingStats(a);
  let hover = 0;
  const starBtns = [1, 2, 3, 4, 5].map(n => {
    const b = h("button", {
      type: "button",
      class: "star-btn",
      "aria-label": n + " " + t("starOf"),
      onpointerenter: () => { hover = n; paint(); },
      onpointerleave: () => { hover = 0; paint(); },
      onclick: () => submitRating(a.id, n)
    }, icon("star", "star-lg"));
    return b;
  });
  const paint = () => {
    const active = hover || activeMyRating;
    starBtns.forEach((b, i) => {
      const ic = b.firstChild;
      const on = i + 1 <= active;
      ic.classList.toggle("fill", on);
      ic.classList.toggle("star-on", on);
      b.setAttribute("aria-pressed", String(i + 1 === activeMyRating));
    });
  };
  paint();

  const summary = h("div", { class: "rate-summary" },
    h("span", { class: "rate-big", dir: "ltr" }, count > 0 ? text : "—"),
    h("div", {},
      h("div", { class: "rate-static-stars", dir: "ltr", "aria-hidden": "true" },
        [1, 2, 3, 4, 5].map(n => icon("star", "sm" + (n <= Math.round(Number(text)) && count > 0 ? " fill star-on" : "")))),
      h("div", { class: "rate-sub" }, count > 0 ? "(" + count + " " + t("ratingsWord") + ")" : t("noRatings"))));

  const hint = currentUser
    ? (activeMyRating > 0 ? t("yourRating") + " " + activeMyRating + " / 5" : t("ratePrompt"))
    : t("rateLogin");

  return [
    summary,
    h("div", { class: "rate-pick" },
      h("div", { class: "stars-row", dir: "ltr", role: "group", "aria-label": t("ratePrompt") }, starBtns),
      h("span", { class: "rate-hint" }, hint))
  ];
}

function refreshRatingBox() {
  if (!activeAppId) return;
  const a = apps?.find(x => x.id === activeAppId);
  if (!a) return;
  const box = $("ratingBox");
  if (box) box.replaceChildren(...buildRatingContent(a));
  const headBadge = $("detailRatingBadge");
  if (headBadge) headBadge.replaceWith(Object.assign(ratingBadge(a), { id: "detailRatingBadge" }));
}

async function postComment(appId, text, parentId = null) {
  if (!currentUser) { openAuthModal(t(parentId ? "loginToReply" : "loginToComment")); return false; }
  const clean = text.trim();
  if (!clean) { toast(t("cmtEmpty")); return false; }
  if (clean.length > MAX_COMMENT) { toast(t("cmtTooLong")); return false; }
  try {
    await F.addDoc(F.collection(db, "apps", appId, "comments"), {
      uid: currentUser.uid,
      text: clean,
      parentId: parentId || null,
      authorName: getMyName().slice(0, 60),
      authorPhoto: getMyPhoto(),
      createdAt: F.serverTimestamp()
    });
    toast(t(parentId ? "replyAdded" : "cmtAdded"));
    return true;
  } catch (e) {
    console.error("comment failed", e);
    toast(authErr(e));
    return false;
  }
}

async function deleteComment(appId, c, replies = []) {
  const admin = isOwner(currentUser);
  const msg = admin && !c.parentId && replies.length > 0 ? t("deleteWithRepliesAsk") : t("deleteCmtAsk");
  askConfirm(msg, async () => {
    try {
      if (admin && !c.parentId && replies.length > 0) {
        const batch = F.writeBatch(db);
        batch.delete(F.doc(db, "apps", appId, "comments", c.id));
        for (const r of replies) batch.delete(F.doc(db, "apps", appId, "comments", r.id));
        await batch.commit();
      } else {
        await F.deleteDoc(F.doc(db, "apps", appId, "comments", c.id));
      }
      toast(t("cmtDeleted"));
    } catch (e) {
      console.error("delete failed", e);
      toast(authErr(e));
    }
  });
}

function makeCommentNode(appId, c, isReply, childReplies = []) {
  const info = authorInfo(c);
  const canDel = currentUser && (currentUser.uid === c.uid || isOwner(currentUser));
  const acts = h("div", { class: "cmt-acts" },
    !isReply && h("button", { type: "button", class: "cmt-act", onclick: () => {
      if (!currentUser) return openAuthModal(t("loginToReply"));
      replyOpenFor = replyOpenFor === c.id ? null : c.id;
      refreshCommentsList();
    } }, icon("reply", "sm"), t("reply")),
    canDel && h("button", { type: "button", class: "cmt-act danger", onclick: () => deleteComment(appId, c, childReplies) }, icon("delete", "sm"), t("delete")));

  const node = h("div", { class: "cmt" + (isReply ? " reply" : "") },
    avatar(info.photo, info.name, isReply ? "xs" : "sm"),
    h("div", { class: "cmt-body" },
      h("div", { class: "cmt-head" },
        h("strong", { class: "cmt-author" }, info.name),
        h("span", { class: "cmt-time" }, timeAgo(c.createdAt, lang))),
      h("p", { class: "cmt-text" }, c.text),
      acts));

  if (!isReply && replyOpenFor === c.id && currentUser) {
    const ta = h("textarea", { class: "in cmt-ta", rows: "2", maxlength: String(MAX_COMMENT), placeholder: t("writeReply") });
    const cnt = h("span", { class: "char-cnt", dir: "ltr" }, "0 / " + MAX_COMMENT);
    ta.addEventListener("input", () => cnt.textContent = ta.value.length + " / " + MAX_COMMENT);
    const sendBtn = h("button", { type: "submit", class: "btn primary sm-btn" }, icon("send", "sm flip"), t("send"));
    const cancelBtn = h("button", { type: "button", class: "btn sm-btn", onclick: () => { replyOpenFor = null; refreshCommentsList(); } }, t("cancel"));
    const rForm = h("form", { class: "reply-form", onsubmit: async e => {
      e.preventDefault();
      sendBtn.disabled = true;
      const ok = await postComment(appId, ta.value, c.id);
      sendBtn.disabled = false;
      if (ok) { replyOpenFor = null; refreshCommentsList(); }
    } },
      ta,
      h("div", { class: "cmt-form-foot" }, cnt, h("div", { class: "row" }, cancelBtn, sendBtn)));
    node.querySelector(".cmt-body").append(rForm);
    requestAnimationFrame(() => ta.focus());
  }
  return node;
}

function refreshCommentsList() {
  const listEl = $("commentsList");
  const countEl = $("commentsCount");
  if (!listEl || !activeAppId) return;
  if (countEl) countEl.textContent = activeComments.length ? "(" + activeComments.length + ")" : "";

  if (!activeComments.length) {
    listEl.replaceChildren(h("p", { class: "empty cmt-empty" }, t("noComments")));
    return;
  }

  const tsVal = c => c.createdAt?.toMillis ? c.createdAt.toMillis() : Date.now();
  const topIds = new Set(activeComments.filter(c => !c.parentId).map(c => c.id));
  const topLevel = activeComments.filter(c => !c.parentId).sort((a, b) => tsVal(b) - tsVal(a));
  const repliesByParent = new Map();
  for (const c of activeComments) {
    if (c.parentId) {
      if (!repliesByParent.has(c.parentId)) repliesByParent.set(c.parentId, []);
      repliesByParent.get(c.parentId).push(c);
    }
  }
  for (const arr of repliesByParent.values()) arr.sort((a, b) => tsVal(a) - tsVal(b));

  const items = [];
  for (const c of topLevel) {
    const reps = repliesByParent.get(c.id) || [];
    items.push(h("div", { class: "cmt-thread" },
      makeCommentNode(activeAppId, c, false, reps),
      reps.length > 0 && h("div", { class: "cmt-replies" }, reps.map(r => makeCommentNode(activeAppId, r, true)))));
  }
  for (const [pid, reps] of repliesByParent.entries()) {
    if (!topIds.has(pid)) {
      items.push(h("div", { class: "cmt-thread" },
        h("div", { class: "cmt-deleted" }, icon("chat_bubble", "sm"), h("span", {}, t("deletedParent"))),
        h("div", { class: "cmt-replies" }, reps.map(r => makeCommentNode(activeAppId, r, true)))));
    }
  }
  listEl.replaceChildren(...items);
}

function renderCommentForm() {
  const box = $("commentFormBox");
  if (!box || !activeAppId) return;
  if (!currentUser) {
    box.replaceChildren(h("div", { class: "cmt-login-note" },
      icon("chat_bubble", "sm"),
      h("span", {}, t("loginToComment")),
      h("button", { type: "button", class: "btn primary sm-btn", onclick: () => openAuthModal(t("loginToComment")) }, icon("login", "sm"), t("login"))));
    return;
  }
  const ta = h("textarea", { class: "in cmt-ta", rows: "3", maxlength: String(MAX_COMMENT), placeholder: t("writeComment") });
  const cnt = h("span", { class: "char-cnt", dir: "ltr" }, "0 / " + MAX_COMMENT);
  ta.addEventListener("input", () => cnt.textContent = ta.value.length + " / " + MAX_COMMENT);
  const sendBtn = h("button", { type: "submit", class: "btn primary sm-btn" }, icon("send", "sm flip"), t("send"));
  const form = h("form", { class: "cmt-form", onsubmit: async e => {
    e.preventDefault();
    sendBtn.disabled = true;
    const ok = await postComment(activeAppId, ta.value, null);
    sendBtn.disabled = false;
    if (ok) { ta.value = ""; cnt.textContent = "0 / " + MAX_COMMENT; }
  } },
    h("div", { class: "cmt-form-row" }, avatar(getMyPhoto(), getMyName(), "sm"), ta),
    h("div", { class: "cmt-form-foot" }, cnt, sendBtn));
  box.replaceChildren(form);
}

function subscribeAppDetail(appId) {
  clearDetailSubs();
  activeAppId = appId;

  detailUnsubs.push(F.onSnapshot(
    F.collection(db, "apps", appId, "comments"),
    snap => {
      activeComments = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      for (const c of activeComments) { if (c.uid) subscribeUserProfile(c.uid); }
      refreshCommentsList();
    },
    e => console.error("comments listener", e)));

  if (currentUser) {
    detailUnsubs.push(F.onSnapshot(
      F.doc(db, "apps", appId, "ratings", currentUser.uid),
      snap => { activeMyRating = snap.exists() ? (Number(snap.data().value) || 0) : 0; refreshRatingBox(); },
      () => {}));
  }
}

// ==================== Share / Zoom / Detail ====================
async function share(a) {
  const url = shareUrl(a);
  if (navigator.share) {
    try { await navigator.share({ title: loc(a, "name"), text: loc(a, "short"), url }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); toast(t("copied")); }
  catch { prompt(t("copy"), url); }
}
function zoom(src, productName = "") {
  const d = $("zoom");
  d.replaceChildren(h("button", { class: "ib", "aria-label": t("close"), onclick: () => d.close() }, icon("close")), h("img", { src, alt: (productName ? productName + " — " : "") + t("shot") }));
  d.onclick = event => {
    if (event.target === d) d.close();
  };
  d.showModal();
}

function appGallery(shots, productName) {
  const gallery = h("div", { class: "gallery" });
  for (const src of shots) {
    const image = h("img", {
      alt: productName + " — " + t("shot"),
      loading: "lazy"
    });
    const item = h("button", {
      type: "button",
      onclick: () => zoom(src, productName)
    }, image);
    image.addEventListener("error", () => {
      image.hidden = true;
      item.hidden = true;
      if ([...gallery.children].every(child => child.hidden)) gallery.hidden = true;
    }, { once: true });
    gallery.append(item);
    image.src = src;
  }
  return gallery;
}

const ANTI_FEATURE_LABELS = {
  Ads: "antiAds",
  Tracking: "antiTracking",
  NonFreeNet: "antiNonFreeNet",
  NonFreeDep: "antiNonFreeDep",
  KnownVuln: "antiKnownVuln"
};
const PERMISSION_LABELS = {
  INTERNET: "permissionInternet",
  CAMERA: "permissionCamera",
  RECORD_AUDIO: "permissionMicrophone",
  ACCESS_FINE_LOCATION: "permissionFineLocation",
  READ_EXTERNAL_STORAGE: "permissionFiles",
  WRITE_EXTERNAL_STORAGE: "permissionFiles",
  POST_NOTIFICATIONS: "permissionNotifications",
  VIBRATE: "permissionVibrate",
  WAKE_LOCK: "permissionWakeLock",
  RECEIVE_BOOT_COMPLETED: "permissionBoot",
  FOREGROUND_SERVICE: "permissionForegroundService",
  ACCESS_NETWORK_STATE: "permissionNetworkState",
  ACCESS_WIFI_STATE: "permissionWifiState",
  CHANGE_WIFI_STATE: "permissionWifiChange",
  BLUETOOTH: "permissionBluetooth",
  BLUETOOTH_CONNECT: "permissionBluetooth",
  NFC: "permissionNfc",
  USE_BIOMETRIC: "permissionFingerprint",
  USE_FINGERPRINT: "permissionFingerprint",
  SCHEDULE_EXACT_ALARM: "permissionExactAlarm",
  USE_EXACT_ALARM: "permissionExactAlarm",
  REQUEST_IGNORE_BATTERY_OPTIMIZATIONS: "permissionIgnoreBattery",
  READ_CONTACTS: "permissionReadContacts",
  WRITE_CONTACTS: "permissionWriteContacts",
  CALL_PHONE: "permissionCallPhone",
  READ_PHONE_STATE: "permissionPhoneState",
  SEND_SMS: "permissionSendSms",
  RECEIVE_SMS: "permissionReceiveSms",
  BODY_SENSORS: "permissionBodySensors",
  ACTIVITY_RECOGNITION: "permissionActivityRecognition",
  FLASHLIGHT: "permissionFlashlight",
  MODIFY_AUDIO_SETTINGS: "permissionAudioSettings",
  SYSTEM_ALERT_WINDOW: "permissionOverlay",
  INSTALL_PACKAGES: "permissionInstallPackages",
  REQUEST_INSTALL_PACKAGES: "permissionInstallPackages",
  QUERY_ALL_PACKAGES: "permissionQueryPackages"
};
const SENSITIVE_PERMISSION_ORDER = new Map([
  "CAMERA", "RECORD_AUDIO",
  "ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION", "ACCESS_BACKGROUND_LOCATION", "ACCESS_MEDIA_LOCATION",
  "READ_CONTACTS", "WRITE_CONTACTS",
  "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE",
  "READ_MEDIA_IMAGES", "READ_MEDIA_VIDEO", "READ_MEDIA_AUDIO", "READ_MEDIA_VISUAL_USER_SELECTED"
].map((permission, index) => [permission, index]));
const ANDROID_SDK_VERSIONS = {
  21: "5.0", 22: "5.1", 23: "6.0", 24: "7.0", 25: "7.1", 26: "8.0",
  27: "8.1", 28: "9", 29: "10", 30: "11", 31: "12", 32: "12L",
  33: "13", 34: "14", 35: "15", 36: "16"
};

function appWarnings(a) {
  if (!Array.isArray(a.antiFeatures)) return null;
  const labels = [...new Set(a.antiFeatures.map(value => String(value).trim()).filter(Boolean))];
  if (!labels.length) return null;
  return h("div", { class: "anti-feature-list", "aria-label": t("antiWarnings") },
    labels.map(value => h("span", { class: "anti-feature" }, t(ANTI_FEATURE_LABELS[value]) || value)));
}

function appVersions(a) {
  if (!Array.isArray(a.versions)) return null;
  const fields = ["version", "versionName", "number", "name", "size", "fileSize", "date",
    "releaseDate", "publishedAt", "createdAt", "downloadUrl", "apkUrl", "url", "download"];
  const versions = a.versions.filter(version => typeof version === "string"
    ? !!version.trim()
    : version && typeof version === "object"
      && fields.some(key => version[key] != null && String(version[key]).trim()));
  if (!versions.length) return null;
  return h("details", { class: "versions-box" },
    h("summary", {}, t("oldVersions"), h("span", { class: "versions-count" }, String(versions.length))),
    h("div", { class: "versions-list" }, versions.map((entry, index) => {
      const version = typeof entry === "string" ? { version: entry } : entry;
      const number = version.version || version.versionName || version.number || version.name || "";
      const size = version.size || version.fileSize || "";
      const date = version.date || version.releaseDate || version.publishedAt || version.createdAt;
      const url = safeUrl(version.downloadUrl || version.apkUrl || version.url || version.download);
      return h("div", { class: "version-item" },
        h("div", { class: "version-info" },
          h("div", { class: "row version-heading" },
            h("strong", {}, number || (lang === "en" ? "Version" : "إصدار")),
            index === 0 && h("span", { class: "version-latest" }, t("latestVersion"))),
          h("div", { class: "meta version-meta" },
            size && h("span", {}, t("fileSize") + ": ", h("bdi", {}, size)),
            date && h("span", {}, t("releaseDate") + ": ", h("bdi", {}, formatVersionDate(date))))),
        url && h("a", {
          class: "btn sm-btn version-download",
          href: url,
          target: "_blank",
          rel: "noopener",
          download: true
        }, icon("download", "sm"), t("versionDownload")));
    })));
}

function formatVersionDate(value) {
  const date = dateFromValue(value);
  if (!date) return typeof value === "string" ? value : "";
  return date.toLocaleDateString(lang === "en" ? "en-US" : "ar-EG", {
    year: "numeric", month: "short", day: "numeric"
  });
}

function dateFromValue(value) {
  let date;
  if (value && typeof value.toDate === "function") date = value.toDate();
  else if (value && typeof value === "object" && Number.isFinite(value.seconds)) date = new Date(value.seconds * 1000);
  else if (typeof value === "number" && value > 0 && value < 1000000000000) date = new Date(value * 1000);
  else date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dateTimestamp(value) {
  if (value == null || (typeof value === "string" && !value.trim())) return Number.NEGATIVE_INFINITY;
  return dateFromValue(value)?.getTime() ?? Number.NEGATIVE_INFINITY;
}

function appPermissions(a) {
  const packageName = typeof a.packageName === "string" ? a.packageName.trim() : "";
  const minSdk = a.minSdk == null ? "" : String(a.minSdk).trim();
  const permissions = permissionEntries(Array.isArray(a.permissions) ? a.permissions : [], packageName);
  if (!permissions.length && !packageName && !minSdk) return null;
  const sdkNumber = Number(minSdk);
  const androidVersion = Number.isInteger(sdkNumber) && ANDROID_SDK_VERSIONS[sdkNumber];
  const minSdkLabel = androidVersion
    ? (lang === "en" ? "Android " : "أندرويد ") + androidVersion + " (API " + minSdk + ")"
    : minSdk;

  let expanded = false;
  const permissionList = h("div", { class: "permission-list" });
  const toggle = permissions.length > 8 && h("button", {
    type: "button",
    class: "btn sm-btn permission-toggle",
    "aria-expanded": "false",
    onclick: () => {
      expanded = !expanded;
      renderPermissionList();
    }
  }, t("showAll"));
  function renderPermissionList() {
    const visible = expanded ? permissions : permissions.slice(0, 8);
    permissionList.replaceChildren(...visible.map(({ key, value }) =>
      h("span", { class: "permission-chip", dir: "auto" }, t(PERMISSION_LABELS[key]) || value)));
    if (toggle) {
      toggle.textContent = t(expanded ? "showLess" : "showAll");
      toggle.setAttribute("aria-expanded", String(expanded));
    }
  }
  renderPermissionList();

  return h("section", { class: "detail-info-section" },
    permissions.length > 0 && h("div", {},
      h("h2", {}, t("permissionsTitle")),
      permissionList,
      toggle),
    (packageName || minSdk) && h("div", { class: "app-technical-meta" },
      packageName && h("div", {}, h("strong", {}, t("packageName") + ": "), h("bdi", { dir: "ltr" }, packageName)),
      minSdk && h("div", {}, h("strong", {}, t("minAndroid") + ": "), h("bdi", {}, minSdkLabel))));
}

function permissionEntries(values, packageName) {
  const packageNeedle = packageName.toLowerCase();
  const seen = new Set();
  return values
    .map(value => String(value).trim())
    .filter(Boolean)
    .map((value, index) => ({
      value,
      key: value.replace(/^android\.permission\./i, "").toUpperCase(),
      index
    }))
    .filter(({ value, key }) => {
      const isTranslated = Object.prototype.hasOwnProperty.call(PERMISSION_LABELS, key);
      const isComplexUnknown = !isTranslated
        && (key.length >= 40 || (key.length >= 24
          && (key.split("_").length >= 4 || key.split(".").length >= 3)));
      if (key === "DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"
        || (packageNeedle && value.toLowerCase().includes(packageNeedle))
        || (value.includes(".") && key.endsWith("_PERMISSION"))
        || isComplexUnknown
        || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) =>
      (SENSITIVE_PERMISSION_ORDER.get(a.key) ?? Number.MAX_SAFE_INTEGER)
      - (SENSITIVE_PERMISSION_ORDER.get(b.key) ?? Number.MAX_SAFE_INTEGER)
      || a.index - b.index);
}

function appTechnicalInfo(a) {
  const releaseDate = a.releaseDate == null || String(a.releaseDate).trim() === ""
    ? ""
    : formatVersionDate(a.releaseDate);
  const sha256 = typeof a.sha256 === "string" ? a.sha256.trim() : "";
  const architectures = Array.isArray(a.architectures)
    ? [...new Set(a.architectures.map(value => String(value).trim()).filter(Boolean))]
    : typeof a.architectures === "string"
      ? [...new Set(a.architectures.split(/[,\s]+/).map(value => value.trim()).filter(Boolean))]
      : [];
  if (!releaseDate && !sha256 && !architectures.length) return null;

  return h("section", { class: "detail-info-section" },
    h("h2", {}, t("technicalInfo")),
    h("div", { class: "app-technical-meta" },
      releaseDate && h("div", {}, h("strong", {}, t("lastRelease") + ": "), h("bdi", {}, releaseDate)),
      sha256 && h("div", { class: "technical-hash" },
        h("strong", {}, t("sha256") + ": "),
        h("button", {
          type: "button",
          class: "hash-copy",
          "aria-label": t("copySha256"),
          onclick: async () => {
            try {
              if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
              await navigator.clipboard.writeText(sha256);
              toast(t("hashCopied"));
            } catch (error) {
              console.error("Could not copy SHA-256", error);
              toast(t("copyFailed"));
            }
          }
        }, h("bdi", { dir: "ltr" }, sha256), icon("content_copy", "sm"))),
      architectures.length && h("div", {},
        h("strong", {}, t("architectures") + ": "),
        h("bdi", { dir: "ltr" }, architectures.join(", ")))));
}

function whatsNewSection(a) {
  const text = (Array.isArray(a.whatsNew) ? a.whatsNew.filter(Boolean).join("\n") : String(a.whatsNew || "")).trim();
  if (!text) return null;
  return h("section", { class: "panel whats-new" },
    h("h2", {}, t("whatsNew")),
    h("p", { class: "pre" }, text));
}

function openReportDialog(a = null) {
  const dialog = $("reportDlg");
  const reportField = (label, input) => h("label", { class: "field" }, h("span", {}, label), input);
  const name = a ? loc(a, "name") : "Forge";
  const pageUrl = a ? shareUrl(a) : location.origin + location.pathname + location.search;
  const issueTypes = [
    ["broken_link", "issueBrokenLink"],
    ["not_working", "issueNotWorking"],
    ["wrong_info", "issueWrongInfo"],
    ["app_request", "issueRequest"],
    ["other", "issueOther"]
  ];
  const issueSelect = h("select", { class: "in", name: "issueType", required: true },
    issueTypes.map(([value, label]) => h("option", { value }, t(label))));
  const message = h("textarea", {
    class: "in",
    name: "message",
    maxlength: "1000",
    rows: "5",
    required: true,
    placeholder: t("reportPlaceholder")
  });
  const honeypot = h("input", {
    class: "report-honeypot",
    type: "text",
    name: "website",
    tabindex: "-1",
    autocomplete: "off",
    "aria-hidden": "true"
  });
  const submit = h("button", { type: "submit", class: "btn primary" }, icon("send", "sm flip"), t("reportSend"));
  const form = h("form", { class: "report-form", onsubmit: async event => {
    event.preventDefault();
    if (reportSubmitting) return;
    const lastSentAt = Math.max(lastReportSentAt, Number(read("forge-report-sent-at")) || 0);
    const lastAttemptAt = Number(read("forge-report-attempt-at")) || 0;
    if (Date.now() - Math.max(lastSentAt, lastAttemptAt) < 30000) {
      toast(t("reportWait"));
      return;
    }
    const text = message.value.trim();
    if (!text || text.length > 1000) return message.focus();
    reportSubmitting = true;
    submit.disabled = true;
    const attemptAt = Date.now();
    try { localStorage.setItem("forge-report-attempt-at", String(attemptAt)); } catch (error) {
      console.warn("Could not persist report rate limit", error);
    }
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          issueType: issueSelect.value,
          message: text,
          appName: name,
          pageUrl,
          website: honeypot.value
        })
      });
      if (!response.ok) throw new Error("Report request failed: " + response.status);
      lastReportSentAt = Date.now();
      try { localStorage.setItem("forge-report-sent-at", String(lastReportSentAt)); } catch (error) {
        console.warn("Could not persist report rate limit", error);
      }
      try { localStorage.removeItem("forge-report-attempt-at"); } catch (error) {
        console.warn("Could not clear report attempt", error);
      }
      dialog.close();
      toast(t("reportSent"));
    } catch (error) {
      console.error("Report submission failed", error);
      try {
        if (Number(read("forge-report-attempt-at")) === attemptAt) localStorage.removeItem("forge-report-attempt-at");
      } catch (storageError) { console.warn("Could not clear failed report attempt", storageError); }
      toast(t("reportFailed"));
    } finally {
      reportSubmitting = false;
      submit.disabled = false;
    }
  } },
    h("h2", {}, icon("error"), t("reportTitle")),
    h("p", { class: "small-note" }, name + " — " + pageUrl),
    reportField(t("issueType"), issueSelect),
    reportField(t("reportMessage"), message),
    h("label", { class: "report-honeypot-label", "aria-hidden": "true" }, "Leave blank", honeypot),
    h("div", { class: "row" },
      submit,
      h("button", { type: "button", class: "btn", onclick: () => dialog.close() }, t("cancel"))));
  dialog.replaceChildren(form);
  dialog.showModal();
}

function detail(id) {
  const view = $("view");
  const back = h("a", { class: "btn", href: homeHref() }, icon("arrow_back", "flip"), t("back"));
  if (failed) return view.replaceChildren(loadErrorView());
  if (!apps) return view.replaceChildren(showAppsSkeleton ? detailSkeleton() : null);
  const a = apps.find(x => x.id === id);
  if (!a) { clearDetailSubs(); return view.replaceChildren(h("div", { class: "empty" }, h("p", {}, t("missing")), back)); }

  const key = "app:" + id + ":" + lang;
  if (activeViewKey === key && activeAppId === id && $("ratingBox")) {
    refreshRatingBox();
    return;
  }
  activeViewKey = key;

  const shots = (a.images || []).filter(safeUrl), features = list(a, "features");
  const windowsOnly = /\.(exe|msi)($|\?)/i.test(a.downloadUrl || "") && !/Windows/i.test(navigator.userAgent);
  const headBadge = Object.assign(ratingBadge(a), { id: "detailRatingBadge" });
  const cat = displayCat(a);
  const warnings = appWarnings(a);
  const versionsSection = appVersions(a);
  const permissionsSection = appPermissions(a);
  const technicalInfoSection = appTechnicalInfo(a);
  const whatsNew = whatsNewSection(a);

  view.replaceChildren(h("article", {
    class: "detail",
    "data-id": a.id,
    "data-size": String(parseSizeMB(a.size)),
    "data-url": safeUrl(a.downloadUrl)
  },
    h("div", {}, back),
    h("div", { class: "head" }, appIcon(a, "lg"),
      h("div", {},
        h("h1", {}, loc(a, "name")),
        h("div", { class: "meta" },
          chip(a),
          headBadge,
          a.size && h("span", {}, icon("storage", "sm"), h("bdi", {}, a.size)),
          a.version && h("span", {}, icon("new_releases", "sm"), h("bdi", {}, a.version)),
          cat && h("span", {}, cat)),
        a.publisherName && h("div", { class: "pub-line" }, icon("person", "sm"), h("span", {}, t("publishedBy") + " " + a.publisherName)))),
    h("section", { class: "app-arabic-description", lang: "ar", dir: "rtl" },
      h("h2", {}, "عن التطبيق"),
      h("p", { class: "pre" }, arabicAppDescription(a))),
    warnings,
    adSlot("banner", "ad-slot--detail"),
    dlButton(a),
    windowsOnly && h("div", { class: "note" }, icon("info"), h("span", {}, t("win"))),
    h("div", { class: "row" },
      favButton(a, "btn detail-fav"),
      h("button", { class: "btn", onclick: () => share(a) }, icon("share"), t("share")),
      h("button", { type: "button", class: "btn sm-btn", onclick: () => openReportDialog(a) }, icon("error", "sm"), t("reportIssue"))),
    shots.length > 0 && appGallery(shots, loc(a, "name")),
    lang === "en" && h("section", {}, h("h2", {}, t("about")), h("p", { class: "pre" }, loc(a, "desc") || loc(a, "short"))),
    whatsNew,
    versionsSection,
    permissionsSection,
    technicalInfoSection,
    h("section", { class: "similar-section" },
      h("h2", {}, t("similarApps")),
      h("div", { id: "similarApps", class: "app-marquee-grid", role: "region", "aria-label": t("similarApps") })),
    features.length > 0 && h("section", {}, h("h2", {}, t("features")), h("ul", { class: "features" }, features.map(f => h("li", {}, icon("check_circle"), h("span", {}, f))))),
    h("section", { class: "panel rating-panel" },
      h("h2", {}, icon("star", "fill star-on"), t("ratingsTitle")),
      h("div", { id: "ratingBox", class: "rating-box" }, ...buildRatingContent(a))),
    h("section", { class: "panel comments-panel" },
      h("h2", {}, icon("chat_bubble"), t("commentsTitle"), " ", h("span", { id: "commentsCount", class: "muted-cnt" })),
      h("div", { id: "commentFormBox" }),
      h("div", { id: "commentsList" }, h("p", { class: "empty cmt-empty" }, t("loading"))))));

  subscribeAppDetail(id);
  renderCommentForm();
}

// ==================== Static Info Pages ====================
function staticPageView(kind) {
  const view = $("view");
  const back = h("a", { class: "btn", href: homeHref() }, icon("arrow_back", "flip"), t("back"));
  const email = getContactEmail();
  const isEn = lang === "en";

  if (kind === "privacy") {
    return view.replaceChildren(h("section", { class: "panel info-page" },
      h("div", {}, back),
      h("h1", {}, icon("shield"), t("privacyTitle")),
      isEn ? [
        h("p", {}, "At Forge, we respect your privacy and collect only the minimum data needed to run the digital tools store reliably."),
        h("h2", {}, "What data we store"),
        h("ul", {},
          h("li", {}, "Account data (only if you sign in): your display name, email, and profile picture via Firebase Authentication."),
          h("li", {}, "Community activity: your favorites, ratings, comments, replies, and app submissions stored in Cloud Firestore."),
          h("li", {}, "Public download counts: only an anonymous numeric counter per product inside the downloads collection — no IP tracking or personal profile is attached to guest downloads.")),
        h("h2", {}, "Third-party services"),
        h("p", {}, "We use Google Firebase for authentication and database storage. External download links are hosted on the providers specified for each product, and you should review their policies when leaving Forge."),
        h("h2", {}, "Advertising"),
        h("p", {}, "Forge uses Adsterra to display ads. Adsterra may use cookies or similar technologies to serve or measure ads according to its privacy policy."),
        h("h2", {}, "Data control & deletion"),
        h("p", {}, "You can delete your own comments, pending submissions, or request full removal of your account data anytime by contacting us.")
      ] : [
        h("p", {}, "في Forge نحترم خصوصيتك ونلتزم بجمع أقل قدر ممكن من البيانات اللازمة لتشغيل متجر الأدوات والمنتجات الرقمية بكفاءة وأمان."),
        h("h2", {}, "البيانات التي نجمعها"),
        h("ul", {},
          h("li", {}, "بيانات الحساب (في حال تسجيل الدخول فقط): الاسم الظاهر، البريد الإلكتروني، وصورة الحساب عبر Firebase Authentication."),
          h("li", {}, "تفاعلاتك داخل المتجر: المفضلة، التقييمات، التعليقات والردود، وطلبات نشر التطبيقات المحفوظة في Cloud Firestore."),
          h("li", {}, "عداد التحميلات العام: يتم حفظ رقم عددي مجهول الهوية فقط لكل منتج داخل قاعدة البيانات لحساب عدد مرات التحميل بدون ربطه بأي بيانات شخصية للزائر.")),
        h("h2", {}, "الخدمات الخارجية"),
        h("p", {}, "يعتمد الموقع على خدمات Google Firebase لإدارة الدخول وتخزين البيانات. كما تُستضاف بعض ملفات التحميل على روابط خارجية موثوقة خاصة بكل أداة، ويُفضّل مراجعة سياسة كل مزوّد عند مغادرة الموقع."),
        h("h2", {}, "الإعلانات"),
        h("p", {}, "يستخدم Forge خدمة Adsterra لعرض الإعلانات. وقد تستخدم Adsterra ملفات تعريف الارتباط أو تقنيات مشابهة لعرض الإعلانات أو قياسها وفقًا لسياسة الخصوصية الخاصة بها."),
        h("h2", {}, "حذف بياناتك والتحكم بها"),
        h("p", {}, "يمكنك تعديل بيانات حسابك أو حذف تعليقاتك وطلباتك في أي وقت. ولطلب حذف حسابك أو أي استفسار حول الخصوصية، تواصل معنا عبر صفحة اتصل بنا.")
      ]));
  }

  if (kind === "terms") {
    return view.replaceChildren(h("section", { class: "panel info-page" },
      h("div", {}, back),
      h("h1", {}, icon("info"), t("termsTitle")),
      isEn ? [
        h("p", {}, "By using Forge, you agree to use the site lawfully and respect the rights of app developers and other users."),
        h("h2", {}, "App information and downloads"),
        h("p", {}, "App details and download links are provided for convenience. Review each app's information and permissions, and download only from sources you trust. External providers may have their own terms and privacy policies."),
        h("h2", {}, "User submissions and community content"),
        h("p", {}, "You are responsible for content you submit, including app listings, ratings, and comments. Do not submit unlawful, misleading, abusive, or infringing material. Forge may review or remove content that violates these terms."),
        h("h2", {}, "Availability and changes"),
        h("p", {}, "Features and links may change or become unavailable. These terms may also be updated; continued use of Forge after an update means you accept the revised terms.")
      ] : [
        h("p", {}, "باستخدامك لموقع Forge، أنت توافق على استخدامه بشكل قانوني واحترام حقوق مطوري التطبيقات والمستخدمين الآخرين."),
        h("h2", {}, "معلومات التطبيقات والتحميل"),
        h("p", {}, "نعرض معلومات وروابط التطبيقات لتسهيل الوصول إليها. راجع بيانات كل تطبيق وأذوناته، ولا تحمّل إلا من مصادر تثق بها. قد يكون لمواقع التحميل الخارجية شروط استخدام وسياسات خصوصية خاصة بها."),
        h("h2", {}, "المحتوى والمشاركات"),
        h("p", {}, "أنت مسؤول عن المحتوى الذي ترسله، بما في ذلك التطبيقات والتقييمات والتعليقات. يُمنع نشر محتوى مخالف للقانون أو مضلل أو مسيء أو ينتهك حقوق الآخرين. يحتفظ Forge بحق مراجعة أو إزالة المحتوى المخالف لهذه الشروط."),
        h("h2", {}, "التوفر والتحديثات"),
        h("p", {}, "قد تتغير بعض الخدمات أو الروابط أو تصبح غير متاحة. قد نحدّث هذه الشروط أيضًا، ويعني استمرارك في استخدام Forge بعد نشر التحديث موافقتك على الشروط المعدلة.")
      ]));
  }

  if (kind === "about") {
    return view.replaceChildren(h("section", { class: "panel info-page" },
      h("div", {}, back),
      h("h1", {}, icon("info"), t("aboutTitle")),
      isEn ? [
        h("p", {}, "Forge is a curated hub for lightweight, practical, and free digital tools and software built with user privacy in mind."),
        h("h2", {}, "Our mission"),
        h("p", {}, "We focus on fast, clean utilities that solve real everyday problems without bloat, forced clutter, or unnecessary tracking."),
        h("h2", {}, "What we offer"),
        h("ul", {},
          h("li", {}, "Clear product pages with version info, file sizes, screenshots, and real user ratings."),
          h("li", {}, "Live download counters and organized categories for tools, games, education, entertainment, and productivity."),
          h("li", {}, "Community publishing: developers can submit their own digital tools for review and listing on Forge."))
      ] : [
        h("p", {}, "Forge هو متجر عربي مبسّط يجمع الأدوات والمنتجات الرقمية الخفيفة والعملية والمجانية، مع تركيز أساسي على السرعة واحترام خصوصية المستخدم."),
        h("h2", {}, "رسالتنا"),
        h("p", {}, "هدفنا توفير برامج وأدوات رقمية واضحة وخالية من التعقيد والإعلانات المزعجة، تساعدك تنجز شغلك اليومي بسهولة ومن غير ما تستهلك موارد جهازك."),
        h("h2", {}, "ماذا نقدّم في Forge؟"),
        h("ul", {},
          h("li", {}, "صفحات منظّمة لكل منتج تشمل الإصدار، الحجم، لقطات الشاشة، المميزات، وتقييمات المستخدمين الحقيقية."),
          h("li", {}, "تصنيفات واضحة (أدوات، ألعاب، تعليم، ترفيه، إنتاجية) مع تحديث لحظي لعدد التحميلات."),
          h("li", {}, "مساحة للمطوّرين لإرسال أدواتهم الرقمية ومراجعتها قبل نشرها ليستفيد منها الجميع."))
      ]));
  }

  return view.replaceChildren(h("section", { class: "panel info-page" },
    h("div", {}, back),
    h("h1", {}, icon("mail"), t("contactTitle")),
    isEn
      ? h("p", {}, "Have a question, bug report, partnership idea, or want to submit a removal/privacy request? Reach out directly via email — we usually reply promptly.")
      : h("p", {}, "عندك سؤال، ملاحظة على أداة، بلاغ عن رابط لا يعمل، أو طلب بخصوص الخصوصية أو نشر منتج رقمي؟ تواصل معنا مباشرة عبر البريد الإلكتروني وسنرد عليك في أقرب وقت."),
    h("div", { class: "info-contact-box" },
      icon("mail", "sm"),
      email
        ? h("a", { class: "info-contact-mail", href: "mailto:" + email }, email)
        : h("span", { class: "small-note" }, isEn ? "Set window.CONTACT_EMAIL in index.html" : "حدد window.CONTACT_EMAIL في index.html"),
      email && h("div", { class: "row", style: "margin-inline-start:auto" },
        h("a", { class: "btn primary sm-btn", href: "mailto:" + email }, icon("send", "sm flip"), t("sendEmail")),
        h("button", {
          type: "button",
          class: "btn sm-btn",
          onclick: async () => {
            try { await navigator.clipboard.writeText(email); toast(t("emailCopied")); }
            catch { prompt(t("copyEmail"), email); }
          }
        }, icon("content_copy", "sm"), t("copyEmail")))),
    h("h2", {}, isEn ? "When writing to us" : "لرد أسرع عند المراسلة"),
    isEn ? h("ul", {},
      h("li", {}, "Include the product name or link if you are reporting an issue."),
      h("li", {}, "Attach a short description or screenshot if something is not working as expected."))
      : h("ul", {},
        h("li", {}, "اذكر اسم المنتج أو رابط صفحته لو بتبلّغ عن مشكلة أو تحديث."),
        h("li", {}, "اكتب وصف مختصر للمشكلة أو الاقتراح عشان نقدر نساعدك بشكل أسرع."))));
}

// ==================== Router & Chrome ====================
let lastHash = "";
function render() {
  const m = location.hash.match(/^#\/app\/(.+)$/);
  const pathApp = location.pathname.match(/^\/app\/([^/]+)\/?$/);
  const isApp = !!(m || pathApp);
  const appId = m ? decodeURIComponent(m[1]) : pathApp ? appIdFromSlug(pathApp[1]) : "";
  const isProfile = location.hash === "#/profile";
  const isLibrary = location.hash === "#/library";
  const isSubmit = location.hash === "#/submit";
  const isPrivacy = location.hash === "#/privacy" || location.pathname === "/privacy";
  const isTerms = location.hash === "#/terms" || location.pathname === "/terms";
  const isAbout = location.hash === "#/about" || location.pathname === "/about";
  const isContact = location.hash === "#/contact" || location.pathname === "/contact";
  if (isApp || isProfile || isLibrary || isSubmit || isPrivacy || isTerms || isAbout || isContact) {
    stopHomeMarquees();
    stopHeroSlider();
  }
  if (isApp) {
    detail(appId);
  } else if (isProfile) {
    clearDetailSubs(); activeViewKey = "profile:" + lang; profileView();
  } else if (isLibrary) {
    clearDetailSubs(); activeViewKey = "library:" + lang; libraryView();
  } else if (isSubmit) {
    clearDetailSubs(); activeViewKey = "submit:" + lang; submitView();
  } else if (isPrivacy) {
    clearDetailSubs(); activeViewKey = "privacy:" + lang; staticPageView("privacy");
  } else if (isTerms) {
    clearDetailSubs(); activeViewKey = "terms:" + lang; staticPageView("terms");
  } else if (isAbout) {
    clearDetailSubs(); activeViewKey = "about:" + lang; staticPageView("about");
  } else if (isContact) {
    clearDetailSubs(); activeViewKey = "contact:" + lang; staticPageView("contact");
  } else {
    clearDetailSubs(); activeViewKey = "home:" + lang; home();
  }
  $("navHome").classList.toggle("active", !isApp && !isProfile && !isLibrary && !isSubmit && !isPrivacy && !isTerms && !isAbout && !isContact && location.hash !== "#apps");
  $("navApps").classList.toggle("active", location.hash === "#apps");
  const curApp = isApp && apps?.find(a => a.id === appId);
  document.title = curApp
    ? (lang === "en"
      ? "Download " + loc(curApp, "name") + " for Android Free | Forge"
      : "تحميل " + loc(curApp, "name") + " للأندرويد مجانًا | Forge")
    : isApp ? document.title
    : isProfile ? t("profileTitle") + " — Forge"
    : isLibrary ? t("library") + " — Forge"
    : isSubmit ? t("submitTitle") + " — Forge"
    : isPrivacy ? t("privacyTitle") + " — Forge"
    : isTerms ? t("termsTitle") + " — Forge"
    : isAbout ? t("aboutTitle") + " — Forge"
    : isContact ? t("contactTitle") + " — Forge"
    : homePageTitle();
  if (location.hash !== lastHash) {
    lastHash = location.hash;
    location.hash === "#apps" ? $("apps")?.scrollIntoView() : scrollTo(0, 0);
  }
  syncDownloadCounts();
  const isHome = !isApp && !isProfile && !isLibrary && !isSubmit && !isPrivacy && !isTerms && !isAbout && !isContact;
  $("view").setAttribute("aria-busy", String(!apps && !failed && (isApp || isHome)));
  if (fadeInLoadedContent) {
    $("view").classList.remove("content-fade-in");
    void $("view").offsetWidth;
    $("view").classList.add("content-fade-in");
    fadeInLoadedContent = false;
  }
}

function chrome() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  auth.languageCode = lang;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  $("q").placeholder = t("search"); $("q").setAttribute("aria-label", t("search"));
  $("langTxt").textContent = t("other");
  const ext = (url, ic, label) => safeUrl(url) && h("a", { href: url, target: "_blank", rel: "noopener" }, icon(ic), label);
  const pageLink = (to, label) => h("a", { href: to }, label);
  $("links").className = "footer-links";
  $("links").replaceChildren(...[
    pageLink("/privacy", t("privacyTitle")),
    pageLink("/terms", t("termsTitle")),
    pageLink("/about", t("aboutTitle")),
    pageLink("/contact", t("contactTitle")),
    h("button", {
      type: "button",
      class: "btn sm-btn",
      onclick: () => openReportDialog(apps?.find(a => a.id === activeAppId) || null)
    }, icon("mail", "sm"), t("contactUs")),
    ext(window.GITHUB_URL, "code", "GitHub"),
    ext(window.TIKTOK_URL, "play_circle", t("tiktok"))
  ].filter(Boolean));
  renderNotifArea();
  renderAuthArea();
}

$("lang").onclick = () => {
  lang = lang === "ar" ? "en" : "ar";
  try { localStorage.setItem("forge-lang", lang); } catch {}
  activeViewKey = "";
  chrome();
  render();
};
$("q").oninput = e => {
  q = e.target.value;
  resetVisibleBatches();
  if (location.pathname !== "/" && location.pathname !== "/index.html") {
    history.pushState(history.state, "", "/");
    render();
  } else if (location.hash.startsWith("#/app/") || ["#/profile", "#/library", "#/submit", "#/privacy", "#/terms", "#/about", "#/contact"].includes(location.hash)) location.hash = "#/";
  else { $("hero")?.replaceChildren(...[hero()].filter(Boolean)); results(); }
};
addEventListener("hashchange", render);
addEventListener("popstate", () => {
  visibleBatches = 1;
  catFilter = requestedCategory();
  tagFilter = "";
  render();
});
chrome(); render();

// ==================== Firebase Listeners ====================
A.onAuthStateChanged(auth, async u => {
  authReady = true;
  currentUser = u;
  myProfileUnsub?.(); myProfileUnsub = null;
  uploadKeyUnsub?.(); uploadKeyUnsub = null;
  downloadsUnsub?.(); downloadsUnsub = null;
  subsUnsub?.(); subsUnsub = null;
  myProfile = null;
  sharedImgbbKey = "";
  myDownloads.clear();
  mySubmissions = [];

  if (u) {
    ensureUserProfile(u);
    myProfileUnsub = F.onSnapshot(F.doc(db, "users", u.uid), s => {
      myProfile = s.exists() ? s.data() : null;
      if (myProfile) userProfiles.set(u.uid, myProfile);
      renderAuthArea();
      syncFavButtons();
      if (location.hash === "#/library") libraryView();
      if (activeAppId) { renderCommentForm(); refreshCommentsList(); }
    }, () => {});
    uploadKeyUnsub = F.onSnapshot(F.doc(db, "settings", "upload"), s => {
      sharedImgbbKey = (s.data()?.imgbbKey || "").trim();
    }, () => {});
    downloadsUnsub = F.onSnapshot(F.collection(db, "users", u.uid, "downloads"), s => {
      myDownloads = new Map(s.docs.map(d => [d.id, { appId: d.id, ...d.data() }]));
      renderNotifArea();
      if (location.hash === "#/library") libraryView();
    }, () => {});
    subsUnsub = F.onSnapshot(F.query(F.collection(db, "submissions"), F.where("uid", "==", u.uid)), s => {
      const tsVal = x => x.createdAt?.toMillis ? x.createdAt.toMillis() : 0;
      mySubmissions = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => tsVal(b) - tsVal(a));
      if (location.hash === "#/library") libraryView();
    }, e => console.error("my submissions", e));
  }

  renderNotifArea();
  renderAuthArea();
  syncFavButtons();
  if (location.hash === "#/profile") profileView();
  if (location.hash === "#/library") libraryView();
  if (location.hash === "#/submit") submitView();
  if (activeAppId) {
    subscribeAppDetail(activeAppId);
    renderCommentForm();
    refreshCommentsList();
  }
});

async function startPublicStoreListeners() {
  try {
    const [cachedApps, cachedDownloads] = await Promise.all([
      readPublicCache("apps"),
      readPublicCache("downloads")
    ]);
    if (Array.isArray(cachedApps)) {
      const hadVisibleSkeleton = showAppsSkeleton;
      apps = cachedApps.sort(byOrder);
      failed = false;
      restoredAppsFromCache = true;
      stopAppsLoadingTimer();
      fadeInLoadedContent = hadVisibleSkeleton;
    }
    if (Array.isArray(cachedDownloads)) {
      downloadCounts = new Map(cachedDownloads);
      restoredDownloadsFromCache = true;
    }
    if (apps) {
      render();
      syncDownloadCounts();
    }
  } catch (error) {
    console.warn("Could not restore cached Forge data", error);
  }
  onSnapshotApps();
  onSnapshotDownloads();
}
void startPublicStoreListeners();
function onSnapshotDownloads() {
  F.onSnapshot(F.collection(db, "downloads"),
    s => {
      if (s.metadata?.fromCache && restoredDownloadsFromCache) return;
      restoredDownloadsFromCache = false;
      downloadCounts = new Map(s.docs.map(d => [d.id, Math.max(0, Number(d.data()?.count) || 0)]));
      void writePublicCache("downloads", [...downloadCounts]);
      syncDownloadCounts();
    },
    e => console.error("downloads listener", e));
}
function onSnapshotApps() {
  appsUnsub?.();
  appsUnsub = F.onSnapshot(F.query(F.collection(db, "apps"), F.where("hidden", "==", false)),
    s => {
      if (s.metadata?.fromCache && restoredAppsFromCache) return;
      restoredAppsFromCache = false;
      const hadVisibleSkeleton = !apps && showAppsSkeleton;
      failed = false;
      apps = s.docs.map(d => ({ id: d.id, ...d.data() })).sort(byOrder);
      stopAppsLoadingTimer();
      fadeInLoadedContent = hadVisibleSkeleton;
      void writePublicCache("apps", apps);
      renderNotifArea();
      render();
    },
    e => {
      console.error(e);
      if (!apps) {
        stopAppsLoadingTimer();
        failed = true;
        render();
      }
    });
}

function stopAppsLoadingTimer() {
  if (appsLoadingTimer !== null) clearTimeout(appsLoadingTimer);
  appsLoadingTimer = null;
  showAppsSkeleton = false;
}

function beginAppsLoading() {
  stopAppsLoadingTimer();
  appsLoadingTimer = setTimeout(() => {
    appsLoadingTimer = null;
    if (!apps && !failed) {
      showAppsSkeleton = true;
      render();
    }
  }, 300);
}

function retryApps() {
  appsUnsub?.();
  appsUnsub = null;
  failed = false;
  beginAppsLoading();
  render();
  onSnapshotApps();
}

beginAppsLoading();
