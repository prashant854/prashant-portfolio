// Reads users/<name>.js and builds the page. You do not need to edit this to change content.
const DEFAULT_USER = "demo";

/* ---------- Safe HTML: every value from the user file is escaped ---------- */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const render = (v) => Array.isArray(v) ? v.map(render).join("") : v instanceof Safe ? v.s : v === false || v == null ? "" : escapeHtml(v);
const html = (strings, ...values) => new Safe(strings.reduce((out, s, i) => out + render(values[i - 1]) + s));

// Allow web, email, phone and relative links only (blocks "javascript:" and friends).
function url(value) {
  if (!value) return "";
  try {
    return ["http:", "https:", "mailto:", "tel:", "file:"].includes(new URL(value, location.href).protocol) ? value : "";
  } catch { return ""; }
}

const icon = (name, cls = "h-4 w-4") => html`<i data-lucide="${name}" class="${cls}"></i>`;
const newTab = (href) => /^https?:/i.test(href) && html`target="_blank" rel="noopener noreferrer"`;
const delay = (i) => html`style="--d:${i * 100}ms"`;
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
// A section shows when it exists in the user file and does not say "show": false.
const on = (section) => Boolean(section) && section.show !== false;

const head = (s) => html`<div class="section-head reveal"><span class="eyebrow">${s.eyebrow}</span><h2 class="section-title">${s.title}</h2></div>`;

const socialLinks = (data) => (data.socials || []).map((s) => url(s.url) && html`
  <a href="${url(s.url)}" ${newTab(s.url)} aria-label="${s.label}" title="${s.label}" class="social-btn">${icon(s.icon || "link", "h-[18px] w-[18px]")}</a>`);

/* ---------- Page shell ---------- */
function shell(data, sections) {
  const L = data.labels || {};
  const nav = [["home", data.hero?.navLabel || "Home"], ...sections.map((k) => [k, data[k].navLabel || data[k].eyebrow || k])];
  const square = "grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white/60 text-slate-700 transition hover:scale-105 hover:border-primary/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200";
  return html`
  <div class="grain" aria-hidden="true"></div>
  <div id="progress" class="fixed left-0 top-0 z-[60] h-[3px] w-0 bg-gradient-to-r from-primary to-secondary"></div>
  <div id="cursor-glow" class="pointer-events-none fixed z-0 hidden h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-500 md:block"></div>
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
    <div class="bg-grid absolute inset-0 opacity-[0.4] dark:opacity-[0.25]"></div>
    <div class="blob absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-primary/25 blur-3xl"></div>
    <div class="blob blob-delay absolute top-1/3 -right-40 h-[26rem] w-[26rem] rounded-full bg-secondary/20 blur-3xl"></div>
  </div>

  <header id="navbar" class="fixed inset-x-0 top-0 z-50 px-3 transition-all duration-300">
    <nav class="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6 nav-glass">
      <a href="#home" class="group flex items-center gap-2">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary font-display text-sm font-bold text-white shadow-lg shadow-primary/30 transition-transform group-hover:rotate-12">${initials(data.name)}</span>
        <span class="hidden whitespace-nowrap font-display text-lg font-semibold text-slate-900 dark:text-white sm:block">${data.name}</span>
      </a>
      <ul class="hidden items-center gap-1 whitespace-nowrap text-sm font-medium lg:flex">
        ${nav.slice(1).map(([id, label]) => html`<li><a class="nav-link" href="#${id}">${label}</a></li>`)}
      </ul>
      <div class="flex items-center gap-2">
        <button id="theme-toggle" type="button" aria-label="${L.toggleTheme || "Toggle dark mode"}" class="${square}">${icon("moon", "h-5 w-5 dark:hidden")}${icon("sun", "hidden h-5 w-5 dark:block")}</button>
        <button id="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" class="${square} lg:hidden">${icon("menu", "h-5 w-5")}</button>
      </div>
    </nav>
    <div id="mobile-menu" class="mt-2 hidden origin-top rounded-2xl p-4 nav-glass lg:hidden">
      <ul class="flex flex-col gap-1 text-base font-medium">${nav.map(([id, label]) => html`<li><a class="mobile-link" href="#${id}">${label}</a></li>`)}</ul>
    </div>
  </header>

  <main class="relative z-10">
    ${hero(data)}
    ${sections.map((k) => SECTIONS[k](data[k], data))}
  </main>

  <footer class="relative z-10 border-t border-slate-200/70 dark:border-white/10">
    <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
      <div class="text-center md:text-left">
        <a href="#home" class="font-display text-xl font-bold text-slate-900 dark:text-white">${data.name}</a>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">© ${new Date().getFullYear()} ${data.name}. ${data.footer?.text}</p>
      </div>
      <div class="flex items-center gap-2">${socialLinks(data)}</div>
    </div>
  </footer>

  <a href="#home" id="back-to-top" aria-label="Back to top" class="fixed bottom-6 right-6 z-50 grid h-12 w-12 translate-y-20 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white opacity-0 shadow-xl shadow-primary/30 transition-all duration-300 hover:-translate-y-1">${icon("arrow-up", "h-5 w-5")}</a>

  <div id="toast" role="status" class="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 translate-y-24 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-800 opacity-0 shadow-2xl transition-all duration-500 dark:border-white/10 dark:bg-slate-900 dark:text-white">
    <span id="toast-icon" class="grid h-7 w-7 place-items-center rounded-full"></span><span id="toast-text"></span>
  </div>`;
}

