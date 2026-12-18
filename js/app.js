(() => {
  "use strict";

  const CONFIG = window.APP_CONFIG || { name: "Bookwise", tagline: "" };
  const COURSES = window.COURSES || [];
  const SCHOOLS = window.SCHOOLS || [];
  const CURRICULUM = window.CURRICULUM || {};
  const Auth = window.Auth;
  const APP = document.getElementById("app");
  const MODAL = document.getElementById("modal-root");
  const KEYS = { active: "cbt.active.v1", history: "cbt.history.v1", topics: "cbt.topics.v1", pace: "cbt.pace.v1" };
  // Timer speed chosen on the instructions page (multiplies the exam time).
  const PACES = [
    { id: "relaxed", label: "Relaxed", factor: 1.5, note: "1.5× time" },
    { id: "standard", label: "Exam pace", factor: 1, note: "Real time" },
    { id: "fast", label: "Fast", factor: 0.75, note: "0.75× time" },
    { id: "sprint", label: "Sprint", factor: 0.5, note: "Half time" },
  ];
  const paceById = (id) => PACES.find((p) => p.id === id) || PACES[1];
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const LOW_TIME_MS = 5 * 60 * 1000;

  // Question banks from data/questions/*.js replace the questions listed in courses.js.
  const BANK = window.QUESTION_BANK || {};
  COURSES.forEach((c) => { if (BANK[c.id]) c.questions = BANK[c.id]; });

  // Give every question a stable id so saved progress survives reloads.
  COURSES.forEach((c) => c.questions.forEach((q, i) => { q.id = q.id || `${c.id}-${i + 1}`; }));

  // Study notes from data/notes/*.js, one entry per topic: { topic, body (Markdown) }.
  const NOTES = window.NOTES || {};

  // ---------- helpers ----------

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const courseById = (id) => COURSES.find((c) => c.id === id);
  const questionById = (course, id) => course.questions.find((q) => q.id === id);
  // Display order of a question's options in an attempt (answers are stored as original indexes).
  const orderOf = (s, q) => (s.orders && s.orders[q.id]) || q.options.map((_, i) => i);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fmtTime(ms) {
    const t = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    const p = (n) => String(n).padStart(2, "0");
    return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
  }

  function fmtDate(ts) {
    return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  function grade(pct) {
    if (pct >= 70) return "A";
    if (pct >= 60) return "B";
    if (pct >= 50) return "C";
    if (pct >= 45) return "D";
    if (pct >= 40) return "E";
    return "F";
  }

  // KaTeX loads after the app is on screen; until then maths shows as plain text.
  const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist";
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadMath() {
    loadScript(`${KATEX}/katex.min.js`)
      .then(() => loadScript(`${KATEX}/contrib/auto-render.min.js`))
      .then(() => renderMath(APP))
      .catch(() => { /* offline on first visit: plain-text maths */ });
  }

  function renderMath(el) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
    });
  }

  const icon = {
    clock: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    calc: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };

  // ---------- notes: a small Markdown reader ----------
  // Supports ## and ### headings, paragraphs, **bold**, *italic*, "-" and "1." lists, | tables |,
  // $$ display maths $$, \( inline maths \), and boxes written as "> [!TYPE] Title" (types below).
  // An ANSWERS box is folded away until the student taps it.

  const BOXES = { DEF: "Definition", KEY: "Key idea", EXAMPLE: "Worked example", TIP: "Tip", MISTAKE: "Common mistake", EXAM: "Exam focus", ANSWERS: "Answers" };

  // Bold and italic outside maths; maths is left for KaTeX.
  function inline(text) {
    return text.split(/(\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\))/)
      .map((part, i) => (i % 2 ? esc(part) : esc(part).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")))
      .join("");
  }

  function md(src) {
    const lines = src.replace(/\r/g, "").split("\n");
    const out = [];
    let para = [];
    const flush = () => {
      if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
      para = [];
    };
    const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const listItem = (t) => t.match(/^([-*]|\d+\.)\s+(.*)$/);

    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (!t) { flush(); continue; }

      if (t.startsWith("$$")) {
        flush();
        const buf = [t];
        let closed = t.length > 2 && t.endsWith("$$");
        while (!closed && i + 1 < lines.length) {
          const n = lines[++i].trim();
          buf.push(n);
          closed = n.endsWith("$$");
        }
        out.push(`<div class="math-block">${esc(buf.join("\n"))}</div>`);
        continue;
      }

      const h = t.match(/^(#{2,3})\s+(.*)$/);
      if (h) {
        flush();
        out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
        continue;
      }

      if (t.startsWith(">")) {
        flush();
        const buf = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) buf.push(lines[i++].trim().replace(/^>\s?/, ""));
        i--;
        const m = buf[0].match(/^\[!(\w+)\]\s*(.*)$/);
        const type = m && BOXES[m[1]] ? m[1] : "TIP";
        const title = m ? m[2] : "";
        const body = md((m ? buf.slice(1) : buf).join("\n"));
        if (type === "ANSWERS") {
          out.push(`<details class="box box-answers"><summary>${inline(title || "Show answers")}</summary>${body}</details>`);
        } else {
          out.push(`<aside class="box box-${type.toLowerCase()}"><span class="box-kind">${BOXES[type]}</span>${title ? `<strong class="box-title">${inline(title)}</strong>` : ""}${body}</aside>`);
        }
        continue;
      }

      if (t.startsWith("|")) {
        flush();
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
        i--;
        const head = cells(rows[0]);
        const body = rows.slice(1).filter((r) => !/^\|?\s*:?-{2,}/.test(r.trim()));
        out.push(`<div class="table-wrap"><table>
          <thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>
          <tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>`);
        continue;
      }

      const first = listItem(t);
      if (first) {
        flush();
        const ordered = /\d/.test(first[1]);
        const items = [];
        while (i < lines.length) {
          const line = lines[i];
          const m = listItem(line.trim());
          if (m && /\d/.test(m[1]) === ordered) items.push(m[2]);
          else if (line.trim() && /^\s/.test(line) && items.length) items[items.length - 1] += ` ${line.trim()}`;
          else break;
          i++;
        }
        i--;
        const tag = ordered ? "ol" : "ul";
        out.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
        continue;
      }

      para.push(t);
    }
    flush();
    return out.join("\n");
  }

  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const notesOf = (course) => NOTES[course.id] || [];
  const readMinutes = (note) => Math.max(1, Math.round(note.body.split(/\s+/).length / 200));

  // ---------- state ----------

  let session = store.get(KEYS.active, null); // the exam in progress (saved on every change)
  // Drop a saved exam whose course or questions no longer exist (e.g. after the question bank changed).
  if (session) {
    const c = courseById(session.courseId);
    if (!c || !session.qids.every((id) => questionById(c, id))) {
      session = null;
      store.remove(KEYS.active);
    }
  }
  let lastResult = null;
  let reviewFilter = "all";
  let navOpen = false;
  let timerId = null;
  let installPrompt = null;
  let calcExpr = "";
  let pendingStart = null; // { courseId, mode, topics, pace } while the "discard unfinished exam?" modal is open
  let user = Auth.cachedUser();       // { id, email, name } or null when signed out
  let profile = Auth.cachedProfile(); // { fullName, school, programme, level } once onboarding is done
  let onb = null;                     // onboarding answers so far: { step, school, programme, level }

  const saveSession = () => store.set(KEYS.active, session);

  const schoolById = (id) => SCHOOLS.find((s) => s.id === id);
  const programmeOf = (p) => (p && schoolById(p.school) ? schoolById(p.school).programmes.find((x) => x.id === p.programme) : null);
  const firstName = () => ((profile && profile.fullName) || (user && user.name) || "").trim().split(/\s+/)[0] || "there";
  // Go to a page, re-rendering it when we're already there (hashchange doesn't fire then).
  const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

  // ---------- routing ----------
  // Signed out:
  // #/welcome         welcome screen
  // #/signup          create an account
  // #/signin          sign in
  // #/forgot          request a password reset email
  // Signed in:
  // #/new-password    set a new password (opened from the reset email)
  // #/onboarding      pick school, programme and level (first sign-in, or to change them)
  // #/account         account details and sign out
  // #/                home
  // #/course/<id>     instructions
  // #/notes/<id>      list of a course's study notes
  // #/notes/<id>/<topic-slug>  one topic's notes
  // #/exam            exam in progress
  // #/results         result of the last exam

  function route() {
    stopTimer();
    closeModal();
    const hash = location.hash || "#/";
    const parts = hash.slice(2).split("/");
    const page = parts[0];

    if (!user) {
      if (page === "welcome") return renderWelcome();
      if (page === "signup") return renderSignUp();
      if (page === "signin") return renderSignIn();
      if (page === "forgot") return renderForgot();
      return location.replace("#/welcome");
    }
    if (page === "new-password") return renderNewPassword();
    if (!programmeOf(profile)) return page === "onboarding" ? renderOnboarding() : location.replace("#/onboarding");
    if (["welcome", "signup", "signin", "forgot"].includes(page)) return location.replace("#/");
    if (page === "onboarding") return renderOnboarding();
    if (page === "account") return renderAccount();

    if (parts[0] === "course" && courseById(parts[1])) return renderIntro(courseById(parts[1]));
    if (parts[0] === "notes" && courseById(parts[1])) {
      const course = courseById(parts[1]);
      if (!parts[2]) return renderNotesIndex(course);
      const note = notesOf(course).find((n) => slug(n.topic) === parts[2]);
      return note ? renderNote(course, note) : location.replace(`#/notes/${course.id}`);
    }
    if (parts[0] === "exam" && session && courseById(session.courseId)) return renderExam();
    if (parts[0] === "results" && lastResult) return renderResults();
    if (hash !== "#/") return location.replace("#/");
    renderHome();
  }

  function show(html) {
    APP.innerHTML = html;
    renderMath(APP);
  }

  function topbar(right = "") {
    return `
      <header class="topbar">
        <a class="brand" href="#/">
          <img src="./icons/mark.svg" alt="" width="36" height="36">
          <span><strong>${esc(CONFIG.name)}</strong><small>${esc(brandLine())}</small></span>
        </a>
        <div class="topbar-right">
          ${right}
          ${user ? `<a class="avatar" href="#/account" aria-label="Your account" title="Your account">${esc(initials())}</a>` : ""}
        </div>
      </header>`;
  }

  // Under the logo: the student's school and programme once known, otherwise the tagline.
  const brandLine = () => {
    const prog = programmeOf(profile);
    return prog ? `${schoolById(profile.school).short} · ${prog.name}` : CONFIG.tagline || "";
  };

  const initials = () => {
    const words = ((profile && profile.fullName) || (user && user.name) || (user && user.email) || "?").trim().split(/\s+/);
    return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
  };

  // ---------- welcome, sign up, sign in ----------

  function authPage(inner, extraClass = "") {
    return `
      <main class="auth ${extraClass}">
        <a class="auth-brand" href="#/welcome">
          <img src="./icons/mark.svg" alt="" width="40" height="40">
          <strong>${esc(CONFIG.name)}</strong>
        </a>
        ${inner}
        ${Auth.live ? "" : '<p class="demo-note">Demo mode: accounts are saved on this device only.</p>'}
      </main>`;
  }

  const field = (name, label, type, attrs = "") => `
    <label class="field">
      <span class="field-label">${label}</span>
      ${type === "password"
        ? `<span class="pw"><input name="${name}" type="password" ${attrs}><button type="button" class="pw-toggle" data-action="toggle-pw" aria-label="Show password">Show</button></span>`
        : `<input name="${name}" type="${type}" ${attrs}>`}
    </label>`;

  const formError = (form, msg) => {
    const el = form.querySelector(".form-error");
    el.textContent = msg;
    el.hidden = !msg;
  };

  const guestLink = `<button type="button" class="guest-link" data-action="guest">Skip for now and look around ${icon.right}</button>`;

  // Made-up students for guest mode, so the app looks the way a signed-in student sees it.
  const GUEST_NAMES = ["Amina Yusuf", "Tunde Bakare", "Chiamaka Okafor", "Ibrahim Musa", "Zainab Abdullahi", "Emeka Nwosu", "Halima Sani", "David Adeyemi", "Fatima Bello", "Samuel Danjuma"];

  function startGuest() {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const school = SCHOOLS[0];
    user = Auth.guest({ fullName: pick(GUEST_NAMES), school: school.id, programme: pick(school.programmes).id, level: 100 });
    profile = Auth.cachedProfile();
    onb = null;
    go("#/");
  }

  function renderWelcome() {
    show(authPage(`
      <section class="auth-hero">
        ${pitch(true)}
      </section>
      <div class="auth-actions">
        <a class="btn btn-primary btn-lg btn-block" href="#/signup">Create a free account</a>
        <a class="btn btn-ghost btn-lg btn-block" href="#/signin">I already have an account</a>
        ${guestLink}
      </div>`, "auth-welcome"));
  }

  function renderSignUp() {
    show(authPage(`
      <form class="auth-card" data-form="signup" novalidate>
        <h1>Create your account</h1>
        <p class="muted">It takes less than a minute.</p>
        ${field("name", "Full name", "text", 'autocomplete="name" maxlength="80" required')}
        ${field("email", "Email", "email", 'autocomplete="email" inputmode="email" required')}
        ${field("password", "Password", "password", 'autocomplete="new-password" minlength="8" required')}
        <small class="field-hint">At least 8 characters.</small>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Create account</button>
        <p class="auth-switch">Already have an account? <a href="#/signin">Sign in</a></p>
        ${guestLink}
      </form>`));
  }

  function renderSignIn() {
    show(authPage(`
      <form class="auth-card" data-form="signin" novalidate>
        <h1>Welcome back</h1>
        <p class="muted">Sign in to continue studying.</p>
        ${field("email", "Email", "email", 'autocomplete="email" inputmode="email" required')}
        ${field("password", "Password", "password", 'autocomplete="current-password" required')}
        <a class="field-link" href="#/forgot">Forgot your password?</a>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Sign in</button>
        <p class="auth-switch">New here? <a href="#/signup">Create an account</a></p>
        ${guestLink}
      </form>`));
  }

  function renderForgot() {
    show(authPage(`
      <form class="auth-card" data-form="forgot" novalidate>
        <h1>Reset your password</h1>
        <p class="muted">Enter the email you signed up with and we'll send you a link to choose a new password.</p>
        ${field("email", "Email", "email", 'autocomplete="email" inputmode="email" required')}
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Send reset link</button>
        <p class="auth-switch"><a href="#/signin">Back to sign in</a></p>
      </form>`));
  }

  function renderNewPassword() {
    show(authPage(`
      <form class="auth-card" data-form="new-password" novalidate>
        <h1>Choose a new password</h1>
        ${field("password", "New password", "password", 'autocomplete="new-password" minlength="8" required')}
        ${field("confirm", "Type it again", "password", 'autocomplete="new-password" required')}
        <small class="field-hint">At least 8 characters.</small>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Save new password</button>
      </form>`));
  }

  // A screen that just tells the student what happens next (e.g. "check your email").
  function renderNotice(title, text, action) {
    show(authPage(`
      <section class="auth-card">
        <h1>${title}</h1>
        <p class="muted">${text}</p>
        ${action}
      </section>`));
  }

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function checkForm(kind, v) {
    if (kind === "signup" && (v.name || "").trim().length < 2) return "Please enter your full name.";
    if (["signup", "signin", "forgot"].includes(kind) && !EMAIL.test((v.email || "").trim())) return "Please enter a valid email address.";
    if (["signup", "new-password"].includes(kind) && (v.password || "").length < 8) return "Your password needs at least 8 characters.";
    if (kind === "signin" && !v.password) return "Please enter your password.";
    if (kind === "new-password" && v.password !== v.confirm) return "The two passwords don't match.";
    return "";
  }

  async function submitForm(kind, v) {
    if (kind === "signup") {
      const res = await Auth.signUp({ name: v.name.trim(), email: v.email, password: v.password });
      if (res.needsConfirmation) {
        return renderNotice("Check your email",
          `We've sent a link to <strong>${esc(v.email.trim())}</strong>. Tap it to confirm your account, then sign in.`,
          '<a class="btn btn-primary btn-lg btn-block" href="#/signin">Go to sign in</a>');
      }
      user = res.user;
      profile = null;
      onb = null;
      return go("#/onboarding");
    }
    if (kind === "signin") {
      user = await Auth.signIn({ email: v.email, password: v.password });
      profile = Auth.cachedProfile();
      return go("#/");
    }
    if (kind === "forgot") {
      await Auth.resetPassword(v.email);
      return renderNotice("Check your email",
        `If an account exists for <strong>${esc(v.email.trim())}</strong>, we've sent a link to reset your password.`,
        '<a class="btn btn-ghost btn-lg btn-block" href="#/signin">Back to sign in</a>');
    }
    if (kind === "new-password") {
      await Auth.updatePassword(v.password);
      return renderNotice("Password changed", "Your new password is saved.",
        '<a class="btn btn-primary btn-lg btn-block" href="#/">Continue</a>');
    }
  }

  // ---------- onboarding ----------

  const choice = (name, value, title, sub, checked) => `
    <label class="choice">
      <input type="radio" name="${name}" value="${esc(value)}" ${checked ? "checked" : ""}>
      <span><strong>${esc(title)}</strong>${sub ? `<small>${esc(sub)}</small>` : ""}</span>
    </label>`;

  function renderOnboarding() {
    if (!onb) {
      onb = {
        step: 1,
        school: (profile && profile.school) || (SCHOOLS.length === 1 ? SCHOOLS[0].id : ""),
        programme: (profile && profile.programme) || "",
        level: (profile && profile.level) || 0,
      };
    }
    const school = schoolById(onb.school);
    const prog = programmeOf(onb);
    let body = "";
    let ready = false;

    if (onb.step === 1) {
      ready = Boolean(school);
      body = `
        <h1>Welcome, ${esc(firstName())}! Which school are you in?</h1>
        <p class="muted">We'll show you the courses for your school.</p>
        <div class="choices">
          ${SCHOOLS.map((s) => choice("school", s.id, s.short, `${s.name}, ${s.city}`, s.id === onb.school)).join("")}
          <div class="choice disabled"><span><strong>More schools</strong><small>Coming soon</small></span></div>
        </div>`;
    } else if (onb.step === 2) {
      ready = Boolean(prog);
      const faculties = [...new Set(school.programmes.map((p) => p.faculty))];
      body = `
        <h1>What are you studying?</h1>
        <p class="muted">Pick your degree programme at ${esc(school.short)}.</p>
        ${school.programmes.length > 8 ? `<input class="choice-search" type="search" placeholder="Search programmes" aria-label="Search programmes" data-search="programme">` : ""}
        <div class="choices">
          ${faculties.map((f) => `
            <div class="choice-group">
              <h2>Faculty of ${esc(f)}</h2>
              ${school.programmes.filter((p) => p.faculty === f).map((p) => choice("programme", p.id, p.name, `${p.years}-year degree`, p.id === onb.programme)).join("")}
            </div>`).join("")}
          <div class="choice disabled"><span><strong>Other faculties</strong><small>Coming soon</small></span></div>
        </div>`;
    } else if (onb.step === 3) {
      ready = Boolean(onb.level);
      const levels = Array.from({ length: prog.years }, (_, i) => (i + 1) * 100);
      body = `
        <h1>What level are you in?</h1>
        <p class="muted">${esc(prog.name)}. You can change this any time from your account.</p>
        <div class="choices levels">
          ${levels.map((l) => choice("level", l, `${l}`, "Level", l === onb.level)).join("")}
        </div>`;
    } else {
      show(authPage(`
        <section class="auth-card onb-done">
          <span class="onb-check" aria-hidden="true">✓</span>
          <h1>You're all set, ${esc(firstName())}!</h1>
          <dl class="account-list">
            <div><dt>School</dt><dd>${esc(school.short)}</dd></div>
            <div><dt>Programme</dt><dd>${esc(prog.name)}</dd></div>
            <div><dt>Level</dt><dd>${onb.level} Level</dd></div>
          </dl>
          <button class="btn btn-primary btn-lg btn-block" data-action="onb-finish">Start studying ${icon.right}</button>
        </section>`));
      return;
    }

    show(authPage(`
      <section class="auth-card onb">
        <div class="onb-progress">
          <span>Step ${onb.step} of 3</span>
          <div class="progress"><span style="width:${(onb.step / 3) * 100}%"></span></div>
        </div>
        ${body}
        <p class="form-error" role="alert" hidden></p>
        <div class="onb-actions">
          ${onb.step > 1 ? `<button class="btn btn-ghost" data-action="onb-back">${icon.left} Back</button>` : "<span></span>"}
          <button class="btn btn-primary" data-action="onb-next" ${ready ? "" : "disabled"}>${onb.step === 3 ? "Finish" : "Continue"} ${icon.right}</button>
        </div>
      </section>`));
    window.scrollTo({ top: 0 });
  }

  async function onboardingNext(btn) {
    if (onb.step < 3) {
      onb.step += 1;
      return renderOnboarding();
    }
    btn.disabled = true;
    try {
      profile = await Auth.saveProfile({
        fullName: (profile && profile.fullName) || user.name || "",
        school: onb.school,
        programme: onb.programme,
        level: onb.level,
      });
      onb.step = 4;
      renderOnboarding();
    } catch (err) {
      formError(btn.closest(".auth-card"), err.message);
      btn.disabled = false;
    }
  }

  // ---------- account ----------

  function renderAccount() {
    const school = schoolById(profile.school);
    show(`
      ${topbar()}
      <main class="container narrow">
        <a class="back-link" href="#/">${icon.left} Home</a>
        <section class="sheet">
          <span class="sheet-code">Your account</span>
          <h1>${esc(profile.fullName || user.name || "Student")}</h1>
          <p class="muted">${user.guest ? "Guest: you're looking around without an account." : esc(user.email)}</p>
          <dl class="account-list">
            <div><dt>School</dt><dd>${esc(school.short)} · ${esc(school.name)}</dd></div>
            <div><dt>Programme</dt><dd>${esc(programmeOf(profile).name)}</dd></div>
            <div><dt>Level</dt><dd>${profile.level} Level</dd></div>
          </dl>
          <div class="account-actions">
            <button class="btn btn-ghost" data-action="edit-profile">Change study details</button>
            <button class="btn btn-danger" data-action="sign-out">${user.guest ? "Leave guest mode" : "Sign out"}</button>
          </div>
          ${Auth.live ? "" : '<p class="demo-note">Demo mode: accounts are saved on this device only.</p>'}
        </section>
      </main>
    `);
  }

  // ---------- rotating headline (home and welcome) ----------
  // Each message shows for a few seconds. The dots under it show the countdown and let students jump
  // to a message. It pauses while hovered or focused, and stays still for people who turn off
  // animations in their phone settings.

  // Small line drawings for the welcome screen, one per message. Colours come from CSS classes
  // (see "Illustrations" in styles.css) so they follow light and dark mode.
  const ART = {
    understand: `
      <circle class="bg" cx="120" cy="96" r="74"/>
      <path class="pg" d="M120 140C100 128 74 126 50 131V77C74 72 100 74 120 88Z"/>
      <path class="pg" d="M120 140C140 128 166 126 190 131V77C166 72 140 74 120 88Z"/>
      <path class="faint" d="M64 92C80 89 96 90 108 96M64 106C80 103 96 104 108 110M132 96C144 90 160 89 176 92M132 110C144 104 160 103 176 106"/>
      <g class="a-rise">
        <circle class="mk" cx="120" cy="44" r="16"/>
        <path class="ln" d="M113 66H127M115 72H125"/>
      </g>
      <path class="ln a-pop d2" d="M120 16V8M97 25L91 19M143 25L149 19M90 46H82M150 46H158"/>`,
    why: `
      <circle class="bg" cx="120" cy="96" r="74"/>
      <path class="pg" d="M44 46h86a12 12 0 0 1 12 12v42a12 12 0 0 1-12 12H76l-18 16v-16H44a12 12 0 0 1-12-12V58a12 12 0 0 1 12-12z"/>
      <text class="qmark" x="87" y="96" text-anchor="middle">?</text>
      <g class="a-pop d2">
        <path class="gr" d="M118 84h70a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12h-8v16l-18-16h-44a12 12 0 0 1-12-12V96a12 12 0 0 1 12-12z"/>
        <path class="tick a-draw d4" style="--len:44" d="M138 113l11 11l22-22"/>
      </g>`,
    exam: `
      <circle class="bg" cx="120" cy="96" r="74"/>
      <rect class="pg" x="50" y="40" width="140" height="98" rx="10"/>
      <path class="pg" d="M36 138h168l-10 14H46z"/>
      <rect class="bar" x="66" y="60" width="86" height="13" rx="6.5"/>
      <rect class="gr a-grow d2" x="66" y="82" width="86" height="13" rx="6.5"/>
      <rect class="bar" x="66" y="104" width="86" height="13" rx="6.5"/>
      <circle class="mk" cx="182" cy="52" r="22"/>
      <path class="ln a-spin" d="M182 52V38"/>
      <path class="ln" d="M182 52h9"/>`,
    field: `
      <circle class="bg" cx="120" cy="96" r="74"/>
      <rect class="pg" x="72" y="134" width="96" height="16" rx="3"/>
      <rect class="gr outline" x="80" y="118" width="80" height="16" rx="3"/>
      <path class="ln a-draw" style="--len:80" d="M120 118C120 96 118 74 122 46"/>
      <path class="gr outline a-pop d3" d="M120 88C100 86 90 74 92 62C106 62 118 72 120 88Z"/>
      <path class="gr outline a-pop d4" d="M121 70C138 70 150 58 150 44C136 44 124 54 121 70Z"/>
      <path class="mk a-pop d5" d="M172 30l4 10l10 4l-10 4l-4 10l-4-10l-10-4l10-4z"/>`,
    offline: `
      <circle class="bg" cx="120" cy="96" r="74"/>
      <rect class="pg" x="90" y="26" width="64" height="126" rx="12"/>
      <path class="ln" d="M114 38h16"/>
      <path class="faint" d="M102 58h40M102 70h40M102 82h26"/>
      <rect class="gr" x="102" y="96" width="40" height="32" rx="4"/>
      <g class="a-pop d2">
        <path class="ln" d="M40 74a36 36 0 0 1 44 0M48 84a22 22 0 0 1 28 0"/>
        <circle class="dot" cx="62" cy="95" r="4"/>
      </g>
      <path class="ln slash a-draw d4" style="--len:58" d="M42 104L82 62"/>
      <g class="a-pop d5">
        <circle class="mk" cx="160" cy="128" r="16"/>
        <path class="ln" d="M153 128l5 5l9-10"/>
      </g>`,
  };

  const PITCHES = [
    { art: "understand", title: "Understand it. <em>Then</em> ace it.", text: "Notes that explain the why, with worked examples, exam tips and the mistakes to avoid." },
    { art: "why", title: "Know <em>why</em>, not just what.", text: "Practice mode explains every answer, so each question teaches you something." },
    { art: "exam", title: "Sit the exam <em>before</em> the exam.", text: "Timed CBT papers in the exam-hall layout, marked instantly with full corrections." },
    { art: "field", title: "Grow into your <em>field</em>.", text: "Go past the syllabus and build the understanding your career will need." },
    { art: "offline", title: "Study <em>anywhere</em>, even offline.", text: "Install once. Your notes and practice keep working without data." },
  ];

  // withArt: show each message's illustration and the tagline above its headline (welcome screen).
  const pitch = (withArt = false) => `
    <div class="pitch ${withArt ? "with-art" : ""}" data-pitch>
      <div class="pitch-slides">
        ${PITCHES.map((p, i) => `
          <div class="pitch-slide ${i ? "" : "active"}" ${i ? 'aria-hidden="true"' : ""}>
            ${withArt ? `
              <svg class="art" viewBox="0 0 240 180" aria-hidden="true">${ART[p.art]}</svg>
              <span class="kicker">${esc(CONFIG.tagline || "")}</span>` : ""}
            <h1>${p.title}</h1>
            <p class="lede">${p.text}</p>
          </div>`).join("")}
      </div>
      <div class="pitch-dots">
        ${PITCHES.map((_, i) => `<button class="pitch-dot ${i ? "" : "active"}" data-action="pitch" data-index="${i}" aria-label="Show message ${i + 1} of ${PITCHES.length}"></button>`).join("")}
      </div>
    </div>`;

  function showPitch(i) {
    const box = document.querySelector("[data-pitch]");
    if (!box) return;
    box.querySelectorAll(".pitch-slide").forEach((s, n) => {
      s.classList.toggle("active", n === i);
      s.toggleAttribute("aria-hidden", n !== i);
    });
    box.querySelectorAll(".pitch-dot").forEach((d, n) => d.classList.toggle("active", n === i));
  }

  // The active dot's countdown bar is a CSS animation; when it finishes, move to the next message.
  document.addEventListener("animationend", (e) => {
    if (!e.target.matches(".pitch-dot.active")) return;
    showPitch((Number(e.target.dataset.index) + 1) % PITCHES.length);
  });

  // ---------- home ----------

  function renderHome() {
    const history = store.get(KEYS.history, []);
    const activeCourse = session && courseById(session.courseId);

    let resume = "";
    if (activeCourse) {
      const left = session.endsAt ? `${fmtTime(session.endsAt - Date.now())} left` : "Practice mode";
      const answered = Object.keys(session.answers).length;
      resume = `
        <section class="banner">
          <div>
            <strong>Unfinished ${esc(activeCourse.code)} exam</strong>
            <span>${answered} of ${session.qids.length} answered · ${left}</span>
          </div>
          <div class="banner-actions">
            <button class="btn btn-ghost" data-action="discard">Discard</button>
            <button class="btn btn-primary" data-action="resume">Resume</button>
          </div>
        </section>`;
    }

    const recent = history.slice(0, 5).map((h) => {
      const c = courseById(h.courseId);
      const pct = Math.round((h.score / h.total) * 100);
      return `
        <tr>
          <td class="recent-code">${esc(c ? c.code : h.courseId)}</td>
          <td class="recent-meta">${h.mode === "practice" ? "Practice" : "Exam"} · ${fmtDate(h.finishedAt)}</td>
          <td class="recent-score ${pct >= 50 ? "pass" : "fail"}">${pct}%</td>
        </tr>`;
    }).join("");

    show(`
      ${topbar(`<button class="btn btn-ghost btn-sm ${installPrompt ? "" : "hidden"}" id="install-btn" data-action="install">Install app</button>`)}
      <main class="container">
        ${resume}
        <section class="hero">
          <span class="kicker">Hi ${esc(firstName())} · ${esc(programmeOf(profile).name)}, ${profile.level} Level</span>
          ${pitch()}
        </section>

        ${myCourses()}

        ${recent ? `
          <section>
            <div class="section-head"><h2>Recent attempts</h2><span>Last ${Math.min(history.length, 5)}</span></div>
            <table class="recent"><tbody>${recent}</tbody></table>
          </section>` : ""}
      </main>
      <footer class="footer">Questions are for practice only. Always cross-check with your lecture notes.</footer>
    `);
  }

  // The student's own courses for their programme and level (data/curriculum.js), by semester,
  // then any other ready courses under "More practice".
  function myCourses() {
    const terms = (CURRICULUM[profile.programme] || {})[profile.level];
    const allCourses = (title, list) => `
      <section>
        <div class="section-head"><h2>${title}</h2><span>${list.filter((c) => c.questions.length).length} of ${list.length} ready</span></div>
        <ol class="course-list">${list.map(courseRow).join("")}</ol>
      </section>`;
    if (!terms) return allCourses("Courses", COURSES);

    const linked = new Set(terms.flat().map((x) => x.course).filter(Boolean));
    const ready = (x) => x.course && courseById(x.course) && courseById(x.course).questions.length;
    const semester = (name, list) => `
      <h3 class="semester-head">${name}</h3>
      <ol class="course-list">${list.map(curriculumRow).join("")}</ol>`;
    const others = COURSES.filter((c) => !linked.has(c.id) && c.questions.length);

    return `
      <section>
        <div class="section-head"><h2>Your courses</h2><span>${terms.flat().filter(ready).length} of ${terms.flat().length} ready</span></div>
        ${semester("First semester", terms[0])}
        ${terms[1] && terms[1].length ? semester("Second semester", terms[1]) : ""}
      </section>
      ${others.length ? allCourses("More practice", others) : ""}`;
  }

  const spacedCode = (code) => code.replace(/^([A-Z]+)(\d)/, "$1 $2");

  function curriculumRow(x) {
    const c = x.course && courseById(x.course);
    const extra = x.status === "E" ? " · Elective" : "";
    if (!c || !c.questions.length) {
      return `
        <li>
          <div class="course-row disabled" aria-disabled="true">
            <span class="course-code">${esc(spacedCode(x.code))}</span>
            <span class="course-title">${esc(x.title)}</span>
            <span class="course-meta">${x.units ? `${x.units} unit${x.units === 1 ? "" : "s"} · ` : ""}Coming soon${extra}</span>
            <span class="course-go"></span>
          </div>
        </li>`;
    }
    const perAttempt = Math.min(c.questionsPerAttempt || c.questions.length, c.questions.length);
    return `
      <li>
        <a class="course-row" href="#/course/${esc(c.id)}">
          <span class="course-code">${esc(spacedCode(x.code))}</span>
          <span class="course-title">${esc(x.title)}</span>
          <span class="course-meta">${perAttempt} Qs · ${c.duration} min${extra}</span>
          <span class="course-go" aria-hidden="true">→</span>
        </a>
      </li>`;
  }

  function courseRow(c) {
    const count = c.questions.length;
    if (!count) {
      return `
        <li>
          <div class="course-row disabled" aria-disabled="true">
            <span class="course-code">${esc(c.code)}</span>
            <span class="course-title">${esc(c.title)}</span>
            <span class="course-meta">In preparation</span>
            <span class="course-go"></span>
          </div>
        </li>`;
    }
    const perAttempt = Math.min(c.questionsPerAttempt || count, count);
    return `
      <li>
        <a class="course-row" href="#/course/${esc(c.id)}">
          <span class="course-code">${esc(c.code)}</span>
          <span class="course-title">${esc(c.title)}</span>
          <span class="course-meta">${perAttempt} Qs · ${c.duration} min</span>
          <span class="course-go" aria-hidden="true">→</span>
        </a>
      </li>`;
  }

  // ---------- instructions ----------

  const topicsOf = (course) => [...new Set(course.questions.map((q) => q.topic).filter(Boolean))];
  // Every topic in course order, including ones that only have notes so far.
  const allTopicsOf = (course) => [...new Set([...topicsOf(course), ...notesOf(course).map((n) => n.topic)])];

  // Which questions an attempt draws from, how many, and how long it lasts.
  // A smaller paper keeps the same time per question as the full exam; pace then scales the time.
  function attemptPlan(course, topics, pace = PACES[1]) {
    const pool = topics ? course.questions.filter((q) => topics.includes(q.topic)) : course.questions;
    const cap = course.questionsPerAttempt || Infinity;
    const n = Math.min(cap, pool.length);
    const fullN = Math.min(cap, course.questions.length);
    const base = n === fullN ? course.duration : (course.duration * n) / fullN;
    const minutes = Math.max(1, Math.ceil(base * pace.factor));
    return { pool, n, minutes };
  }

  const selectedMode = () => document.querySelector("input[name=mode]:checked")?.value || "exam";
  const selectedPace = () => paceById(document.querySelector("input[name=pace]:checked")?.value);

  // Ticked topics on the instructions page, or null when every topic is ticked (or there are none).
  function selectedTopics(course) {
    const all = topicsOf(course);
    if (!all.length) return null;
    const ticked = [...document.querySelectorAll("input[name=topic]:checked")].map((i) => i.value);
    return ticked.length === all.length ? null : ticked;
  }

  function updateIntro(course) {
    const topics = selectedTopics(course);
    const pace = selectedPace();
    const timed = selectedMode() === "exam";
    const plan = attemptPlan(course, topics, pace);
    document.getElementById("stat-questions").textContent = plan.n;
    document.getElementById("stat-time").textContent = timed ? plan.minutes : "—";
    document.getElementById("stat-time-unit").textContent = timed ? " min" : " untimed";
    document.getElementById("pace-picker").classList.toggle("hidden", !timed);
    store.set(KEYS.pace, pace.id);
    document.querySelector("[data-action=start]").disabled = plan.n === 0;
    const toggle = document.querySelector("[data-action=toggle-topics]");
    if (toggle) toggle.textContent = topics ? "Select all" : "Clear all";
    const hint = document.getElementById("topic-hint");
    if (hint) hint.textContent = plan.n ? `${plan.pool.length} questions available from your topics.` : "Tick at least one topic to begin.";
    const saved = store.get(KEYS.topics, {});
    saved[course.id] = topics || topicsOf(course);
    store.set(KEYS.topics, saved);
  }

  function renderIntro(course) {
    const count = course.questions.length;
    if (!count) return location.replace("#/");
    const topics = topicsOf(course);
    const saved = (store.get(KEYS.topics, {})[course.id] || []).filter((t) => topics.includes(t));
    const ticked = new Set(saved.length ? saved : topics);
    const countIn = (t) => course.questions.filter((q) => q.topic === t).length;

    show(`
      ${topbar()}
      <main class="container narrow">
        <a class="back-link" href="#/">${icon.left} All courses</a>
        <section class="sheet" data-course="${esc(course.id)}">
          <span class="sheet-code">${esc(course.code)}</span>
          <h1>${esc(course.title)}</h1>

          ${notesOf(course).length ? `
            <a class="notes-link" href="#/notes/${esc(course.id)}">
              <span><strong>Study notes</strong><small>${notesOf(course).length} of ${allTopicsOf(course).length} topics ready</small></span>
              ${icon.right}
            </a>` : ""}

          <dl class="sheet-stats">
            <div><dt>Questions</dt><dd id="stat-questions"></dd></div>
            <div><dt>Time allowed</dt><dd><span id="stat-time"></span><small id="stat-time-unit"> min</small></dd></div>
            <div><dt>Question bank</dt><dd>${count}</dd></div>
          </dl>

          ${topics.length ? `
            <section class="topic-picker" aria-labelledby="topics-label">
              <div class="topic-picker-head">
                <h2 id="topics-label">Topics you've studied</h2>
                <button type="button" class="link-btn" data-action="toggle-topics">Clear all</button>
              </div>
              <ul>
                ${topics.map((t) => `
                  <li>
                    <label class="topic">
                      <input type="checkbox" name="topic" value="${esc(t)}" ${ticked.has(t) ? "checked" : ""}>
                      <span class="topic-name">${esc(t)}</span>
                      <span class="topic-count">${countIn(t)}</span>
                    </label>
                  </li>`).join("")}
              </ul>
              <p class="topic-hint" id="topic-hint"></p>
            </section>` : ""}

          <fieldset class="mode-picker">
            <legend>Mode</legend>
            <label class="mode">
              <input type="radio" name="mode" value="exam" checked>
              <span><strong>Exam mode</strong><small>Timed. You see your score and corrections at the end, like the real CBT.</small></span>
            </label>
            <label class="mode">
              <input type="radio" name="mode" value="practice">
              <span><strong>Practice mode</strong><small>No timer. See the correct answer and explanation after each question.</small></span>
            </label>
          </fieldset>

          <fieldset class="pace-picker" id="pace-picker">
            <legend>Pace</legend>
            <div class="paces">
              ${PACES.map((p) => `
                <label class="pace">
                  <input type="radio" name="pace" value="${p.id}" ${p.id === paceById(store.get(KEYS.pace, "standard")).id ? "checked" : ""}>
                  <strong>${p.label}</strong>
                  <small>${p.note}</small>
                </label>`).join("")}
            </div>
          </fieldset>

          <section class="instructions">
            <h2>Instructions to candidates</h2>
            <ol>
              <li>Pick one option for each question. You can change your answer before submitting.</li>
              <li>Use the answer sheet to jump to any question. Flag questions you want to come back to.</li>
              <li>In exam mode, your answers are submitted automatically when time runs out.</li>
              <li>Keyboard: <kbd>A</kbd>–<kbd>D</kbd> choose, <kbd>N</kbd> next, <kbd>P</kbd> previous, <kbd>F</kbd> flag, <kbd>S</kbd> submit.</li>
            </ol>
          </section>

          <button class="btn btn-primary btn-lg btn-block" data-action="start" data-id="${esc(course.id)}">Begin exam ${icon.right}</button>
        </section>
      </main>
    `);
    updateIntro(course);
    window.scrollTo({ top: 0 });
  }

  // ---------- notes ----------

  function renderNotesIndex(course) {
    const rows = allTopicsOf(course).map((t, i) => {
      const note = notesOf(course).find((n) => n.topic === t);
      const no = String(i + 1).padStart(2, "0");
      if (!note) {
        return `
          <li>
            <div class="course-row disabled" aria-disabled="true">
              <span class="course-code">${no}</span>
              <span class="course-title">${esc(t)}</span>
              <span class="course-meta">Coming soon</span>
              <span class="course-go"></span>
            </div>
          </li>`;
      }
      return `
        <li>
          <a class="course-row" href="#/notes/${esc(course.id)}/${slug(t)}">
            <span class="course-code">${no}</span>
            <span class="course-title">${esc(t)}</span>
            <span class="course-meta">${readMinutes(note)} min read</span>
            <span class="course-go" aria-hidden="true">→</span>
          </a>
        </li>`;
    }).join("");

    show(`
      ${topbar()}
      <main class="container narrow">
        <a class="back-link" href="#/course/${esc(course.id)}">${icon.left} ${esc(course.code)}</a>
        <section class="notes-head">
          <span class="sheet-code">${esc(course.code)} · Study notes</span>
          <h1>${esc(course.title)}</h1>
          <p class="lede">Read a topic, then practise its questions straight away.</p>
        </section>
        <ol class="course-list">${rows}</ol>
      </main>
    `);
    window.scrollTo({ top: 0 });
  }

  function renderNote(course, note) {
    const ready = notesOf(course);
    const at = ready.indexOf(note);
    const prev = ready[at - 1];
    const next = ready[at + 1];
    const topicNo = allTopicsOf(course).indexOf(note.topic) + 1;
    const questions = course.questions.filter((q) => q.topic === note.topic).length;
    const pageLink = (n, dir) => `
      <a class="note-page ${dir}" href="#/notes/${esc(course.id)}/${slug(n.topic)}">
        <small>${dir === "prev" ? "Previous topic" : "Next topic"}</small>
        <span>${esc(n.topic)}</span>
      </a>`;

    show(`
      ${topbar()}
      <main class="container narrow">
        <a class="back-link" href="#/notes/${esc(course.id)}">${icon.left} All ${esc(course.code)} notes</a>
        <article class="note">
          <header class="note-head">
            <span class="sheet-code">${esc(course.code)} · Topic ${topicNo}</span>
            <h1>${esc(note.topic)}</h1>
            <div class="note-meta-row">
              <p class="note-meta">${readMinutes(note)} min read</p>
              <a class="note-pdf" href="./pdfs/${esc(course.id)}/${slug(note.topic)}.pdf" download="${esc(course.code)} - ${esc(note.topic)}.pdf">${icon.download} Download PDF</a>
            </div>
          </header>
          <div class="note-body">${md(note.body)}</div>
        </article>

        ${questions ? `
          <section class="banner note-practise">
            <div>
              <strong>Ready to test yourself?</strong>
              <span>${questions} question${questions === 1 ? "" : "s"} on this topic</span>
            </div>
            <div class="banner-actions">
              <button class="btn btn-primary" data-action="practise-topic" data-id="${esc(course.id)}" data-topic="${esc(note.topic)}">Practise this topic ${icon.right}</button>
            </div>
          </section>` : ""}

        <nav class="note-pager" aria-label="Other topics">
          ${prev ? pageLink(prev, "prev") : "<span></span>"}
          ${next ? pageLink(next, "next") : ""}
        </nav>
      </main>
    `);
    window.scrollTo({ top: 0 });
  }

  function startExam(course, mode, topics = null, pace = PACES[1]) {
    const plan = attemptPlan(course, topics, pace);
    if (!plan.n) return;
    const picked = shuffle(plan.pool).slice(0, plan.n);
    const now = Date.now();
    session = {
      courseId: course.id,
      mode,
      topics,        // null = all topics
      pace: pace.id,
      qids: picked.map((q) => q.id),
      // Shuffle options each attempt; set fixedOrder: true on a question to keep its order
      // (e.g. when an option says "All of the above").
      orders: Object.fromEntries(picked.map((q) => {
        const idx = q.options.map((_, i) => i);
        return [q.id, q.fixedOrder ? idx : shuffle(idx)];
      })),
      answers: {},   // qid -> original option index
      flagged: [],   // qids
      current: 0,
      startedAt: now,
      endsAt: mode === "exam" ? now + plan.minutes * 60 * 1000 : null,
    };
    saveSession();
    navOpen = false;
    location.hash = "#/exam";
  }

  // ---------- exam ----------

  function renderExam() {
    const course = courseById(session.courseId);
    if (session.endsAt && Date.now() >= session.endsAt) return finishExam(true);

    const total = session.qids.length;
    const idx = session.current;
    const q = questionById(course, session.qids[idx]);
    const chosen = session.answers[q.id];
    const practice = session.mode === "practice";
    const revealed = practice && chosen !== undefined;
    const flagged = session.flagged.includes(q.id);
    const answeredCount = Object.keys(session.answers).length;

    const order = orderOf(session, q);
    const options = order.map((i, pos) => {
      const cls = ["option"];
      if (chosen === i) cls.push("selected");
      if (revealed && i === q.answer) cls.push("correct");
      if (revealed && chosen === i && i !== q.answer) cls.push("wrong");
      return `
        <button class="${cls.join(" ")}" role="radio" aria-checked="${chosen === i}" data-action="answer" data-index="${i}" ${revealed ? "disabled" : ""}>
          <span class="opt-letter">${LETTERS[pos]}</span>
          <span class="opt-text">${q.options[i]}</span>
        </button>`;
    }).join("");

    const feedback = revealed ? `
      <div class="feedback ${chosen === q.answer ? "ok" : "bad"}">
        <strong>${chosen === q.answer ? "Correct!" : `Wrong. The answer is ${LETTERS[order.indexOf(q.answer)]}.`}</strong>
        ${q.explanation ? `<p>${q.explanation}</p>` : ""}
      </div>` : "";

    const grid = session.qids.map((id, i) => {
      const cls = ["nav-btn"];
      if (session.answers[id] !== undefined) cls.push("answered");
      if (session.flagged.includes(id)) cls.push("flagged");
      if (i === idx) cls.push("current");
      return `<button class="${cls.join(" ")}" data-action="goto" data-index="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`;
    }).join("");

    show(`
      <div class="exam">
        <header class="exam-bar">
          <div class="exam-course">
            <strong>${esc(course.code)}</strong>
            <span>${practice ? "Practice mode" : "Exam mode"}</span>
          </div>
          ${practice
            ? `<div class="timer muted">${icon.clock}<span>Untimed</span></div>`
            : `<div class="timer" id="timer" role="timer" aria-live="off">${icon.clock}<span id="timer-text">${fmtTime(session.endsAt - Date.now())}</span></div>`}
          <div class="exam-tools">
            <button class="icon-btn" data-action="calc" aria-label="Calculator" title="Calculator">${icon.calc}</button>
            <button class="btn btn-danger btn-sm" data-action="submit">Submit</button>
          </div>
        </header>

        <div class="exam-body">
          <main class="question-panel">
            <div class="q-meta">
              <span class="q-count">Question <strong>${String(idx + 1).padStart(2, "0")}</strong> / ${String(total).padStart(2, "0")}</span>
              <button class="flag-btn ${flagged ? "on" : ""}" data-action="flag" aria-pressed="${flagged}">${icon.flag}<span>${flagged ? "Flagged" : "Flag"}</span></button>
            </div>
            <div class="progress"><span style="width:${(answeredCount / total) * 100}%"></span></div>

            <div class="q-text">${q.q}</div>
            ${q.image ? `<img class="q-image" src="${esc(q.image)}" alt="Diagram for question ${idx + 1}">` : ""}

            <div class="options" role="radiogroup" aria-label="Options">${options}</div>
            ${feedback}

            <div class="q-actions">
              <button class="btn btn-ghost" data-action="prev" ${idx === 0 ? "disabled" : ""}>${icon.left}<span>Previous</span></button>
              <button class="btn btn-ghost grid-toggle" data-action="toggle-nav">${icon.grid}<span>${answeredCount}/${total}</span></button>
              ${idx === total - 1
                ? `<button class="btn btn-primary" data-action="submit"><span>Finish</span></button>`
                : `<button class="btn btn-primary" data-action="next"><span>Next</span>${icon.right}</button>`}
            </div>
          </main>

          <div class="nav-backdrop ${navOpen ? "open" : ""}" data-action="toggle-nav"></div>
          <aside class="navigator ${navOpen ? "open" : ""}" aria-label="Question navigator">
            <div class="nav-head">
              <strong>Answer sheet</strong>
              <span>${answeredCount}/${total} answered</span>
              <button class="icon-btn nav-close" data-action="toggle-nav" aria-label="Close">${icon.close}</button>
            </div>
            <div class="nav-grid">${grid}</div>
            <ul class="legend">
              <li><span class="swatch answered"></span>Answered</li>
              <li><span class="swatch flagged"></span>Flagged</li>
              <li><span class="swatch"></span>Not answered</li>
            </ul>
            <button class="btn btn-danger btn-block" data-action="submit">Submit exam</button>
          </aside>
        </div>
      </div>
    `);

    if (session.endsAt) startTimer();
  }

  function startTimer() {
    stopTimer();
    const tick = () => {
      const left = session.endsAt - Date.now();
      const el = document.getElementById("timer");
      const text = document.getElementById("timer-text");
      if (!el) return stopTimer();
      text.textContent = fmtTime(left);
      el.classList.toggle("low", left <= LOW_TIME_MS);
      if (left <= 0) finishExam(true);
    };
    tick();
    timerId = setInterval(tick, 1000);
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function goTo(i) {
    session.current = Math.max(0, Math.min(session.qids.length - 1, i));
    saveSession();
    renderExam();
    document.querySelector(".question-panel")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }

  function answer(i) {
    const course = courseById(session.courseId);
    const q = questionById(course, session.qids[session.current]);
    if (i >= q.options.length) return;
    if (session.mode === "practice" && session.answers[q.id] !== undefined) return;
    session.answers[q.id] = i;
    saveSession();
    renderExam();
  }

  function toggleFlag() {
    const id = session.qids[session.current];
    session.flagged = session.flagged.includes(id) ? session.flagged.filter((f) => f !== id) : [...session.flagged, id];
    saveSession();
    renderExam();
  }

  function confirmSubmit() {
    const total = session.qids.length;
    const answered = Object.keys(session.answers).length;
    const unanswered = total - answered;
    const flagged = session.flagged.length;
    openModal(`
      <h2>Submit exam?</h2>
      <ul class="submit-summary">
        <li><span>Answered</span><strong>${answered}</strong></li>
        <li><span>Not answered</span><strong class="${unanswered ? "warn" : ""}">${unanswered}</strong></li>
        <li><span>Flagged</span><strong>${flagged}</strong></li>
      </ul>
      <p class="muted">${unanswered ? "Unanswered questions are marked wrong. " : ""}You can't change your answers after submitting.</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-action="close-modal">Go back</button>
        <button class="btn btn-danger" data-action="confirm-submit">Submit</button>
      </div>
    `);
  }

  function finishExam(timeUp = false) {
    stopTimer();
    const course = courseById(session.courseId);
    const score = session.qids.filter((id) => session.answers[id] === questionById(course, id).answer).length;
    const finishedAt = Math.min(Date.now(), session.endsAt || Infinity);

    lastResult = { ...session, score, total: session.qids.length, finishedAt, timeUp };
    const history = store.get(KEYS.history, []);
    history.unshift({ courseId: course.id, mode: session.mode, score, total: lastResult.total, finishedAt });
    store.set(KEYS.history, history.slice(0, 50));

    session = null;
    store.remove(KEYS.active);
    reviewFilter = "all";
    closeModal();
    location.replace("#/results");
  }

  // ---------- results ----------

  function renderResults() {
    const r = lastResult;
    const course = courseById(r.courseId);
    const pct = Math.round((r.score / r.total) * 100);
    const unanswered = r.qids.filter((id) => r.answers[id] === undefined).length;
    const wrong = r.total - r.score - unanswered;

    const statusOf = (id) => {
      const a = r.answers[id];
      if (a === undefined) return "unanswered";
      return a === questionById(course, id).answer ? "correct" : "wrong";
    };

    const items = r.qids.map((id, i) => ({ id, i, status: statusOf(id) }))
      .filter((it) => reviewFilter === "all" || it.status === reviewFilter)
      .map(({ id, i, status }) => {
        const q = questionById(course, id);
        const a = r.answers[id];
        const opts = orderOf(r, q).map((oi, pos) => {
          const cls = ["review-opt"];
          if (oi === q.answer) cls.push("correct");
          if (oi === a && oi !== q.answer) cls.push("wrong");
          const tag = oi === q.answer ? "Correct answer" : oi === a ? "Your answer" : "";
          return `<li class="${cls.join(" ")}"><span class="opt-letter">${LETTERS[pos]}</span><span class="opt-text">${q.options[oi]}</span>${tag ? `<em>${tag}</em>` : ""}</li>`;
        }).join("");
        const label = { correct: "Correct", wrong: "Wrong", unanswered: "Not answered" }[status];
        return `
          <li class="review-item ${status}">
            <div class="review-head">
              <span>Question ${i + 1}${q.topic ? `<small>${esc(q.topic)}</small>` : ""}</span>
              <span class="status ${status}">${label}</span>
            </div>
            <div class="q-text">${q.q}</div>
            ${q.image ? `<img class="q-image" src="${esc(q.image)}" alt="Diagram for question ${i + 1}">` : ""}
            <ul class="review-opts">${opts}</ul>
            ${q.explanation ? `<div class="explanation"><strong>Explanation</strong><p>${q.explanation}</p></div>` : ""}
          </li>`;
      }).join("");

    const tab = (key, label, n) =>
      `<button class="tab ${reviewFilter === key ? "active" : ""}" data-action="filter" data-filter="${key}">${label} <span>${n}</span></button>`;

    show(`
      ${topbar()}
      <main class="container narrow">
        <section class="result-head">
          <span class="kicker">${esc(course.code)} · ${r.mode === "practice" ? "Practice" : "Exam"}${r.topics ? ` · ${r.topics.length} topic${r.topics.length === 1 ? "" : "s"}` : ""}${r.mode === "exam" && r.pace && r.pace !== "standard" ? ` · ${paceById(r.pace).label} pace` : ""} · ${fmtDate(r.finishedAt)}</span>
          <div class="result-score">
            <div class="big">${pct}<span>%</span></div>
            <div class="grade-mark" aria-label="Grade ${grade(pct)}">
              <svg viewBox="0 0 104 92" aria-hidden="true"><path d="M60 8C30 4 6 22 8 48c2 24 28 38 54 34 24-4 38-22 34-44C92 18 72 6 48 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
              <span>${grade(pct)}</span>
            </div>
          </div>
          <p class="verdict">${pct >= 50 ? "Well done" : "Keep practising"}: ${r.score} of ${r.total} correct.</p>
          <p class="muted">Time used ${fmtTime(r.finishedAt - r.startedAt)}${r.timeUp ? ' · <span class="warn">Time ran out</span>' : ""}</p>
        </section>

        <div class="stat-row">
          <div class="stat correct"><strong>${r.score}</strong><span>Correct</span></div>
          <div class="stat wrong"><strong>${wrong}</strong><span>Wrong</span></div>
          <div class="stat unanswered"><strong>${unanswered}</strong><span>Not answered</span></div>
        </div>

        <div class="result-actions">
          <a class="btn btn-ghost" href="#/">Home</a>
          <button class="btn btn-primary" data-action="retake" data-id="${esc(course.id)}">Retake exam</button>
        </div>

        <div class="section-head"><h2>Review answers</h2><span>Corrections</span></div>
        <div class="tabs" role="tablist">
          ${tab("all", "All", r.total)}
          ${tab("wrong", "Wrong", wrong)}
          ${tab("unanswered", "Not answered", unanswered)}
          ${tab("correct", "Correct", r.score)}
        </div>
        <ol class="review-list">${items || '<li class="empty">Nothing here.</li>'}</ol>
      </main>
    `);
  }

  // ---------- modal + calculator ----------

  function openModal(html, extraClass = "") {
    MODAL.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal ${extraClass}" role="dialog" aria-modal="true">${html}</div>`;
    MODAL.classList.add("open");
    MODAL.querySelector(".modal button:not([data-action='close-modal'])")?.focus();
  }

  function closeModal() {
    MODAL.classList.remove("open");
    MODAL.innerHTML = "";
  }

  const modalOpen = () => MODAL.classList.contains("open");

  function openCalc() {
    const keys = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "±", "0", ".", "="];
    openModal(`
      <div class="calc-head">
        <strong>Calculator</strong>
        <button class="icon-btn" data-action="close-modal" aria-label="Close calculator">${icon.close}</button>
      </div>
      <output class="calc-display" id="calc-display">${esc(calcExpr || "0")}</output>
      <div class="calc-keys">
        <button class="calc-key fn" data-action="calc-key" data-key="√">√</button>
        <button class="calc-key fn" data-action="calc-key" data-key="(">(</button>
        <button class="calc-key fn" data-action="calc-key" data-key=")">)</button>
        <button class="calc-key fn" data-action="calc-key" data-key="^">xʸ</button>
        ${keys.map((k) => `<button class="calc-key ${"÷×−+=".includes(k) ? "op" : ""} ${"C⌫%±".includes(k) ? "fn" : ""}" data-action="calc-key" data-key="${k}">${k}</button>`).join("")}
      </div>
    `, "calc");
  }

  function calcEval(expr) {
    const js = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\^/g, "**");
    if (!/^[0-9+\-*/.() ]+$/.test(js)) throw new Error("bad input");
    const v = Function(`"use strict"; return (${js});`)();
    if (!Number.isFinite(v)) throw new Error("not finite");
    return String(Math.round(v * 1e10) / 1e10);
  }

  function calcPress(k) {
    try {
      if (k === "C") calcExpr = "";
      else if (k === "⌫") calcExpr = calcExpr.slice(0, -1);
      else if (k === "=") calcExpr = calcExpr ? calcEval(calcExpr) : "";
      else if (k === "√") calcExpr = String(Math.round(Math.sqrt(Number(calcEval(calcExpr || "0"))) * 1e10) / 1e10);
      else if (k === "%") calcExpr = calcEval(`(${calcExpr || "0"})/100`);
      else if (k === "±") calcExpr = calcEval(`-(${calcExpr || "0"})`);
      else calcExpr += k;
      if (calcExpr === "NaN") calcExpr = "";
    } catch {
      calcExpr = "Error";
      setTimeout(() => { if (calcExpr === "Error") { calcExpr = ""; updateCalc(); } }, 900);
    }
    updateCalc();
  }

  function updateCalc() {
    const d = document.getElementById("calc-display");
    if (d) d.textContent = calcExpr || "0";
  }

  // ---------- events ----------

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const { action } = el.dataset;

    switch (action) {
      case "start": {
        const mode = selectedMode();
        const pace = selectedPace();
        const course = courseById(el.dataset.id);
        const topics = selectedTopics(course);
        if (session && session.courseId !== course.id) {
          pendingStart = { courseId: course.id, mode, topics, pace };
          openModal(`
            <h2>Start a new exam?</h2>
            <p class="muted">You have an unfinished ${esc(courseById(session.courseId).code)} exam. Starting this one will discard it.</p>
            <div class="modal-actions">
              <button class="btn btn-ghost" data-action="close-modal">Cancel</button>
              <button class="btn btn-danger" data-action="force-start">Discard &amp; start</button>
            </div>`);
        } else {
          startExam(course, mode, topics, pace);
        }
        break;
      }
      case "force-start":
        closeModal();
        if (pendingStart) startExam(courseById(pendingStart.courseId), pendingStart.mode, pendingStart.topics, pendingStart.pace);
        pendingStart = null;
        break;
      case "toggle-topics": {
        const boxes = [...document.querySelectorAll("input[name=topic]")];
        const allTicked = boxes.every((b) => b.checked);
        boxes.forEach((b) => { b.checked = !allTicked; });
        updateIntro(courseById(document.querySelector(".sheet").dataset.course));
        break;
      }
      case "pitch": {
        // Restart the countdown even when the same dot is tapped again.
        const dots = document.querySelectorAll(".pitch-dot");
        dots.forEach((d) => d.classList.remove("active"));
        void el.offsetWidth;
        showPitch(Number(el.dataset.index));
        break;
      }
      case "toggle-pw": {
        const input = el.previousElementSibling;
        const hide = input.type === "text";
        input.type = hide ? "password" : "text";
        el.textContent = hide ? "Show" : "Hide";
        el.setAttribute("aria-label", hide ? "Show password" : "Hide password");
        break;
      }
      case "onb-next": onboardingNext(el); break;
      case "onb-back":
        onb.step -= 1;
        renderOnboarding();
        break;
      case "onb-finish":
        onb = null;
        go("#/");
        break;
      case "edit-profile":
        onb = null;
        go("#/onboarding");
        break;
      case "guest":
        startGuest();
        break;
      case "sign-out":
        Auth.signOut().then(() => {
          user = null;
          profile = null;
          onb = null;
          go("#/welcome");
        });
        break;
      case "practise-topic": {
        // Open the instructions page with only this topic ticked.
        const saved = store.get(KEYS.topics, {});
        saved[el.dataset.id] = [el.dataset.topic];
        store.set(KEYS.topics, saved);
        location.hash = `#/course/${el.dataset.id}`;
        break;
      }
      case "retake":
        location.hash = `#/course/${el.dataset.id}`;
        break;
      case "resume":
        location.hash = "#/exam";
        break;
      case "discard":
        session = null;
        store.remove(KEYS.active);
        renderHome();
        break;
      case "answer": answer(Number(el.dataset.index)); break;
      case "next": goTo(session.current + 1); break;
      case "prev": goTo(session.current - 1); break;
      case "goto": navOpen = false; goTo(Number(el.dataset.index)); break;
      case "flag": toggleFlag(); break;
      case "toggle-nav":
        navOpen = !navOpen;
        document.querySelector(".navigator")?.classList.toggle("open", navOpen);
        document.querySelector(".nav-backdrop")?.classList.toggle("open", navOpen);
        break;
      case "submit": confirmSubmit(); break;
      case "confirm-submit": finishExam(false); break;
      case "close-modal": closeModal(); break;
      case "calc": openCalc(); break;
      case "calc-key": calcPress(el.dataset.key); break;
      case "filter":
        reviewFilter = el.dataset.filter;
        renderResults();
        break;
      case "install":
        if (installPrompt) {
          installPrompt.prompt();
          installPrompt.userChoice.finally(() => {
            installPrompt = null;
            document.getElementById("install-btn")?.classList.add("hidden");
          });
        }
        break;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (modalOpen()) {
      if (e.key === "Escape") return closeModal();
      if (MODAL.querySelector(".calc")) {
        const map = { Enter: "=", "=": "=", Backspace: "⌫", "*": "×", "/": "÷", "-": "−", "+": "+", Delete: "C" };
        const k = map[e.key] || (/^[0-9.()^%]$/.test(e.key) ? e.key : null);
        if (k) { e.preventDefault(); calcPress(k); }
      }
      return;
    }

    if (!session || location.hash !== "#/exam") return;
    const key = e.key.toLowerCase();
    const optIndex = "abcdef".indexOf(key);
    if (optIndex !== -1 && key.length === 1) {
      const q = questionById(courseById(session.courseId), session.qids[session.current]);
      const order = orderOf(session, q);
      if (optIndex < order.length) answer(order[optIndex]);
    }
    else if (key === "n" || e.key === "ArrowRight") goTo(session.current + 1);
    else if (key === "p" || e.key === "ArrowLeft") goTo(session.current - 1);
    else if (key === "f") toggleFlag();
    else if (key === "s") confirmSubmit();
  });

  document.addEventListener("change", (e) => {
    const { name, value } = e.target;
    if (["topic", "mode", "pace"].includes(name)) updateIntro(courseById(document.querySelector(".sheet").dataset.course));
    if (["school", "programme", "level"].includes(name) && onb) {
      onb[name] = name === "level" ? Number(value) : value;
      if (name === "school") onb.programme = "";
      // A level the new programme doesn't have (e.g. 500L in a 4-year degree) is cleared.
      if (name === "programme" && onb.level > programmeOf(onb).years * 100) onb.level = 0;
      document.querySelector("[data-action=onb-next]").disabled = false;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.dataset.search !== "programme") return;
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".choice-group").forEach((g) => {
      let shown = 0;
      g.querySelectorAll(".choice").forEach((c) => {
        const hit = c.textContent.toLowerCase().includes(q);
        c.hidden = !hit;
        shown += hit;
      });
      g.hidden = !shown;
    });
  });

  // Sign up, sign in and password forms.
  document.addEventListener("submit", async (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const problem = checkForm(form.dataset.form, values);
    if (problem) return formError(form, problem);
    const btn = form.querySelector("[type=submit]");
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Please wait…";
    formError(form, "");
    try {
      await submitForm(form.dataset.form, values);
    } catch (err) {
      formError(form, err.message);
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  window.addEventListener("hashchange", route);

  // ---------- PWA ----------

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    document.getElementById("install-btn")?.classList.remove("hidden");
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }

  // ---------- accounts ----------

  Auth.on("recovery", () => go("#/new-password"));
  Auth.on("signedOut", () => {
    user = null;
    profile = null;
    route();
  });

  route(); // straight away, from the account saved on this device
  loadMath();
  // Then check the account with the server; re-route if it changed (e.g. the session expired).
  const startUser = JSON.stringify(user);
  Auth.init().then((fresh) => {
    if (JSON.stringify(user) !== startUser) return; // they signed in or out meanwhile; that wins
    const before = JSON.stringify([user, profile]);
    user = fresh;
    profile = fresh ? Auth.cachedProfile() : null;
    if (JSON.stringify([user, profile]) !== before) route();
  });
})();
