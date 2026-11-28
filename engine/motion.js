// 宣传片共用动效。页面加载时同步调用 createMotion，所有动画都挂在同一条暂停的时间线上。
// 品牌文字读 assets/brand.js 里的 window.PROMO_BRAND；组件包往 window.PROMO_KITS 里登记自己的动效函数。
window.PROMO_KITS = window.PROMO_KITS || [];
(function () {
  const CURSOR_SVG =
    '<svg viewBox="0 0 22 26"><path d="M1 1 L1 20 L6 15.5 L9.5 24 L13 22.5 L9.6 14.3 L16 14 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const ease = "power3.out";
  const brand = Object.assign(
    { product: "产品名", team: "", title: "一句话说清产品价值。", cta: "立即体验", logo: "", accent: "" },
    window.PROMO_BRAND
  );

  function mountCursors() {
    document.querySelectorAll(".cursor[data-cursor]").forEach((el) => {
      const prefix = el.dataset.cursor;
      el.id = `${prefix}-cursor`;
      el.innerHTML = `${CURSOR_SVG}<div class="ripple" id="${prefix}-ripple"></div>`;
    });
  }

  function mountText(selector, text) {
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = text;
    });
  }

  function mountBrand(el) {
    const prefix = el.dataset.brand;
    const logo = brand.logo ? `<img class="logo" src="${brand.logo}" alt="" />` : "";
    el.innerHTML = `
      <div class="fill"></div>
      <div class="brand" id="${prefix}-brand">${logo}<div class="brand-name">${brand.product}</div></div>
      <h1 id="${prefix}-title" class="headline brand-title">${el.dataset.title || brand.title}</h1>
      <div class="cta-wrap">
        <div class="cta" id="${prefix}-cta">${brand.cta} <span style="font-size:30px">→</span>
          <div class="cursor" data-cursor="${prefix}" style="left:auto; right:20px; top:56%"></div>
        </div>
      </div>
      <p class="sub brand-sub" id="${prefix}-sub">${el.dataset.sub || ""}</p>`;
  }

  function applyAccent(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    const root = document.documentElement.style;
    root.setProperty("--accent", hex);
    root.setProperty("--accent-rgb", `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`);
    root.setProperty("--accent-soft", `color-mix(in srgb, ${hex} 10%, var(--surface-solid))`);
    root.setProperty("--accent-ink", `color-mix(in srgb, ${hex} 70%, var(--text))`);
  }

  function splitChars(selector) {
    const el = document.querySelector(selector);
    const text = el.textContent;
    el.textContent = "";
    for (const ch of text) {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = ch;
      el.appendChild(span);
    }
    return el.querySelectorAll(".ch");
  }

  window.createMotion = function (tl, options = {}) {
    if (brand.accent) applyAccent(brand.accent);
    document.querySelectorAll("[data-brand]").forEach(mountBrand);
    mountCursors();
    mountText(".team-name", options.team || brand.team);
    mountText(".product-name", brand.product);

    const enter = (targets, at, vars = {}) =>
      tl.from(targets, { opacity: 0, y: 36, duration: 0.6, ease, ...vars }, at);

    const leave = (targets, at) =>
      tl.to(targets, { opacity: 0, y: -24, duration: 0.3, ease: "power2.in" }, at);

    const typeIn = (selector, at, duration) => {
      const chars = splitChars(selector);
      tl.from(chars, { opacity: 0, duration: 0.01, stagger: duration / chars.length }, at);
    };

    const tap = (prefix, at) => {
      tl.to(`#${prefix}-cursor`, { scale: 0.85, duration: 0.08, yoyo: true, repeat: 1 }, at);
      tl.fromTo(`#${prefix}-ripple`, { scale: 0, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.5, ease: "power2.out" }, at);
    };

    const click = (prefix, arriveAt) => {
      tl.from(`#${prefix}-cursor`, { x: 260, y: 170, opacity: 0, duration: 0.55, ease: "power2.out" }, arriveAt - 0.55);
      tap(prefix, arriveAt);
    };

    const swap = (from, to, at) => {
      tl.to(from, { opacity: 0, duration: 0.12 }, at);
      tl.from(to, { opacity: 0, scale: 0.9, duration: 0.25, ease: "back.out(2)" }, at + 0.12);
    };

    const brandOutro = (prefix, at, filmEnd) => {
      enter(`#${prefix}-brand`, at + 0.1, { y: 30 });
      enter(`#${prefix}-title`, at + 0.25, { y: 40, duration: 0.8 });
      enter(`#${prefix}-cta`, at + 0.6, { y: 30 });
      enter(`#${prefix}-sub`, at + 0.85, { y: 16, duration: 0.5 });
      click(prefix, at + 1.7);
      const bgm = document.querySelector("#bgm");
      if (bgm) {
        const volume = parseFloat(bgm.dataset.volume || "1");
        tl.fromTo("#bgm", { volume }, { volume: 0, duration: 1.2 }, filmEnd - 1.2);
      }
    };

    const api = { ease, enter, leave, typeIn, tap, click, swap, brandOutro };
    for (const kit of window.PROMO_KITS) Object.assign(api, kit(tl, api));
    return api;
  };
})();
