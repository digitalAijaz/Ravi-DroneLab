/* CV renderer. One record = one Google Form response.
   List fields: one item per line. Use " | " to split an item into main text and a right-hand detail (e.g. year).
   Empty fields are hidden in a real CV; the template below shows every field with a placeholder. */
(function () {
  "use strict";

  const TEMPLATE = {
    photo: "",
    name: "[Full name, e.g. Dr. First Last]",
    role: "[Position in the group: Ph.D. Scholar / Student / Project Staff / Post-Doctoral Fellow / Alumni]",
    current_position: "[Alumni only: current job title and organization]",
    joined: "[Year joined the group]",
    email: "[Email]",
    orcid: "[ORCID iD]",
    scholar: "[Google Scholar link]",
    linkedin: "[LinkedIn link]",
    interests: "[Interest 1], [Interest 2], [Interest 3]",
    summary: "[Short profile, 2 to 3 sentences]",
    thesis: "[Ph.D. / M.Tech. thesis title] | [Year]",
    education: "[Degree, subject], [Institute] | [Year]\n[Degree, subject], [Institute] | [Year]",
    experience: "[Role], [Organisation] | [From] to [To]\n[Role], [Organisation] | [From] to [To]",
    skills: "[Skill or software 1], [Skill or software 2], [Skill or software 3]",
    // extra: optional [[section title, rows text], ...] for sections beyond the form (used for the PI).
  };

  // Current members are all in this department; alumni show their current organization instead.
  const DEPT = "Department of Electronics Engineering, IIT (ISM) Dhanbad";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lines = (s) => String(s || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const isPh = (s) => /^\[/.test(String(s).trim());
  // Placeholder text shown in grey italics so it is clear what goes where.
  const t = (s) => (isPh(s) ? `<span class="ph">${esc(s)}</span>` : esc(s));
  const link = (s) => (/^https?:\/\//.test(s) ? `<a href="${esc(s)}">${esc(s.replace(/^https?:\/\/(www\.)?/, ""))}</a>` : t(s));

  function rows(s) {
    return `<ul class="cv-rows">${lines(s).map((l) => {
      const [main, side] = l.split(" | ");
      return `<li><span class="main">${t(main)}</span>${side ? `<span class="side">${t(side)}</span>` : ""}</li>`;
    }).join("")}</ul>`;
  }
  const chips = (s) => `<div class="cv-chips">${String(s).split(/,(?![^()]*\))/).map((x) => x.trim()).filter(Boolean).map((x) => `<span>${t(x)}</span>`).join("")}</div>`;
  const sec = (title, val, body) => (String(val || "").trim() ? `<section class="cv-sec"><h2>${title}</h2>${body(val)}</section>` : "");

  function render(d) {
    const contact = [["Email", d.email], ["ORCID", d.orcid], ["Scholar", d.scholar], ["LinkedIn", d.linkedin]]
      .filter(([, v]) => v).map(([k, v]) => `<span><b>${k}</b>${link(v)}</span>`).join("");
    const photo = d.photo
      ? `<img class="cv-photo" src="${esc(d.photo)}" alt="Photo of ${esc(d.name)}">`
      : `<div class="cv-photo">Passport<br>photo<br>35 x 45 mm</div>`;
    return `
      <header class="cv-head">
        <div class="cv-head-text">
          <h1 class="cv-name">${t(d.name)}</h1>
          <p class="cv-role">${t(d.role)}</p>
          <p class="cv-org">${d.current_position ? t(d.current_position) : DEPT}</p>
          <div class="cv-contact">${contact}</div>
        </div>
        ${photo}
      </header>
      ${sec("Profile", d.summary, (v) => `<p>${t(v)}</p>`)}
      ${sec("Research interests", d.interests, chips)}
      ${sec("Thesis", d.thesis, rows)}
      ${sec("Education", d.education, rows)}
      ${sec("Experience", d.experience, rows)}
      ${(d.extra || []).map(([title, val]) => sec(title, val, rows)).join("")}
      ${sec("Technical skills", d.skills, chips)}
      <footer class="cv-foot">
        <span>Research Group of Prof. Ravi Kumar Gangwar, Department of Electronics Engineering, IIT (ISM) Dhanbad</span>
        <span>${t(d.name)}</span>
      </footer>`;
  }

  // ?id=<member> picks a record from window.CV_DATA (added later from form responses); no id shows the template.
  const id = new URLSearchParams(location.search).get("id");
  const data = (id && window.CV_DATA && window.CV_DATA[id]) || TEMPLATE;
  document.getElementById("cv").innerHTML = render(data);
  document.title = (data === TEMPLATE ? "CV template" : data.name) + " | Research Group of Prof. Ravi Kumar Gangwar";
})();
