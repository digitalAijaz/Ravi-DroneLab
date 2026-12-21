/* Drone Electronics Lab site renderer. All content comes from window.SITE_DATA (built from data/*.json by build.py). */
(function () {
  "use strict";
  const D = window.SITE_DATA;
  if (!D) {
    document.getElementById("app").innerHTML =
      '<div class="container section"><div class="empty">Site data not found. Run <code>python build.py</code> first.</div></div>';
    return;
  }

  const P = D.profile;
  const L = D.dronelab;
  const U = D.uav;
  const IMG_BASE = D.images.base;

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clean = (s) => String(s == null ? "" : s)
    .replace(/\s*\[[^\]]*VERIFY[^\]]*\]/g, "")
    .replace(/\s*\([^)]*(?:source|duplicate)[^)]*\)/gi, "")
    .trim();
  const img = (path) => (/^https?:/.test(path) ? path : IMG_BASE + path);
  const highlightSelf = (a) => esc(a).replace(/(Ravi Kumar Gangwar|R\.\s?K\.\s?Gangwar|RK Gangwar|R K Gangwar)/g, "<b>$1</b>");
  const statusBadge = (s) => {
    const v = clean(s);
    if (!v) return "";
    return `<span class="badge dot ${/ongoing/i.test(v) ? "warn" : "ok"}">${esc(v)}</span>`;
  };

  const ICON = {
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    drone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 5.5h6M16.5 5.5h6"/><path d="M4.5 5.5v3.5M19.5 5.5v3.5M4.5 9h15"/><rect x="8.5" y="9" width="7" height="4.5" rx="2"/><circle cx="12" cy="16" r="1.3"/><path d="m9.5 13.5-2 5M14.5 13.5l2 5M6.5 18.5h2M15.5 18.5h2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h6M10 2v7L4.5 19A2 2 0 0 0 6.3 22h11.4a2 2 0 0 0 1.8-3L14 9V2"/><path d="M7 15h10"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  };

  const avatar = (name, src) => src
    ? `<img class="avatar" src="${esc(src)}" alt="${esc(name)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;avatar&quot;>${esc(initials(name))}</div>'">`
    : `<div class="avatar">${esc(initials(name))}</div>`;
  const initials = (n) => n.replace(/^(Dr|Prof|Mr|Ms|Mrs)\.?\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  const personIcons = (m) => {
    const a = [];
    if (m.email) a.push(`<a class="pi pi-mail" href="mailto:${esc(m.email)}" title="Email" aria-label="Email ${esc(m.name)}">${ICON.mail}</a>`);
    if (m.linkedin) a.push(`<a class="pi pi-in" href="${esc(m.linkedin)}" target="_blank" rel="noopener" title="LinkedIn" aria-label="LinkedIn profile of ${esc(m.name)}">${ICON.users}</a>`);
    if (m.cv) {
      const cv = D.cv_revision && m.cv.startsWith("cv.html?") ? `${m.cv}&v=${D.cv_revision}` : m.cv;
      a.push(`<a class="pi pi-cv" href="${esc(cv)}" title="CV" aria-label="CV of ${esc(m.name)}" aria-haspopup="dialog">${ICON.doc}</a>`);
    }
    return a.length ? `<div class="person-icons">${a.join("")}</div>` : "";
  };

  const homeFlightStage = `
    <div class="home-flight">
      <div class="home-airframe" aria-hidden="true" hidden>
        <img src="assets/images/dronelab/hero-takeoff.webp" alt="">
        <span class="home-rotor"></span>
        <span class="home-rotor home-rotor--reverse"></span>
        <span class="home-rotor home-rotor--reverse"></span>
        <span class="home-rotor"></span>
      </div>
      <a class="hero-flowchart" href="assets/images/dronelab/flight-control-telemetry.webp" aria-label="View the full flight control and telemetry diagram">
        <img src="assets/images/dronelab/flight-control-telemetry.webp" width="1608" height="520"
          alt="Pilot commands and sensor readings flow to the flight controller, which commands the motors through speed controllers and exchanges flight data with the ground station via the telemetry radio.">
        <span>View full diagram</span>
      </a>
    </div>`;

  const pageHero = (title, sub, flight) => `
    <section class="page-hero${flight ? " page-hero--flight" : ""}"><div class="container fade-in">
      <div>
        <h1>${esc(title)}</h1>
        ${sub ? `<p>${esc(sub)}</p>` : ""}
        ${flight === "pass" ? '<button class="btn btn-outline hero-drone-play" type="button" hidden>Play drone animation</button>' : ""}
      </div>
      ${flight === "departure" ? homeFlightStage : ""}
      ${flight === "pass" ? `<div class="hero-drone hero-drone--pass" aria-hidden="true">
        <img src="assets/images/dronelab/hero-quadcopter.webp" width="920" height="460" alt="">
      </div>` : ""}
    </div></section>`;

  function homeFlightMount() {
    const stage = document.querySelector(".home-flight");
    if (!stage) return;
    const airframe = stage.querySelector(".home-airframe");
    const image = airframe.querySelector("img");
    const chart = stage.querySelector(".hero-flowchart");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches || !airframe.animate) return;

    airframe.hidden = false;
    chart.hidden = true;

    const animations = [];
    const revealChart = () => {
      if (!chart.hidden) return;
      airframe.hidden = true;
      chart.hidden = false;
      animations.forEach((animation) => animation.cancel());
      if (!reduceMotion.matches) chart.animate([
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 300, easing: "ease-out" });
    };

    reduceMotion.addEventListener("change", ({ matches }) => {
      if (matches) revealChart();
    });
    image.decode().then(() => {
      if (airframe.hidden) return;
      const { left, width } = airframe.getBoundingClientRect();
      const exitX = window.innerWidth - left + width * .35;
      const exitY = -Math.max(220, stage.clientHeight);
      const duration = 3400;
      const flight = airframe.animate([
        { offset: 0, transform: "none" },
        { offset: .27, transform: "none", easing: "ease-out" },
        { offset: .61, transform: "translate(12px, -42%) rotate(-5deg)", easing: "ease-in" },
        { offset: 1, transform: `translate(${exitX}px, ${exitY}px) rotate(12deg)` },
      ], { duration, fill: "forwards" });
      animations.push(flight);

      airframe.querySelectorAll(".home-rotor").forEach((rotor) => {
        const direction = rotor.classList.contains("home-rotor--reverse") ? -1 : 1;
        animations.push(rotor.animate([
          { offset: 0, transform: "rotate(0deg)" },
          { offset: .19, transform: "rotate(0deg)", easing: "ease-in" },
          { offset: .43, transform: `rotate(${direction * 430}deg)` },
          { offset: 1, transform: `rotate(${direction * 3150}deg)` },
        ], { duration, fill: "forwards" }));
      });
      flight.addEventListener("finish", revealChart);
    }).catch(revealChart);
  }

  function droneMount() {
    const stage = document.querySelector(".hero-drone");
    if (!stage) return;
    const drone = stage.querySelector("img");
    if (!drone.animate) return;

    const button = document.querySelector(".hero-drone-play");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const poses = ["translate(-22%, 14%) rotate(-13deg) scale(.74)", "translate(13%, -17%) rotate(6deg) scale(1.02)", "var(--drone-rest)"];
    let motion;
    const play = () => {
      motion?.cancel();
      motion = drone.animate(poses.map((transform) => ({ transform })), {
        duration: 3600,
        easing: "ease-in-out",
      });
    };
    button.addEventListener("click", play);
    reduceMotion.addEventListener("change", ({ matches }) => {
      if (matches) motion?.cancel();
    });
    drone.decode().then(() => {
      button.hidden = false;
      if (!reduceMotion.matches) play();
    }).catch(() => {});
  }

  /* ---------- navigation ---------- */
  const NAV = [
    ["home", "Home"],
    ["uav", "UAV Systems"],
    ["bootcamps", "Bootcamps & Workshop"],
    ["fleet", "Fleet & Facilities"],
    ["team", "Project Team"],
    ["contact", "Contact"],
  ];
  const pageUrl = (k) => (k === "home" ? "index.html" : k + ".html");
  const PAGE = document.body.dataset.page || "home";
  const nav = document.getElementById("site-nav");
  const navLink = (item) => {
    const [k, l] = item;
    return `<a href="${pageUrl(k)}"${k === PAGE ? ' class="active" aria-current="page"' : ""}>${l}</a>`;
  };
  nav.innerHTML = NAV.map(navLink).join("");
  const toggle = document.querySelector(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  /* ---------- dark / light theme ---------- */
  const themeBtn = document.querySelector(".theme-toggle");
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const paintThemeBtn = () => {
    const dark = isDark();
    themeBtn.innerHTML = dark ? SUN : MOON;
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  themeBtn.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ================= PAGES ================= */
  const row = (x) => { const [m, side] = x.split(" | "); return `<li>${esc(m)}${side ? ` <span class="muted">· ${esc(side)}</span>` : ""}</li>`; };
  const box = (title, arr) => `<div class="card"><h3>${title}</h3><ul class="list-clean">${arr.map(row).join("")}</ul></div>`;

  function dronelab() {
    return pageHero("Drone Electronics Lab", "Department of Electronics Engineering, IIT (ISM) Dhanbad", "departure") + `
    <section class="section dl-home"><div class="container">
      <div class="dl-overview">
        <div class="card">
          <div class="dl-intro"><img src="${esc(img("assets/images/dronelab/lab-logo.png"))}" alt="Drone Electronics Lab logo"><p>${esc(L.intro)}</p></div>
          <div class="kv kv3">${L.facts.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
        </div>
        <div class="slideshow" aria-roledescription="carousel">
          ${L.slides.map((p, i) => `<figure class="slide${i ? "" : " active"}"><img src="${esc(img(p.image))}" alt="${esc(p.caption)}" ${i ? 'loading="lazy"' : ""}><figcaption>${esc(p.caption)}</figcaption></figure>`).join("")}
          <button class="ss-nav ss-prev" aria-label="Previous photo">&#8249;</button>
          <button class="ss-nav ss-next" aria-label="Next photo">&#8250;</button>
        </div>
      </div>
      <div class="dl-stats">${L.stats.map(([n, l]) => `<div class="card"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    </div></section>
    <section class="section alt"><div class="container">
      <div class="grid grid-2">
        ${box("Achievements", L.achievements)}
        <div style="display:grid;gap:24px;align-content:start">${box("Academic programmes", L.academics)}${box("Training manuals", L.manuals)}</div>
      </div>
    </div></section>
    <section class="section"><div class="container">
      <div class="grid grid-2">
        ${box("Events and outreach", L.training)}
        ${box("Drone platforms and student projects", L.platforms)}
      </div>
      <div style="margin-top:24px">${box("Antenna research for UAVs", L.research)}</div>
      <div class="btn-row" style="margin-top:24px"><a class="btn btn-solid" href="bootcamps.html">Drone Bootcamps &amp; Workshop</a><a class="btn btn-outline" href="fleet.html">Drone Fleet &amp; Facilities</a></div>
    </div></section>`;
  }

  function team() {
    const sections = [
      ["Faculty", L.faculty.map((f) => (f.name === "Prof. Ravi Kumar Gangwar"
        ? { ...f, project: "Professor, Department of Electronics Engineering", image: D.images.profile, email: P.emails[0], linkedin: P.links.linkedin, cv: P.links.cv_pdf } : f)), "Faculty", "pi"],
      ["Project Staff", [...(D.group && D.group.current_members && D.group.current_members.project_staff || []), ...L.team.staff], "Project Staff", "staff"],
      ["Interns", L.team.interns, "Intern", "intern"],
      ["Team RAVENS", L.team.nidar_team || [], "Student", "intern"],
      ["Past Interns", L.team.past_interns || [], "Intern", "past"],
      ["Former Project Staff", L.team.former, "Project Staff", "past"],
    ];
    sections.forEach((sec) => { sec[1] = sec[1].map((m) => (L.team.photos[m.name] ? { ...m, image: L.team.photos[m.name] } : m)); });
    return pageHero("Project Team", "The team of the Drone Electronics Lab.") + `
    <section class="section"><div class="container">
      ${sections.filter((x) => x[1].length).map(([title, arr, role, tone]) => `<div class="grp grp-${tone}">
        <div class="group-title"><h3>${title}</h3><span class="badge">${arr.length}</span></div>
        <div class="grid grid-3">${arr.map((m) => `<div class="card person card-hover">${avatar(m.name, m.image)}<h4>${esc(m.name)}</h4><div class="meta">${esc(m.role || role)}</div>${m.project ? `<div class="meta">${esc(m.project)}</div>` : ""}${m.joined ? `<div class="meta">Joined ${esc(m.joined)}</div>` : ""}${m.website ? `<a class="person-link" href="${esc(m.website)}" target="_blank" rel="noopener">Website ↗</a>` : ""}${personIcons(m)}</div>`).join("")}</div></div>`).join("")}
    </div></section>`;
  }

  function bootcamps() {
    return pageHero("Drone Bootcamps & Workshop", "Theoretical and practical training on all aspects of drone designing, assembling and flying, for students and armed forces across India.") + `
    <section class="section"><div class="container">
      <div class="dl-stats" style="margin-top:0">${L.stats.slice(0, 3).map(([n, l]) => `<div class="card"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
      <div class="group-title" style="margin-top:32px"><h3>Major topics covered</h3></div>
      <ul class="chips">${L.topics.map((x) => `<li class="chip">${esc(x)}</li>`).join("")}</ul>
      <div class="grid grid-3">
        ${L.bootcamps.map((b, i) => `<div class="card bc-card">
          <button class="bc-thumb" data-bc="${i}" aria-label="View ${b.photos.length} photos, ${esc(b.place)}"><img src="${esc(img(b.photos[0]))}" alt="${esc(b.type || "Drone bootcamp")}, ${esc(b.place)}" loading="lazy"><span class="bc-count">${b.photos.length} photos</span></button>
          <h4>${esc(b.place)}</h4><div class="meta">${esc(b.date)}${b.type ? ` <span class="badge">${esc(b.type)}</span>` : ""}${b.defence ? ` <span class="badge blue">Armed forces</span>` : ""}</div>
        </div>`).join("")}
      </div>
    </div></section>
    <div class="bc-viewer" role="dialog" aria-modal="true" aria-label="Photo slideshow" hidden>
      <button class="bv-close" aria-label="Close">&times;</button>
      <button class="ss-nav bv-prev" aria-label="Previous photo">&#8249;</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="ss-nav bv-next" aria-label="Next photo">&#8250;</button>
    </div>`;
  }
  function bootcampsMount() {
    const v = document.querySelector(".bc-viewer"), im = v.querySelector("img"), cap = v.querySelector("figcaption");
    let b = null, cur = 0, timer;
    const show = (n) => { cur = (n + b.photos.length) % b.photos.length; im.src = img(b.photos[cur]); im.alt = `${b.place}, photo ${cur + 1}`; cap.textContent = `${b.type || "Drone Bootcamp"}, ${b.place}, ${b.date} · ${cur + 1} / ${b.photos.length}`; };
    const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 4000); };
    const close = () => { v.hidden = true; clearInterval(timer); document.body.style.overflow = ""; };
    document.querySelectorAll(".bc-thumb").forEach((t) => (t.onclick = () => { b = L.bootcamps[+t.dataset.bc]; show(0); v.hidden = false; document.body.style.overflow = "hidden"; play(); }));
    v.querySelector(".bv-prev").onclick = () => { show(cur - 1); play(); };
    v.querySelector(".bv-next").onclick = () => { show(cur + 1); play(); };
    v.querySelector(".bv-close").onclick = close;
    v.addEventListener("click", (e) => { if (e.target === v) close(); });
    document.addEventListener("keydown", (e) => { if (v.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") { show(cur - 1); play(); } if (e.key === "ArrowRight") { show(cur + 1); play(); } });
  }

  function fleet() {
    return pageHero("Drone Fleet & Facilities", "Drones and equipment of the Drone Electronics Lab.") + `
    <section class="section"><div class="container">
      <div class="group-title"><h3>Drone fleet</h3><span class="badge">${L.fleet.length}</span></div>
      <div class="grid grid-3">
        ${L.fleet.map((f) => `<div class="card fleet-card"><div class="fleet-img">${f.images.map((p, i) => `<img src="${esc(img(p))}" alt="${esc(f.name)}" loading="lazy" class="${i ? "" : "on"}">`).join("")}</div><h4>${esc(f.name)}</h4></div>`).join("")}
      </div>
    </div></section>
    <section class="section alt"><div class="container">
      <div class="group-title"><h3>Facilities</h3></div>
      <div class="grid grid-3">
        ${L.facilities.map((f) => `<div class="card fleet-card equip-card"><div class="fleet-img"><img src="${esc(img(f.image))}" alt="${esc(f.name)}" loading="lazy" class="on"></div><h4>${esc(f.name)}</h4></div>`).join("")}
      </div>
    </div></section>`;
  }
  function fleetMount() {
    const sets = [...document.querySelectorAll(".fleet-img")].filter((s) => s.children.length > 1);
    setInterval(() => sets.forEach((s) => { const k = [...s.children], c = k.findIndex((x) => x.classList.contains("on")); k[c].classList.remove("on"); k[(c + 1) % k.length].classList.add("on"); }), 3000);
  }

  function uav() {
    return pageHero("UAV Systems", U.intro, "pass") + `
    <section class="section"><div class="container"><div class="grid grid-2">
      ${U.projects.map((p) => `<article class="card uav-card">
        <h3>${esc(p.title)}${p.status ? ` <span class="badge warn dot" style="margin-left:6px;vertical-align:middle">${esc(p.status)}</span>` : ""}</h3>
        <div class="uav-ss" aria-roledescription="carousel" aria-label="${esc(p.title)}">
          <div class="uav-slides">${p.slides.map((s, i) => `<figure class="uav-slide${i ? "" : " active"}" data-caption="${esc(s.caption)}">${s.type === "video"
            ? `<video src="${esc(img(s.src))}" ${s.poster ? `poster="${esc(img(s.poster))}"` : ""} muted playsinline preload="${i ? "none" : "metadata"}" controls aria-label="${esc(s.alt)}"></video>`
            : `<img src="${esc(img(s.src))}" alt="${esc(s.alt)}" loading="lazy">`}</figure>`).join("")}</div>
          <div class="uav-bar${p.slides.length > 1 ? "" : " single"}"><button class="ss-nav-s" data-dir="-1" aria-label="Previous">&#8249;</button><p class="uav-cap">${esc(p.slides[0].caption)}</p><span class="uav-count">1 / ${p.slides.length}</span><button class="ss-nav-s" data-dir="1" aria-label="Next">&#8250;</button></div>
        </div>
        <p class="uav-desc">${esc(p.desc)}</p>
        ${p.tags.length ? `<ul class="chips" style="margin:0">${p.tags.map((x) => `<li class="chip">${esc(x)}</li>`).join("")}</ul>` : ""}
      </article>`).join("")}
    </div></div></section>`;
  }
  function uavMount() {
    document.querySelectorAll(".uav-ss").forEach((ss) => {
      const sl = [...ss.querySelectorAll(".uav-slide")], cap = ss.querySelector(".uav-cap"), cnt = ss.querySelector(".uav-count");
      let cur = 0, timer;
      const show = (n) => {
        sl.forEach((s) => s.querySelector("video") && s.querySelector("video").pause());
        cur = (n + sl.length) % sl.length; sl.forEach((s, i) => s.classList.toggle("active", i === cur));
        cap.textContent = sl[cur].dataset.caption; cnt.textContent = `${cur + 1} / ${sl.length}`;
      };
      const play = () => { clearInterval(timer); timer = setInterval(() => { const v = sl[cur].querySelector("video"); if (v && !v.paused) return; show(cur + 1); }, 4500); };
      ss.querySelectorAll(".ss-nav-s").forEach((b) => (b.onclick = () => { show(cur + +b.dataset.dir); play(); }));
      ss.querySelectorAll("video").forEach((v) => { v.addEventListener("play", () => clearInterval(timer)); v.addEventListener("pause", play); v.addEventListener("ended", () => { show(cur + 1); play(); }); });
      play();
    });
  }

  /* ---------- slideshow mount (used by dronelab home) ---------- */
  function slideshowMount() {
    const ss = document.querySelector(".slideshow");
    if (!ss) return;
    const slides = [...ss.querySelectorAll(".slide")];
    let cur = 0, timer;
    const show = (n) => { cur = (n + slides.length) % slides.length; slides.forEach((s, i) => s.classList.toggle("active", i === cur)); };
    const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 5000); };
    ss.querySelector(".ss-prev").onclick = () => { show(cur - 1); play(); };
    ss.querySelector(".ss-next").onclick = () => { show(cur + 1); play(); };
    play();
  }

  /* ---------- footer ---------- */
  document.getElementById("footer").innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div><h4>Prof. Ravi Kumar Gangwar</h4><p>Professor<br>PI, RF & Microwave Research Group<br>and<br>PI, Drone Electronics Lab<br>Department of Electronics Engineering<br>Indian Institute of Technology (Indian School of Mines) Dhanbad<br>Dhanbad - 826004, Jharkhand, India</p></div>
        <div><h4>Quick Links</h4><ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="uav.html">UAV Systems</a></li>
          <li><a href="bootcamps.html">Bootcamps & Workshop</a></li>
          <li><a href="fleet.html">Fleet & Facilities</a></li>
          <li><a href="team.html">Project Team</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="https://digitalaijaz.github.io/Ravi" target="_blank" rel="noopener">Research Website</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom"><span class="fb-copy">&copy; <a href="https://www.linkedin.com/in/ravi-kumar-gangwar-47b9aa5/" target="_blank" rel="noopener">Prof. Ravi Kumar Gangwar</a> (${new Date().getFullYear()})</span><span class="fb-lab">Drone Electronics Lab, IIT (ISM) Dhanbad</span><span class="fb-credit">Created by <a href="https://www.linkedin.com/in/eraijaz/" target="_blank" rel="noopener">Dr. Mohd Aijaz Siddiqui</a></span></div>
    </div>`;

  /* ---------- lightbox ---------- */
  const lb = document.createElement("div");
  lb.className = "lightbox"; lb.innerHTML = "<img alt=''>";
  document.body.appendChild(lb);
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.matches(".gallery img, .img-pair img, .equip img, .slideshow img, .fleet-img img")) { lb.firstChild.src = t.src; lb.classList.add("open"); }
  });

  function cvMount() {
    const dialog = document.createElement("dialog");
    if (!dialog.showModal) return;
    dialog.className = "cv-viewer";
    dialog.setAttribute("aria-labelledby", "cv-viewer-title");
    dialog.innerHTML = `
      <div class="cvv-bar">
        <h2 id="cv-viewer-title"></h2>
        <button class="cvv-close" type="button" autofocus>Close</button>
      </div>`;
    document.body.append(dialog);

    const title = dialog.querySelector("h2");
    dialog.querySelector("button").addEventListener("click", () => dialog.close());

    document.getElementById("app").addEventListener("click", (e) => {
      const link = e.target.closest("a.pi-cv");
      if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();

      title.textContent = link.getAttribute("aria-label");
      const frame = document.createElement("iframe");
      frame.title = title.textContent;
      frame.src = link.href;
      dialog.append(frame);
      dialog.addEventListener("close", () => {
        frame.remove();
        if (!dialog.open) link.focus({ preventScroll: true });
      }, { once: true });
      dialog.showModal();
    });
  }

  /* ---------- render this page ---------- */
  function contact() {
    const phone = '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    const mail = '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
    const pin = '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
    return pageHero("Contact Us", "Get in touch with the Drone Electronics Laboratory team at IIT (ISM) Dhanbad.") + `
    <section class="section"><div class="container">
      <div class="grid grid-2">
        <div class="card contact-card">
          <p class="contact-purpose">For collaboration</p>
          <h3 class="contact-name">Prof. Ravi Kumar Gangwar</h3>
          <p class="contact-role"><strong>Professor</strong><br>Department of Electronics Engineering<br>Indian Institute of Technology (Indian School of Mines) Dhanbad<br>Dhanbad-826004, Jharkhand, India</p>
          <div class="contact-links">
            <p class="contact-row">${phone}<span><span class="contact-label">Phone</span><a href="tel:+919771457994">+91-9771457994</a></span></p>
            <p class="contact-row">${mail}<span><span class="contact-label">Email</span><a href="mailto:ravi@iitism.ac.in">ravi@iitism.ac.in</a><br><a href="mailto:ravi8331@gmail.com">ravi8331@gmail.com</a></span></p>
          </div>
        </div>

        <div class="card contact-card">
          <p class="contact-purpose">For internship opportunities</p>
          <h3 class="contact-name">Dr. Mohd Aijaz Siddiqui</h3>
          <p class="contact-role"><strong>Project Leader, MeitY SwaYaan Project</strong><br>Department of Electronics Engineering<br>Indian Institute of Technology (Indian School of Mines) Dhanbad<br>Dhanbad-826004, Jharkhand, India</p>
          <div class="contact-links">
            <p class="contact-row">${phone}<span><span class="contact-label">Phone</span><a href="tel:+919473521961">+91-9473521961</a></span></p>
            <p class="contact-row">${mail}<span><span class="contact-label">Email</span><a href="mailto:25pr0161@iitism.ac.in">25pr0161@iitism.ac.in</a><br><a href="mailto:aijaz@iisc.ac.in">aijaz@iisc.ac.in</a></span></p>
          </div>
        </div>

        <div class="card contact-card">
          <p class="contact-purpose">Visit the lab</p>
          <h3 class="contact-name">Lab Address</h3>
          <p class="contact-row" style="margin-top:10px;">
            ${pin}
            <span><strong>Drone Electronics Laboratory</strong><br>Room Number 636, Academic Complex<br>Department of Electronics Engineering<br>Indian Institute of Technology (Indian School of Mines) Dhanbad<br>Dhanbad-826004, Jharkhand, India</span>
          </p>
        </div>

        <div class="card contact-card">
          <p class="contact-purpose">Find us on map</p>
          <h3 class="contact-name">Direction to Reach</h3>
          <div class="map-frame">
            <iframe title="Drone Electronics Lab Map" loading="lazy" allowfullscreen src="https://maps.google.com/maps?q=23.811776633949968,86.44058726198027&z=17&output=embed"></iframe>
          </div>
          <a class="map-link" href="https://maps.google.com/?q=23.811776633949968,86.44058726198027" target="_blank" rel="noopener">Open in Google Maps &nearr;</a>
        </div>
      </div>
    </div></section>`;
  }
  const VIEWS = {
    home: [dronelab, slideshowMount],
    uav: [uav, uavMount], bootcamps: [bootcamps, bootcampsMount], fleet: [fleet, fleetMount], team: [team, cvMount], contact: [contact],
  };
  const [view, mount] = VIEWS[PAGE] || VIEWS.home;
  document.getElementById("app").innerHTML = view();
  homeFlightMount();
  droneMount();
  if (mount) mount();
})();
