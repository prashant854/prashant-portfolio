// Interactions, ported from the Django app (core/static/core/js/main.js).
// app.js calls this after the page has been filled from the JSON.
window.initEffects = function (data) {
  "use strict";
  const labels = data.labels || {};
  const contact = data.contact || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (window.lucide) lucide.createIcons();

  /* ---------- Theme toggle ---------- */
  $("#theme-toggle")?.addEventListener("click", () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  });

  /* ---------- Mobile menu ---------- */
  const menu = $("#mobile-menu"), menuBtn = $("#menu-toggle");
  menuBtn?.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$(".mobile-link").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));

  /* ---------- Scroll: progress bar, navbar, back-to-top ---------- */
  const progress = $("#progress"), nav = $("#navbar"), toTop = $("#back-to-top");
  const onScroll = () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 || 0;
    progress.style.width = pct + "%";
    nav.classList.toggle("scrolled", h.scrollTop > 20);
    toTop.classList.toggle("show", h.scrollTop > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  const links = $$(".nav-link, .mobile-link");
  const sections = $$("main section[id]");
  if (sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("active", l.hash === "#" + e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("visible");
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Typing effect ---------- */
  const typingEl = $("#typing"), rolesData = $("#roles-data");
  if (typingEl && rolesData) {
    const roles = JSON.parse(rolesData.textContent);
    if (reduceMotion || roles.length === 1) {
      typingEl.textContent = roles[0];
    } else {
      let r = 0, i = 0, deleting = false;
      const tick = () => {
        const word = roles[r];
        typingEl.textContent = word.slice(0, i);
        if (!deleting && i === word.length) { deleting = true; return setTimeout(tick, 1800); }
        if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; }
        i += deleting ? -1 : 1;
        setTimeout(tick, deleting ? 45 : 90);
      };
      tick();
    }
  }

  /* ---------- Cursor glow & card spotlight ---------- */
  const glow = $("#cursor-glow");
  if (finePointer && !reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      if (glow) {
        glow.style.opacity = "1";
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
      }
    }, { passive: true });
    $$(".spotlight").forEach((card) => card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }));

    /* 3D tilt */
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });

    /* Magnetic buttons */
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
    });
  }

  /* ---------- Toast ---------- */
  const toast = (text, ok = true) => {
    const t = $("#toast"), icon = $("#toast-icon");
    $("#toast-text").textContent = text;
    icon.className = "grid h-7 w-7 place-items-center rounded-full " +
      (ok ? "bg-emerald-500/15 text-emerald-500" : "bg-red-500/15 text-red-500");
    icon.innerHTML = `<i data-lucide="${ok ? "check" : "x"}" class="h-4 w-4"></i>`;
    if (window.lucide) lucide.createIcons();
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 4000);
  };
  /* ---------- Contact form: no server, so open the visitor's email app ---------- */
  $("#contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const subject = encodeURIComponent(f.subject || `${labels.mailSubject || "Message from"} ${f.name}`);
    const body = encodeURIComponent(`${f.message}\n\n${f.name}\n${f.email}`);
    location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  });

  /* ---------- Split-letter heading ---------- */
  $$("[data-split]").forEach((el) => {
    if (reduceMotion) return;
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let i = 0;
    text.split(" ").forEach((word, w) => {
      if (w) el.append(" ");
      const box = document.createElement("span");
      box.className = "word";
      box.setAttribute("aria-hidden", "true");
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = "split-char";
        span.style.setProperty("--i", i++);
        span.textContent = ch;
        box.appendChild(span);
      }
      el.appendChild(box);
    });
  });

  /* ---------- Copy to clipboard ---------- */
  $$("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); toast(labels.copied || "Email copied to clipboard"); }
    catch { toast(labels.copyFailed || "Could not copy. Please copy it manually.", false); }
  }));
};