/* ---------- Hero ---------- */
function hero(data) {
  const h = data.hero || {};
  const primary = h.primaryButton, secondary = h.secondaryButton;
  return html`
  <section id="home" class="relative flex min-h-[100svh] items-center pt-28 pb-20">
    <div class="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div class="order-2 text-center lg:order-1 lg:text-left">
        ${h.status && html`<span class="reveal inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <span class="relative flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span></span>${h.status}</span>`}
        <p class="reveal mt-6 font-mono text-sm text-primary" ${delay(1)}>${h.greeting}</p>
        <h1 class="reveal mt-2 font-display text-5xl font-bold leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-6xl lg:text-7xl" ${delay(2)}><span data-split>${data.name}</span><span class="gradient-text">.</span></h1>
        <h2 class="reveal mt-4 min-h-[2.5rem] font-display text-2xl font-semibold sm:text-3xl" ${delay(3)}><span id="typing" class="gradient-text"></span><span class="caret">|</span></h2>
        <p class="reveal mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400 lg:mx-0" ${delay(4)}>${h.tagline}</p>
        <div class="reveal mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" ${delay(5)}>
          ${primary && html`<a href="${url(primary.href)}" ${newTab(primary.href)} class="btn-primary magnetic">${primary.label} ${icon("arrow-right")}</a>`}
          ${secondary && html`<a href="${url(secondary.href)}" ${newTab(secondary.href)} class="btn-ghost magnetic">${secondary.label}</a>`}
        </div>
        <div class="reveal mt-9 flex items-center justify-center gap-2 lg:justify-start" ${delay(6)}>${socialLinks(data)}</div>
      </div>
      <div class="reveal order-1 flex justify-center lg:order-2" ${delay(2)}>
        <div class="relative">
          <div class="spin-slow absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-primary via-secondary to-primary opacity-60 blur-2xl"></div>
          <div class="float photo-ring h-60 w-60 shadow-2xl shadow-primary/20 sm:h-80 sm:w-80 lg:h-[26rem] lg:w-[22rem]">
            ${url(h.photo)
              ? html`<img src="${url(h.photo)}" alt="${data.name}" class="h-full w-full rounded-[2.35rem] object-cover">`
              : html`<div class="grid h-full w-full place-items-center rounded-[2.35rem] bg-slate-900 font-display text-8xl font-bold text-white">${initials(data.name)}</div>`}
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- Sections ---------- */
const section = (id, content, width = "max-w-6xl") => html`<section id="${id}" class="section"><div class="mx-auto ${width} px-6">${content}</div></section>`;

const SECTIONS = {
  about(a, data) {
    return section("about", html`${head(a)}
      <div class="grid items-center gap-12 lg:grid-cols-2">
        <div class="reveal relative mx-auto w-full max-w-[18rem] sm:max-w-sm lg:max-w-md">
          <div class="absolute inset-0 rotate-3 scale-[1.02] rounded-3xl bg-gradient-to-br from-primary/40 to-secondary/40"></div>
          <div class="relative overflow-hidden rounded-3xl card-glass">
            ${url(a.photo)
              ? html`<img src="${url(a.photo)}" alt="${data.name}" loading="lazy" class="aspect-[4/5] w-full object-cover transition duration-700 hover:scale-105">`
              : html`<div class="grid aspect-[4/5] place-items-center font-display text-8xl font-bold gradient-text">${initials(data.name)}</div>`}
          </div>
        </div>
        <div class="reveal" ${delay(1)}>
          <h3 class="font-display text-3xl font-bold text-slate-900 dark:text-white">${a.heading}</h3>
          <div class="mt-5 space-y-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">${(a.paragraphs || []).map((p) => html`<p>${p}</p>`)}</div>
        </div>
      </div>`);
  },

  projects(p) {
    return section("projects", html`${head(p)}
      <div class="flex flex-wrap justify-center gap-6">
        ${(p.items || []).map((item, i) => {
          const image = url(item.image), live = url(item.live), code = url(item.github);
          return html`
          <article class="tilt glow-border group reveal flex w-full max-w-md flex-col md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] overflow-hidden rounded-3xl card-glass" ${delay(i % 3)}>
            <div class="relative aspect-[16/10] overflow-hidden">
              ${image
                ? html`<img src="${image}" alt="${item.title}" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-110">`
                : html`<div class="ph-pattern grid h-full w-full place-items-center text-white"><span class="relative grid h-16 w-16 place-items-center rounded-2xl bg-white/20 font-display text-2xl font-bold backdrop-blur">${initials(item.title)}</span></div>`}
            </div>
            <div class="flex flex-1 flex-col p-6">
              <h3 class="font-display text-xl font-semibold text-slate-900 transition group-hover:text-primary dark:text-white">${item.title}</h3>
              <p class="mt-2 flex-1 text-slate-600 dark:text-slate-400">${item.description}</p>
              <ul class="mt-4 flex flex-wrap gap-2">${(item.tags || []).map((t) => html`<li class="chip">${t}</li>`)}</ul>
              <div class="mt-5 flex items-center gap-4 text-sm font-semibold">
                ${live && html`<a href="${live}" ${newTab(live)} class="inline-flex items-center gap-1 text-primary hover:underline">${icon("external-link")} ${p.liveLabel || "Live"}</a>`}
                ${code && html`<a href="${code}" ${newTab(code)} class="inline-flex items-center gap-1 text-slate-500 hover:text-primary">${icon("github")} ${p.codeLabel || "Code"}</a>`}
              </div>
            </div>
          </article>`;
        })}
      </div>`);
  },

  contact(c, data) {
    const L = data.labels || {}, f = c.form;
    const card = (name, label, value, href) => value && html`
      <${new Safe(href ? "a" : "div")} ${href && html`href="${href}"`} class="contact-card group"><span class="icon-box">${icon(name, "h-5 w-5")}</span><div class="min-w-0"><p class="text-xs text-slate-500">${label}</p><p class="break-all font-semibold text-slate-900 dark:text-white">${value}</p></div></${new Safe(href ? "a" : "div")}>`;
    const field = (name, label, placeholder, type, extra = "") => html`
      <label class="field ${extra}"><span>${label}</span><input type="${type}" name="${name}" placeholder="${placeholder}" ${type !== "text" || name === "name" ? "required" : ""}></label>`;
    return section("contact", html`${head(c)}
      <div class="grid gap-8 ${f && c.email && "lg:grid-cols-[0.8fr_1.2fr]"}">
        <div class="reveal min-w-0 space-y-4">
          <p class="text-lg leading-relaxed text-slate-600 dark:text-slate-400">${c.text}</p>
          ${card("mail", L.email || "Email", c.email, c.email && `mailto:${c.email}`)}
          ${c.email && html`<button type="button" data-copy="${c.email}" class="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-primary">${icon("copy")} ${L.copyEmail || "Copy email address"}</button>`}
          ${card("phone", L.phone || "Phone", c.phone, c.phone && `tel:${c.phone.replace(/[^+\d]/g, "")}`)}
          ${card("map-pin", L.location || "Location", c.location)}
        </div>
        ${f && c.email && html`
        <form id="contact-form" class="reveal rounded-3xl p-6 sm:p-8 card-glass" ${delay(1)}>
          <div class="grid gap-5 sm:grid-cols-2">
            ${field("name", f.name, f.namePlaceholder, "text")}
            ${field("email", f.email, f.emailPlaceholder, "email")}
            ${field("subject", f.subject, f.subjectPlaceholder, "text", "sm:col-span-2")}
            <label class="field sm:col-span-2"><span>${f.message}</span><textarea name="message" rows="5" required placeholder="${f.messagePlaceholder}"></textarea></label>
          </div>
          <button type="submit" class="btn-primary mt-6 w-full justify-center py-4 sm:w-auto">${f.button} ${icon("send")}</button>
          <p class="mt-3 text-sm text-slate-500">${f.note}</p>
        </form>`}
      </div>`);
  },
};

