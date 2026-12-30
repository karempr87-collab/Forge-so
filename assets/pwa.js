(() => {
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); }
      catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); }
      catch (error) { console.warn("PWA preference could not be saved", error); }
    }
  };
  const isEnglish = () => document.documentElement.lang === "en"
    || new URLSearchParams(location.search).get("lang") === "en"
    || storage.get("forge-lang") === "en";
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(registration => {
        const activateWaitingWorker = worker => {
          (worker || registration.waiting)?.postMessage({ type: "SKIP_WAITING" });
        };
        activateWaitingWorker();
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          installing?.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              activateWaitingWorker(installing);
            }
          });
        });
        registration.update().catch(error => console.warn("Forge service worker update check failed", error));
      })
      .catch(error => console.error("Forge service worker registration failed", error));
  } else if (!window.isSecureContext) {
    console.warn("Forge offline support requires HTTPS (localhost is also supported).");
  }

  function runShortcut() {
    const params = new URLSearchParams(location.search);
    if (params.get("focus") === "search") {
      requestAnimationFrame(() => document.querySelector("#q")?.focus());
    }
    if (params.get("section") === "popular") {
      let attempts = 0;
      const timer = setInterval(() => {
        const section = document.querySelector("#mostDownloadedApps")?.closest(".home-marquee-section");
        if (section && !section.hidden) {
          clearInterval(timer);
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (++attempts >= 30) {
          clearInterval(timer);
        }
      }, 200);
    }
  }

  function createPrompt(message, actionLabel, action) {
    let prompt = document.getElementById("forgePwaPrompt");
    if (!prompt) {
      prompt = document.createElement("aside");
      prompt.id = "forgePwaPrompt";
      prompt.className = "pwa-banner";
      prompt.setAttribute("role", "status");
      prompt.hidden = true;
      document.body.append(prompt);
    }
    prompt.replaceChildren();

    const copy = document.createElement("div");
    copy.className = "pwa-banner-copy";
    copy.textContent = message;
    prompt.append(copy);

    if (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pwa-banner-action";
      button.textContent = actionLabel;
      button.addEventListener("click", action);
      prompt.append(button);
    }

    const close = document.createElement("button");
    close.type = "button";
    close.className = "pwa-banner-close";
    close.setAttribute("aria-label", isEnglish() ? "Close" : "إغلاق");
    close.textContent = "×";
    close.addEventListener("click", () => {
      prompt.hidden = true;
      if (action) storage.set("forge-pwa-dismiss-until", String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    });
    prompt.append(close);
    prompt.hidden = false;
    return prompt;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runShortcut, { once: true });
  } else {
    runShortcut();
  }

  if (standalone) return;

  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isAppleMobile && !storage.get("forge-pwa-ios-help-shown")) {
    createPrompt(
      isEnglish() ? "Tap Share, then Add to Home Screen." : "دوس مشاركة وبعدين إضافة إلى الشاشة الرئيسية",
      "",
      null
    );
    storage.set("forge-pwa-ios-help-shown", "1");
  }

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    const dismissedUntil = Number(storage.get("forge-pwa-dismiss-until")) || 0;
    if (Date.now() < dismissedUntil || standalone) return;

    createPrompt(
      isEnglish() ? "Install Forge for quick access." : "ثبّت تطبيق Forge للوصول إليه بسرعة.",
      isEnglish() ? "Install Forge" : "ثبّت تطبيق Forge",
      async () => {
        if (!installPrompt) return;
        const currentPrompt = installPrompt;
        installPrompt = null;
        try {
          await currentPrompt.prompt();
          const result = await currentPrompt.userChoice;
          const banner = document.getElementById("forgePwaPrompt");
          if (banner) banner.hidden = true;
          if (result.outcome === "dismissed") {
            storage.set("forge-pwa-dismiss-until", String(Date.now() + 7 * 24 * 60 * 60 * 1000));
          }
        } catch (error) {
          console.error("Forge install prompt failed", error);
        }
      }
    );
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    const banner = document.getElementById("forgePwaPrompt");
    if (banner) banner.hidden = true;
  });
})();
