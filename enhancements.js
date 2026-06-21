(function () {
  "use strict";

  const routeIcons = {
    "/": "graduation",
    "/passport": "file",
    "/team": "users",
    "/standard": "ruler",
    "/audit": "search",
    "/procurement": "bag",
    "/ergonomics": "layout",
    "/renders": "sparkles",
    "/checklist": "check",
    "/structure": "map",
    "/conclusion": "flag",
    "/print": "printer"
  };

  const icons = {
    graduation: '<path d="M21.4 10.9 12.8 7a2 2 0 0 0-1.6 0l-8.6 3.9a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.6 0l8.6-3.9a1 1 0 0 0 0-1.8Z"/><path d="M6 13v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-3"/><path d="M22 11v5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    ruler: '<path d="m16 2 6 6L8 22l-6-6Z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m4.5 13.5 2 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    layout: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    sparkles: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 3v4"/><path d="M21 5h-4"/><path d="M5 17v2"/><path d="M6 18H4"/>',
    check: '<path d="m3 12 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/><path d="m3 18 2 2 4-4"/>',
    map: '<path d="M14 18 10 6"/><path d="m10 6-6 3v12l6-3 4 3 6-3V6l-6 3Z"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h12l-1 5 1 5H4"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'
  };

  const svg = (name) => `<svg class="ux-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.file}</svg>`;

  const currentRoute = () => {
    const hash = window.location.hash.replace(/^#/, "");
    return hash && hash.startsWith("/") ? hash.split("?")[0] : "/";
  };

  function ensureProgress() {
    if (document.getElementById("ux-scroll-progress")) return;
    const bar = document.createElement("div");
    bar.id = "ux-scroll-progress";
    bar.innerHTML = "<span></span>";
    document.body.prepend(bar);
  }

  function ensureMobileMenu() {
    if (document.getElementById("ux-mobile-menu")) return;
    const button = document.createElement("button");
    button.id = "ux-mobile-menu";
    button.type = "button";
    button.setAttribute("aria-label", "Открыть меню разделов");
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>';
    if (window.matchMedia("(max-width: 640px)").matches) {
      Object.assign(button.style, {
        position: "fixed",
        top: "16px",
        right: "16px",
        zIndex: "100002",
        display: "grid",
        placeItems: "center",
        width: "42px",
        height: "42px"
      });
    }

    const panel = document.createElement("nav");
    panel.id = "ux-mobile-panel";
    panel.setAttribute("aria-label", "Разделы проекта");
    const items = [
      ["/passport", "Паспорт"],
      ["/team", "Команда"],
      ["/standard", "Стандарт"],
      ["/audit", "Аудит"],
      ["/procurement", "Закупка"],
      ["/ergonomics", "Эргономика"],
      ["/renders", "AI-визуализация"],
      ["/checklist", "Чек-лист"],
      ["/conclusion", "Итоги"]
    ];
    panel.innerHTML = items.map(([route, label]) => `<a href="#${route}">${svg(routeIcons[route])}<span>${label}</span></a>`).join("");
    button.addEventListener("click", () => document.body.classList.toggle("ux-menu-open"));
    panel.addEventListener("click", (event) => {
      if (event.target.closest("a")) document.body.classList.remove("ux-menu-open");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") document.body.classList.remove("ux-menu-open");
    });
    document.body.append(button, panel);
  }

  function updateProgress() {
    const fill = document.querySelector("#ux-scroll-progress span");
    if (!fill) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    fill.style.width = `${Math.min(100, Math.max(0, (window.scrollY / max) * 100))}%`;
  }

  function decorateLinks() {
    document.querySelectorAll(".ux-nav-link").forEach((link) => {
      if (!link.closest("header nav") && !link.closest('[role="dialog"]') && !link.closest("[data-radix-popper-content-wrapper]")) {
        link.querySelector(".ux-nav-icon")?.remove();
        link.classList.remove("ux-nav-link", "ux-active-link");
      }
    });
    document.querySelectorAll('header nav a[href^="#/"], #ux-mobile-panel a[href^="#/"], [role="dialog"] a[href^="#/"], [data-radix-popper-content-wrapper] a[href^="#/"]').forEach((link) => {
      const href = link.getAttribute("href").replace(/^#/, "").split("?")[0];
      if (!link.querySelector(".ux-nav-icon") && routeIcons[href]) {
        link.insertAdjacentHTML("afterbegin", svg(routeIcons[href]));
        link.classList.add("ux-nav-link");
      }
      link.classList.toggle("ux-active-link", href === currentRoute());
    });
  }

  function addExecutiveSummary() {
    const main = document.querySelector("main");
    if (!main || currentRoute() !== "/" || document.querySelector(".ux-summary")) return;
    const hero = main.querySelector("section");
    if (!hero) return;
    const section = document.createElement("section");
    section.className = "ux-summary ux-reveal";
    section.innerHTML = `
      <div class="ux-summary-inner">
        <div class="ux-summary-lead">
          <span class="ux-kicker">${svg("search")}Executive Summary</span>
          <h2>Проект сразу показывает ценность обновления</h2>
          <p>Короткая аналитическая выжимка делает сайт похожим на полноценный кейс: видно масштаб аудита, зоны внимания и готовность рекомендаций.</p>
        </div>
        <div class="ux-summary-grid">
          ${summaryCard("15+", "Выявлено проблем")}
          ${summaryCard("4", "Критичных зоны")}
          ${summaryCard("8", "Направлений улучшения")}
          ${summaryCard("100%", "Проведён аудит")}
          ${summaryCard("Да", "Рекомендации готовы")}
        </div>
      </div>`;
    hero.insertAdjacentElement("afterend", section);
    observeReveal(section);
    animateSummary(section);
  }

  function summaryCard(value, label) {
    const target = parseInt(value, 10);
    const attr = Number.isFinite(target) ? ` data-count="${target}"` : "";
    const suffix = value.replace(String(target), "");
    return `<div class="ux-summary-card"><div class="ux-summary-value"${attr} data-suffix="${suffix || ""}">${Number.isFinite(target) ? "0" : value}</div><div class="ux-summary-label">${label}</div></div>`;
  }

  function animateSummary(root) {
    root.querySelectorAll("[data-count]").forEach((node) => {
      const target = Number(node.dataset.count);
      const suffix = node.dataset.suffix || "";
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 900);
        node.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  let revealObserver;
  function observeReveal(node) {
    if (!("IntersectionObserver" in window)) {
      node.classList.add("ux-visible");
      return;
    }
    revealObserver ||= new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("ux-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealObserver.observe(node);
  }

  function addRevealMotion() {
    document.querySelectorAll("main section, .glass-card").forEach((node) => {
      if (!node.classList.contains("ux-reveal")) {
        node.classList.add("ux-reveal");
        observeReveal(node);
      }
    });
  }

  function addAiComparison() {
    if (currentRoute() !== "/renders" || document.querySelector(".ux-compare")) return;
    const main = document.querySelector("main");
    const container = main && main.querySelector(".container-tight");
    if (!container) return;
    const compare = document.createElement("section");
    compare.className = "ux-compare ux-reveal";
    compare.innerHTML = `
      <div class="ux-compare-head">
        <div>
          <span class="ux-kicker">${svg("sparkles")}AI-визуализация</span>
          <h3>Сравнение сценария «до / после»</h3>
        </div>
        <p>Интерактивный слой показывает идею модернизации: вместо разрозненного учебного пространства появляется управляемая, зонированная и визуально цельная аудитория.</p>
      </div>
      <div class="ux-before-after" style="--split:52%">
        <div class="ux-ba-layer ux-ba-before"><span class="ux-ba-label">До</span></div>
        <div class="ux-ba-layer ux-ba-after"><span class="ux-ba-label">После</span></div>
        <div class="ux-ba-handle"></div>
        <input type="range" min="8" max="92" value="52" aria-label="Сравнить визуализацию до и после">
      </div>
      <div class="ux-change-list">
        <div><strong>Зонирование</strong>Разделены рабочие, технические и презентационные сценарии.</div>
        <div><strong>Комфорт</strong>Свет, хранение и посадка считываются как единая система.</div>
        <div><strong>Образ</strong>Аудитория выглядит как современное проектное пространство.</div>
      </div>`;
    container.appendChild(compare);
    compare.querySelector("input").addEventListener("input", (event) => {
      compare.querySelector(".ux-before-after").style.setProperty("--split", `${event.target.value}%`);
    });
    observeReveal(compare);
  }

  function enhanceFinalLaunch() {
    if (currentRoute() !== "/conclusion") return;
    const blocks = Array.from(document.querySelectorAll(".hero-bg.text-white"));
    const target = blocks.find((node) => node.textContent.includes("Проект готов к запуску"));
    if (!target || target.dataset.uxLaunch === "ready") return;
    target.dataset.uxLaunch = "ready";
    target.classList.add("ux-launch-card");
    target.innerHTML = `
      <div class="ux-launch-content">
        <div class="flex items-start gap-4 mb-4">
          <span class="ux-nav-icon" style="width:32px;height:32px;color:white">${svg("flag")}</span>
          <div>
            <h2 class="text-2xl md:text-3xl font-bold">Проект готов к запуску</h2>
            <p class="text-white/90 leading-relaxed max-w-3xl mt-4">Все разделы собраны в единый сценарий внедрения: аудит, эргономика, закупка, визуализации и чек-лист качества. Запустите финальный сценарий, чтобы увидеть готовность проекта.</p>
          </div>
        </div>
        <div class="ux-launch-actions">
          <button class="ux-launch-primary" type="button">Запустить проект</button>
          <button class="ux-launch-secondary" type="button">Смотреть итоговый вывод</button>
        </div>
      </div>
      <div class="ux-launch-overlay" aria-live="polite">
        <button class="ux-launch-close" type="button" aria-label="Закрыть">×</button>
        <div class="ux-confetti"></div>
        <div class="ux-rocket" aria-hidden="true">🚀</div>
        <div class="ux-launch-running">
          <div class="ux-launch-status">
            <span class="ux-launch-text">Подготовка проекта...</span>
            <span class="ux-launch-percent">0%</span>
          </div>
          <div class="ux-launch-track"><div class="ux-launch-fill"></div></div>
        </div>
        <div class="ux-launch-done">Готовый проект активирован</div>
        <button class="ux-launch-reset" type="button">Проект запущен</button>
      </div>`;

    const primary = target.querySelector(".ux-launch-primary");
    const secondary = target.querySelector(".ux-launch-secondary");
    const close = target.querySelector(".ux-launch-close");
    const reset = target.querySelector(".ux-launch-reset");
    const steps = [
      [10, "Подготовка проекта..."],
      [20, "Проверка разделов..."],
      [30, "Синхронизация рекомендаций..."],
      [50, "Запуск визуализации..."],
      [70, "Проверка чек-листа..."],
      [90, "Финальная сборка..."],
      [100, "Проект готов..."]
    ];

    primary.addEventListener("click", () => {
      target.classList.remove("ux-launched");
      target.classList.add("ux-launching");
      runLaunch(target, steps);
    });
    secondary.addEventListener("click", () => {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    close.addEventListener("click", () => {
      target.classList.remove("ux-launching", "ux-launched");
      setLaunchState(target, 0, "Подготовка проекта...");
    });
    reset.addEventListener("click", () => {
      target.classList.remove("ux-launching");
      target.classList.add("ux-launched");
    });
  }

  function setLaunchState(root, percent, text) {
    root.querySelector(".ux-launch-percent").textContent = `${percent}%`;
    root.querySelector(".ux-launch-fill").style.width = `${percent}%`;
    root.querySelector(".ux-launch-text").textContent = text;
  }

  function runLaunch(root, steps) {
    steps.forEach(([percent, text], index) => {
      window.setTimeout(() => {
        setLaunchState(root, percent, text);
        if (percent === 100) {
          window.setTimeout(() => {
            root.classList.remove("ux-launching");
            root.classList.add("ux-launched");
          }, 420);
        }
      }, index * 320);
    });
  }

  function runEnhancements() {
    ensureProgress();
    ensureMobileMenu();
    updateProgress();
    decorateLinks();
    addExecutiveSummary();
    addRevealMotion();
    addAiComparison();
    enhanceFinalLaunch();
  }

  let queued = false;
  function scheduleEnhance() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      runEnhancements();
    });
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("hashchange", () => setTimeout(scheduleEnhance, 80));
  document.addEventListener("DOMContentLoaded", () => {
    runEnhancements();
    const root = document.getElementById("root");
    if (root) new MutationObserver(scheduleEnhance).observe(root, { childList: true, subtree: true });
    setTimeout(scheduleEnhance, 500);
  });
})();