/* ---------- Load ---------- */
function build(data) {
  document.title = data.seo?.title || data.name || "Portfolio";
  document.querySelector('meta[name="description"]').content = data.seo?.description || "";

  for (const key of ["primary", "secondary"]) {
    const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(data.theme?.[key] || "");
    if (hex) document.documentElement.style.setProperty(`--${key}`, hex.slice(1).map((h) => parseInt(h, 16)).join(" "));
  }
  // The visitor's own choice wins over the default in the user file.
  if (!localStorage.getItem("theme")) {
    const mode = data.theme?.mode || "dark";
    const dark = mode === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : mode !== "light";
    document.documentElement.classList.toggle("dark", dark);
  }

  // index.html carries the default person's icons; other users get their own initials.
  if ((new URLSearchParams(location.search).get("user") || DEFAULT_USER) !== DEFAULT_USER) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${data.theme?.primary || "#6366f1"}"/><text x="32" y="43" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700" font-size="28">${escapeHtml(initials(data.name))}</text></svg>`;
    document.querySelectorAll('link[rel="icon"]').forEach((l) => l.remove());
    document.head.append(Object.assign(document.createElement("link"), { rel: "icon", href: `data:image/svg+xml,${encodeURIComponent(svg)}` }));
  }

  const sections = Object.keys(SECTIONS).filter((key) => on(data[key]));
  document.getElementById("app").innerHTML = shell(data, sections);

  const roles = data.hero?.roles?.length ? data.hero.roles : [""];
  document.getElementById("roles-data").textContent = JSON.stringify(roles);
  window.initEffects(data);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

// The content is loaded with a <script> tag because that also works when index.html
// is opened by double-click, where browsers do not allow reading .json files.
function loadUser(user) {
  return new Promise((resolve, reject) => {
    // Only simple names, so ?user= cannot point at other files.
    if (!/^[a-z0-9_-]+$/i.test(user)) return reject(new Error("User names may use letters, numbers, - and _ only."));
    const script = document.createElement("script");
    script.src = `users/${user}.js`;
    script.onload = () => window.PORTFOLIO
      ? resolve(window.PORTFOLIO)
      : reject(new Error(`users/${user}.js has a mistake in it. Check for a missing comma or quote.`));
    script.onerror = () => reject(new Error(`There is no file users/${user}.js.`));
    document.head.append(script);
  });
}

async function start() {
  const user = new URLSearchParams(location.search).get("user") || DEFAULT_USER;
  try {
    build(await loadUser(user));
  } catch (error) {
    console.error(error);
    document.getElementById("app").innerHTML = html`<div role="alert" class="mx-auto mt-24 max-w-xl px-6"><h1 class="font-display text-2xl font-bold">The portfolio could not be loaded</h1><p class="mt-3">${error.message}</p></div>`;
  }
}

start();
