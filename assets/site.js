(() => {
  "use strict";

  /* Contact form → Web3Forms (https://web3forms.com).
     Paste the access key from your Web3Forms form here. It's meant to be public.
     While it's empty, the Mail window stays switched off and points people to LinkedIn and X. */
  const WEB3FORMS_KEY = "e41591fe-ca07-4d07-87ac-5713f31ba610";

  // Public status label → CSS modifier. Any other status isn't shown.
  const STATUSES = { "Building": "building", "Running": "running", "Up next": "next", "Shipped": "shipped" };

  // Simple line icons (24×24, white). Fixed strings, never built from data.
  const ICONS = {
    apple: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8c-1.6-1.3-5.2-1.6-6.7 1.3C3.8 12.3 5.6 18 8.6 20.2c1.2.9 2.3.7 3.4.1 1.1.6 2.2.8 3.4-.1 3-2.2 4.8-7.9 3.3-10.9C17.2 6.4 13.6 6.7 12 8Z"/><path d="M12 8c0-2.2 1.1-3.8 3.2-4.6"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c3.5 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.5 6-11Z"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5Z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/><path d="M22 9v6"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="12" cy="3.5" r="1"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M4 16l5-6 4 4 7-9"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7Z"/></svg>',
    keys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16Z"/><path d="M14 7l3 3"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>'
  };

  const EXTRA_DOCK = [
    { href: "#writing", label: "Writing", icon: "pen", color: "#E8505B" },
    { href: "#archive", label: "2018", icon: "folder", color: "#4F8DEB" },
    { href: "#contact", label: "Contact", icon: "mail", color: "#2448C8" }
  ];

  const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  // ---------- helpers ----------

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function parseDay(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const d = new Date(value + "T00:00:00Z");
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function timeEl(day, raw) {
    const t = el("time", null, dayFormat.format(day));
    t.dateTime = raw;
    return t;
  }

  function safeHref(href) {
    if (typeof href !== "string" || !href.trim()) return null;
    if (/^#[A-Za-z][\w-]*$/.test(href)) return href;
    try {
      const url = new URL(href);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function linkText(href) {
    if (href.startsWith("#")) return "Send me a message";
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "apps.apple.com") return "Get it on the App Store";
    if ((host === "x.com" || host === "twitter.com") && url.pathname.includes("/status/")) return "Read it on X";
    return "Visit " + host;
  }

  function slugify(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";
  }

  const safeColor = (c) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : "#4E5566");
  const safeImage = (p) => (typeof p === "string" && /^assets\/[\w\-/.]+\.(png|jpe?g|webp)$/i.test(p) && !p.includes("..") ? p : "");
  const safeWord = (s, fallback) => (typeof s === "string" && /^[\w .:+()&'-]{1,40}$/.test(s) ? s : fallback);

  function iconEl(m, className) {
    const span = el("span", className || "app-icon");
    span.style.background = m.color;
    span.setAttribute("aria-hidden", "true");
    if (m.logo) {
      const img = el("img");
      img.src = m.logo;
      img.alt = "";
      span.append(img);
    } else if (ICONS[m.icon]) span.innerHTML = ICONS[m.icon];
    else if (m.icon === "x2") span.textContent = "x²";
    else span.textContent = m.short.charAt(0).toUpperCase();
    return span;
  }

  function splashEl(m) {
    const s = el("div", "splash");
    s.style.background = m.color;
    const icon = iconEl(m, "splash-icon");
    icon.style.background = "none";
    s.append(icon, el("span", null, m.short));
    return s;
  }

  function imageEl(m, eager, i) {
    const img = el("img");
    img.src = m.images[i || 0];
    img.alt = m.images.length > 1 ? m.alt + " " + ((i || 0) + 1) + " of " + m.images.length : m.alt;
    img.decoding = "async";
    if (!eager) img.loading = "lazy";
    return img;
  }

  function dots() {
    const d = el("span", "dots");
    d.setAttribute("aria-hidden", "true");
    d.append(el("i"), el("i"), el("i"));
    return d;
  }

  function titleBar(text, href) {
    const tb = el("div", "tb");
    const title = el("span", "tb-title");
    if (href) {
      const a = el("a", null, text);
      a.href = href;
      title.append(a);
    } else {
      title.textContent = text;
    }
    tb.append(dots(), title);
    return tb;
  }

  function statusEl(status) {
    const s = el("span", "status status-" + STATUSES[status]);
    const mark = el("span", "mark");
    mark.setAttribute("aria-hidden", "true");
    s.append(mark, document.createTextNode(status));
    return s;
  }

  function termEl(p) {
    const pre = el("pre", "term");
    pre.append(el("span", "p", "$ "), document.createTextNode("cat " + p.m.file + "/README\n"), document.createTextNode(p.blurb));
    return pre;
  }

  function windowTitle(p) {
    if (p.m.window === "browser") return p.m.address || p.m.short;
    if (p.m.window === "terminal") return p.m.file;
    return p.m.short;
  }

  // ---------- data ----------

  function normalize(list, media) {
    const table = (media && typeof media.projects === "object" && media.projects) || {};
    const used = new Set();
    const out = [];
    for (const p of Array.isArray(list) ? list : []) {
      if (!p || typeof p.name !== "string" || !p.name.trim()) continue;
      if (typeof p.blurb !== "string" || !p.blurb.trim()) continue;
      if (!Object.prototype.hasOwnProperty.call(STATUSES, p.status)) continue;
      const name = p.name.trim();
      const raw = Object.prototype.hasOwnProperty.call(table, name) ? table[name] : {};
      const kind = ["phone", "browser", "terminal", "note"].includes(raw.window) ? raw.window : "note";
      let slug = typeof raw.slug === "string" && /^[a-z][a-z0-9-]*$/.test(raw.slug) ? raw.slug : slugify(name);
      while (used.has(slug)) slug += "-2";
      used.add(slug);
      const short = safeWord(raw.short, name.length > 14 ? name.slice(0, 14) : name);
      out.push({
        order: Number.isFinite(raw.order) ? raw.order : 1000 + out.length,
        name,
        blurb: p.blurb.trim(),
        status: p.status,
        href: safeHref(p.link),
        updatedRaw: p.updated,
        updated: parseDay(p.updated),
        m: {
          slug,
          short,
          icon: typeof raw.icon === "string" ? raw.icon : "",
          logo: safeImage(raw.logo),
          color: safeColor(raw.color),
          window: kind,
          images: (Array.isArray(raw.images) ? raw.images : [raw.image]).map(safeImage).filter(Boolean).slice(0, 3),
          alt: typeof raw.alt === "string" && raw.alt.trim() ? raw.alt.trim() : "Screenshot of " + name,
          address: typeof raw.address === "string" && /^[\w.-]+(\/[\w./-]*)?$/.test(raw.address) ? raw.address : "",
          file: typeof raw.file === "string" && /^[\w-]+$/.test(raw.file) ? raw.file : slug,
          desk: Number.isInteger(raw.desk) && raw.desk >= 1 && raw.desk <= 3 ? raw.desk : 0,
          wide: raw.wide === true,
          framed: raw.framed === true
        }
      });
    }
    return out.sort((a, b) => a.order - b.order);
  }

  // ---------- desktop ----------

  function renderDesk(items) {
    const stage = document.getElementById("stage");
    const featured = items.filter((p) => p.m.desk).sort((a, b) => a.m.desk - b.m.desk);
    for (const p of featured) {
      const kind = p.m.window;
      const win = el("section", "win dwin dwin-" + kind + (kind === "terminal" ? " win-term" : ""));
      win.dataset.desk = String(p.m.desk);
      win.dataset.deskWin = "";
      win.setAttribute("aria-label", p.name + " (preview)");
      win.append(titleBar(windowTitle(p), "#p-" + p.m.slug));

      if (kind === "phone") {
        const body = el("div", "dwin-shotbox");
        body.append(p.m.images.length ? imageEl(p.m, true) : splashEl(p.m));
        win.append(body);
      } else if (kind === "browser") {
        const frame = el("div", "browser");
        frame.style.border = "0";
        frame.style.borderRadius = "0";
        frame.append(p.m.images.length ? imageEl(p.m, true) : splashEl(p.m));
        win.append(frame);
      } else if (kind === "terminal") {
        win.append(termEl(p));
      } else {
        const body = el("div", "pwin-body");
        body.append(iconEl(p.m, "tile"), el("p", "blurb", p.blurb));
        win.append(body);
      }
      stage.append(win);
    }
  }

  function renderDock(items) {
    const dock = document.getElementById("dock");
    dock.textContent = "";
    const entries = items.map((p) => ({ href: "#p-" + p.m.slug, label: p.m.short, m: p.m }))
      .concat(EXTRA_DOCK.map((d) => ({ href: d.href, label: d.label, m: { icon: d.icon, color: d.color, short: d.label } })));
    for (const d of entries) {
      const a = el("a");
      a.href = d.href;
      a.append(iconEl(d.m), el("span", "dock-label", d.label));
      dock.append(a);
    }
  }

  // ---------- project windows ----------

  function metaEl(p) {
    const meta = el("p", "pwin-meta");
    if (p.href) {
      const a = el("a", null, linkText(p.href));
      a.href = p.href;
      meta.append(a);
    }
    if (p.updated) {
      const span = el("span", null, "Updated ");
      span.append(timeEl(p.updated, p.updatedRaw));
      meta.append(span);
    }
    return meta;
  }

  function renderProjects(items) {
    const box = document.getElementById("proj-list");
    box.textContent = "";
    if (!items.length) {
      box.append(el("p", "note-plain", "Project updates will show up here soon."));
      return;
    }
    for (const p of items) {
      const kind = p.m.window;
      const win = el("article", "win pwin pwin-" + kind + (kind === "terminal" ? " win-term" : "") + (p.m.wide ? " is-wide" : ""));
      win.id = "p-" + p.m.slug;
      win.append(titleBar(windowTitle(p)));

      if (kind === "terminal") {
        const head = el("div", "term-head");
        head.append(el("h3", null, p.name), statusEl(p.status));
        win.append(head, termEl(p), metaEl(p));
      } else {
        const body = el("div", "pwin-body");
        let media;
        if (kind === "phone") {
          media = el("div", "phones");
          const shots = p.m.images.length ? p.m.images : [""];
          shots.forEach((_, i) => {
            const frame = el("div", "phone" + (p.m.framed && p.m.images.length ? " is-framed" : ""));
            frame.append(p.m.images.length ? imageEl(p.m, false, i) : splashEl(p.m));
            media.append(frame);
          });
          if (p.m.images.length > 1) win.classList.add("has-many");
        } else if (kind === "browser") {
          media = el("div", "browser");
          if (p.m.address) {
            const addr = el("div", "addr");
            addr.setAttribute("aria-hidden", "true");
            addr.append(el("span", null, p.m.address));
            media.append(addr);
          }
          media.append(p.m.images.length ? imageEl(p.m, false) : splashEl(p.m));
        } else {
          media = iconEl(p.m, "tile");
        }
        const text = el("div", "pwin-text");
        const head = el("div");
        head.append(el("h3", null, p.name), statusEl(p.status));
        text.append(head, el("p", "blurb", p.blurb), metaEl(p));
        body.append(media, text);
        win.append(body);
      }
      box.append(win);
    }
  }

  function setUpdated(items) {
    let latest = null;
    let raw = "";
    for (const p of items) if (p.updated && (!latest || p.updated > latest)) { latest = p.updated; raw = p.updatedRaw; }
    if (!latest) return;
    const slot = document.getElementById("updated");
    slot.textContent = dayFormat.format(latest);
    slot.dateTime = raw;
  }

  // ---------- writing (data/writing.json) ----------

  function renderWriting(list) {
    const items = (Array.isArray(list) ? list : [])
      .filter((w) => w && typeof w.title === "string" && w.title.trim() && safeHref(w.url) && !safeHref(w.url).startsWith("#") && parseDay(w.date))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    if (!items.length) return; // keep the list that's in the HTML
    const ul = document.getElementById("writing-list");
    ul.textContent = "";
    for (const w of items) {
      const li = el("li");
      const a = el("a", null, w.title.trim());
      a.href = safeHref(w.url);
      const meta = el("span", "notes-meta", (safeWord(w.kind, "Post")) + ", ");
      meta.append(timeEl(parseDay(w.date), w.date));
      li.append(a, meta);
      ul.append(li);
    }
  }

  // ---------- dragging windows on wide screens ----------

  function setupDrag() {
    const stage = document.getElementById("stage");
    const mq = window.matchMedia("(min-width: 1100px) and (pointer: fine)");
    let top = 20;
    let drag = null;

    function reset() {
      for (const w of stage.querySelectorAll(":scope > .win")) {
        w.style.left = w.style.top = w.style.right = w.style.zIndex = "";
      }
    }

    function sync() {
      stage.classList.toggle("is-draggable", mq.matches);
      for (const w of stage.querySelectorAll(":scope > .win")) w.classList.toggle("is-draggable", mq.matches);
      if (!mq.matches) reset();
    }

    stage.addEventListener("pointerdown", (e) => {
      if (!mq.matches || e.button !== 0) return;
      const win = e.target.closest(".stage > .win");
      if (!win) return;
      win.style.zIndex = String(++top);
      const bar = e.target.closest(".tb");
      if (!bar || e.target.closest("a")) return;
      const s = stage.getBoundingClientRect();
      const r = win.getBoundingClientRect();
      drag = { win, dx: e.clientX - r.left, dy: e.clientY - r.top, s, w: r.width };
      win.style.right = "auto";
      win.classList.add("is-dragging");
      bar.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    stage.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const maxX = drag.s.width - drag.w;
      const x = Math.min(Math.max(e.clientX - drag.s.left - drag.dx, 0), maxX);
      const y = Math.min(Math.max(e.clientY - drag.s.top - drag.dy, 0), drag.s.height - 48);
      drag.win.style.left = x + "px";
      drag.win.style.top = y + "px";
    });

    function end() {
      if (!drag) return;
      drag.win.classList.remove("is-dragging");
      drag = null;
    }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);

    mq.addEventListener("change", sync);
    sync();
  }

  // ---------- contact form ----------

  function setupForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    const fieldset = form.querySelector("fieldset");
    const note = document.getElementById("form-note");
    const button = document.getElementById("f-send");

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(WEB3FORMS_KEY)) {
      fieldset.disabled = true;
      note.textContent = "Mail isn't connected yet. Until then, reach me on LinkedIn or X.";
      return;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      note.classList.remove("is-error");
      if (document.getElementById("f-botcheck").checked) return;

      const name = document.getElementById("f-name").value.trim();
      const emailInput = document.getElementById("f-email");
      const email = emailInput.value.trim();
      const message = document.getElementById("f-message").value.trim();

      if (!name || !email || !message || !emailInput.checkValidity()) {
        note.classList.add("is-error");
        note.textContent = "Add your name, a valid email and a message, then press Send.";
        return;
      }

      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: "New message from ryanwoyshner.github.io",
            from_name: "Portfolio site",
            name,
            email,
            message
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          form.reset();
          note.textContent = "Sent. I'll reply by email.";
        } else {
          throw new Error(data.message || "HTTP " + res.status);
        }
      } catch {
        note.classList.add("is-error");
        note.textContent = "Couldn't send. Try again in a minute, or message me on LinkedIn.";
      } finally {
        button.disabled = false;
        button.textContent = "Send";
      }
    });
  }

  // ---------- start ----------

  const getJSON = (url) => fetch(url, { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  });

  Promise.all([getJSON("data/projects.json"), getJSON("data/media.json").catch(() => ({}))])
    .then(([projects, media]) => {
      const items = normalize(projects, media);
      renderDesk(items);
      renderDock(items);
      renderProjects(items);
      setUpdated(items);
      setupDrag();
    })
    .catch(() => {
      renderDock([]);
      const box = document.getElementById("proj-list");
      box.textContent = "";
      box.append(el("p", "note-plain", "The project list didn't load. Refresh the page to try again."));
    });

  getJSON("data/writing.json").then(renderWriting).catch(() => {});

  setupForm();
})();
