// Site interactions: language switch carry-over, theme toggle, support/
// documents modals, platform auto-detection and release metadata.
(function () {
  const LANG = document.documentElement.lang.startsWith("ru") ? "ru" : "en";
  const ROOT = document.documentElement.dataset.root || "";
  const S = {
    detected: {
      en: plat => "Detected · " + plat,
      ru: plat => "Похоже, у вас " + plat,
    },
    platformName: {
      macos: "macOS", windows: "Windows", linux: "Linux", android: "Android",
    },
  };

  // ---- language switch: carry the current query + hash across languages
  const langSwitch = document.querySelector("a.lang-switch");
  if (langSwitch) {
    langSwitch.addEventListener("click", () => {
      if (window.QubiqLanguage)
        window.QubiqLanguage.setPreference(LANG === "ru" ? "en" : "ru");
    });
  }
  const syncLangSwitch = () => {
    if (!langSwitch) return;
    const base = langSwitch.getAttribute("href").split(/[?#]/)[0];
    langSwitch.setAttribute("href", base + location.search + location.hash);
  };
  syncLangSwitch();
  addEventListener("hashchange", syncLangSwitch);
  addEventListener("popstate", syncLangSwitch);
  document.addEventListener("docs:rendered", syncLangSwitch);

  // ---- theme toggle
  document.querySelectorAll(".theme-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      if (window.QubiqTheme) window.QubiqTheme.toggle();
    });
  });

  // ---- modals (support / documents)
  const open = id => {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    document.body.classList.add("modal-open");
  };
  const close = m => {
    m.hidden = true;
    document.body.classList.remove("modal-open");
  };

  document.querySelectorAll("[data-modal]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      open(el.dataset.modal);
    });
  });

  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => {
      if (e.target === m || e.target.closest("[data-close]")) close(m);
    });
  });

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".modal:not([hidden])").forEach(close);
  });

  // deep links: index.html#modal-support opens that modal — both on load
  // and when the hash changes while already on the page
  const openHashModal = () => {
    const h = location.hash.replace(/^#/, "");
    const el = h && document.getElementById(h);
    if (el && el.classList.contains("modal")) open(h);
  };
  openHashModal();
  addEventListener("hashchange", openHashModal);

  // ---- platform auto-detection: expand the matching row, personalize CTA.
  // Architecture is never auto-picked — macOS keeps both buttons, because
  // browsers cannot reliably report Apple silicon vs Intel.
  const detectPlatform = () => {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return "android";
    if (/windows/i.test(ua)) return "windows";
    if (/iphone|ipad|ipod/i.test(ua)) return "";
    if (/macintosh|mac os x/i.test(ua)) return "macos";
    if (/linux/i.test(ua)) return "linux";
    return "";
  };

  const platform = detectPlatform();
  if (platform) {
    // a platform can span several rows (Linux x64 + ARM64 — architecture
    // is never auto-picked, the user chooses); expand all of them
    const rows = [...document.querySelectorAll(`.prow[data-platform="${platform}"]`)];
    rows.forEach((row, i) => {
      row.classList.add("detected");
      const tag = row.querySelector("[data-det-tag]");
      if (i === 0) {
        if (tag) tag.textContent = S.detected[LANG](S.platformName[platform]);
      } else if (tag) tag.remove();
    });
    // move the detected rows directly under the panel header, keeping order
    const first = rows[0] && rows[0].parentElement.querySelector(".prow");
    if (first) rows.forEach(row => {
      if (row !== first) row.parentElement.insertBefore(row, first);
    });
  }

  // ---- release metadata: version + date from downloads/release.json
  const relTag = document.getElementById("rel-tag");
  if (relTag) {
    fetch(ROOT + "downloads/release.json")
      .then(r => (r.ok ? r.json() : null))
      .then(m => {
        if (!m || !m.tag) return;
        let date = "";
        if (m.published) {
          const d = new Date(m.published);
          if (!isNaN(d))
            date = d.toLocaleDateString(LANG === "ru" ? "ru-RU" : "en-US", {
              month: "short",
              day: "numeric",
            });
        }
        relTag.textContent = date ? `${m.tag} · ${date}` : m.tag;
      })
      .catch(() => {});
  }
})();
