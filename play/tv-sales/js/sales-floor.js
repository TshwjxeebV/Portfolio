/* Sales Floor capstone · D.I.S.C. simulation logic. Copy lives in js/sales-floor-content.js. */
(function () {
  "use strict";
  const D = window.SALES_FLOOR;
  const N = D.customers.length;
  const PHASES = [["D", "Discover"], ["I", "Inspire"], ["S", "Solve"], ["C", "Close"]];
  const STORE = "tvSalesFloorResult";
  const app = document.getElementById("app");

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const tvById = (id) => D.tvs.find((t) => t.id === id);
  const topicOf = (c, i) => c.discover[i].topic || D.topics[i];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const S = {
    ci: 0, phase: "greet", voice: "deep",
    asked: [], log: [], inspireMiss: [], solveMiss: [], inspirePick: null, solvePick: null,
    results: []
  };
  const cust = () => D.customers[S.ci];

  /* ---------- Associate voice (browser speech, optional) ---------- */
  function say(text) {
    if (S.voice === "off" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.pitch = S.voice === "deep" ? 0.55 : 1.45; u.rate = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech is a nice-to-have */ }
  }

  /* ---------- Top bar ---------- */
  function stepper() {
    const idx = { greet: -1, discover: 0, inspire: 1, solve: 2, close: 3, later: 4, report: 4 }[S.phase];
    $("#stepper").innerHTML = PHASES.map(([l, name], i) => {
      const st = i < idx ? "is-done" : i === idx ? "is-active" : "";
      const sr = i < idx ? " (done)" : i === idx ? " (current)" : "";
      return `<li><span class="sf-pill ${st}" ${i === idx ? 'aria-current="step"' : ""}><span class="sf-pill__dot" aria-hidden="true">${l}</span><span class="sf-pill__label">${name}</span><span class="sf-sr">${sr}</span></span></li>`;
    }).join("");
    const kept = S.results.filter((r) => r.kept).length;
    $("#keptNum").textContent = kept;
    $("#retNum").textContent = S.results.length - kept;
  }

  /* ---------- Shared pieces ---------- */
  const chips = (c) => `<div class="sf-chips">${c.chips.map((t) => `<span class="sf-chip sf-mono">${esc(t)}</span>`).join("")}</div>`;
  function custCard(c, eyebrow) {
    return `<section class="sf-card" aria-label="Customer">
      ${eyebrow ? `<p class="sf-mono sf-accent">${eyebrow}</p>` : ""}
      <div class="sf-cust"><span class="sf-mono-av" aria-hidden="true">${esc(c.initials)}</span>
        <div><h2 class="sf-cust__name">${esc(c.name)}</h2><p class="sf-cust__role">${esc(c.role)}</p></div></div>
      ${chips(c)}
    </section>`;
  }
  function notesCard(c, fresh) {
    const rows = c.discover.map((d, i) => {
      const has = S.asked.includes(i);
      return has
        ? `<div class="sf-note${fresh === i ? " is-new" : ""}"><p class="sf-mono">D${i + 1} · ${esc(topicOf(c, i))}</p><p>${esc(d.note)}</p></div>`
        : `<div class="sf-note sf-note--empty"><p class="sf-mono">D${i + 1} · ${esc(topicOf(c, i))}</p><p>Not asked yet</p></div>`;
    }).join("");
    return `<section class="sf-card sf-card--tight" aria-label="Your notes" aria-live="polite">
      <p class="sf-mono sf-muted">Your notes · ${S.asked.length} of 4</p>${rows}</section>`;
  }
  function bubble(b) {
    const cls = b.you ? "sf-bubble sf-bubble--you" : `sf-bubble${b.miss ? " sf-bubble--miss" : ""}`;
    return `<div class="${cls}"><p class="sf-mono">${esc(b.label)}</p><p>${esc(b.text)}</p></div>`;
  }
  const dialogue = () => `<div class="sf-dialogue" id="dialogue" aria-live="polite">${S.log.map(bubble).join("")}</div>`;
  function choice(key, tag, label, opts) {
    opts = opts || {};
    return `<button type="button" class="sf-choice${opts.missed ? " is-missed" : ""}" data-key="${key}" ${opts.missed ? "disabled" : ""} ${opts.attrs || ""}>
      <span class="sf-key" aria-hidden="true">${key}</span>
      <span class="sf-choice__body"><span class="sf-mono">${opts.missed ? "Missed · " : ""}${esc(tag)}</span><span>${esc(label)}</span></span>
      <span class="sf-choice__arrow" aria-hidden="true">${opts.missed ? "✕" : "→"}</span>
      <span class="sf-sr">Option ${key}</span>
    </button>`;
  }
  function phaseHead(eyebrow, title, lead) {
    return `<header class="sf-phase"><p class="sf-mono sf-accent">${eyebrow}</p><h1 class="sf-h2" id="phaseTitle" tabindex="-1">${title}</h1><p class="sf-lead">${lead}</p></header>`;
  }
  function frame(left, right) {
    app.innerHTML = `<div class="sf-body"><aside class="sf-left">${left}</aside><div class="sf-right">${right}</div></div>`;
  }
  function settle(focusTitle) {
    stepper();
    if (focusTitle) {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      const t = $("#phaseTitle"); if (t) t.focus({ preventScroll: true });
    }
  }
  function scrollToMove() {
    const m = $("#move"); if (!m) return;
    const r = m.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 80) m.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" });
  }

  /* ---------- 01 · Greet ---------- */
  function renderGreet() {
    S.phase = "greet";
    const c = cust();
    const others = D.customers.map((o, i) => {
      if (i === S.ci) return "";
      const r = S.results.find((x) => x.i === i);
      const st = r ? (r.kept ? " is-done" : " is-ret") : "";
      const sr = r ? (r.kept ? " (kept)" : " (returned)") : "";
      return `<span class="sf-floor__p${st}"><span class="sf-mono-av sf-mono-av--sm" aria-hidden="true">${esc(o.initials)}</span>${esc(o.name)}<span class="sf-sr">${sr}</span></span>`;
    }).join("");
    app.innerHTML = `<div class="sf-greet">
      <div class="sf-greet__left">
        <p class="sf-mono sf-accent">Capstone · The sales floor</p>
        <h1 class="sf-hero" id="phaseTitle" tabindex="-1">Every customer is a different room.</h1>
        <p class="sf-lead">Ask good questions. Recommend the right screen. Then see if they kept it 30 days later.</p>
        <ol class="sf-steps">
          <li><span class="sf-pill__dot" aria-hidden="true">D</span><b>Discover</b> Ask at least 3 questions about their room.</li>
          <li><span class="sf-pill__dot" aria-hidden="true">I</span><b>Inspire</b> Say back what you heard and paint the experience.</li>
          <li><span class="sf-pill__dot" aria-hidden="true">S</span><b>Solve</b> Match the screen tech to their problem.</li>
          <li><span class="sf-pill__dot" aria-hidden="true">C</span><b>Close</b> Recommend one TV, then see what happens.</li>
        </ol>
        <div class="sf-voice" role="group" aria-labelledby="voiceLbl">
          <span class="sf-mono sf-muted" id="voiceLbl">Associate voice</span>
          <span class="sf-seg">
            ${[["deep", "Deep"], ["high", "High"], ["off", "Off"]].map(([v, l]) => `<button type="button" data-voice="${v}" aria-pressed="${S.voice === v}">${l}</button>`).join("")}
          </span>
        </div>
        <div><button type="button" class="sf-btn sf-btn--primary" id="greetBtn">Greet approaching customer →</button></div>
        <p class="sf-fine">Your shift: ${N} customers. Each one ends 30 days later.${S.results.length ? ` ${S.results.length} done, ${N - S.results.length} to go.` : ""}</p>
      </div>
      <div class="sf-greet__right">
        ${custCard(c, `Approaching · Customer ${S.ci + 1} of ${N}`)}
        ${bubble({ label: `${c.name} · Customer`, text: c.opener })}
        ${others ? `<section class="sf-card sf-card--tight" aria-label="Also on the floor today"><p class="sf-mono sf-muted">Also on the floor today</p><div class="sf-floor">${others}</div></section>` : ""}
      </div>
    </div>`;
    $$("[data-voice]").forEach((b) => b.addEventListener("click", () => {
      S.voice = b.dataset.voice;
      $$("[data-voice]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (S.voice !== "off") say("Hi, welcome in. What brings you to the TV wall today?");
      else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }));
    $("#greetBtn").addEventListener("click", startDiscover);
    settle(true);
  }

  /* ---------- 02 · Discover ---------- */
  function startDiscover() {
    const c = cust();
    Object.assign(S, { asked: [], inspireMiss: [], solveMiss: [], inspirePick: null, solvePick: null });
    S.log = [{ label: `${c.name} · Customer`, text: c.opener }];
    say("Hi, welcome in. What brings you to the TV wall today?");
    renderDiscover(null, true);
  }
  function renderDiscover(fresh, top) {
    S.phase = "discover";
    const c = cust();
    const left = c.discover.map((_, i) => i).filter((i) => !S.asked.includes(i));
    const canMove = S.asked.length >= 3;
    const keys = "ABCD";
    const opts = left.map((i, k) => choice(keys[k], `Ask · ${topicOf(c, i)}`, c.discover[i].q, { attrs: `data-q="${i}"` }));
    const nextKey = keys[left.length];
    const summarize = canMove
      ? choice(nextKey, "Summarize", "Summarize findings and move to Inspire", { attrs: 'data-next="1"' })
      : `<div class="sf-locked"><p>Summarize findings and move to Inspire</p><p class="sf-mono">Ask ${3 - S.asked.length} more to unlock</p></div>`;
    frame(custCard(c) + notesCard(c, fresh),
      phaseHead(`Phase 01 / Discover · ${S.asked.length} of 4 asked`, "Find out how they’ll actually watch.",
        "Ask about the room, the content, the seating and what matters most. One question at a time.") +
      dialogue() +
      `<section class="sf-move" id="move" aria-label="Your move"><p class="sf-mono sf-muted">Your move</p>${opts.join("")}${summarize}</section>`);
    $$("[data-q]").forEach((b) => b.addEventListener("click", () => ask(+b.dataset.q)));
    const nx = $("[data-next]"); if (nx) nx.addEventListener("click", startInspire);
    settle(top);
    if (!top) { const first = $("#move .sf-choice"); if (first) first.focus({ preventScroll: true }); scrollToMove(); }
  }
  function ask(i) {
    const c = cust(), d = c.discover[i];
    S.asked.push(i);
    S.log.push({ you: true, label: "You · Associate", text: d.q });
    S.log.push({ label: `${c.name} · Customer`, text: d.a });
    say(d.q);
    renderDiscover(i, false);
  }

  /* ---------- 03 · Inspire ---------- */
  function joinList(a) { return a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")}, and ${a[a.length - 1]}`; }
  function startInspire() {
    const c = cust();
    const heard = S.asked.slice().sort().map((i) => c.discover[i].you);
    const line = `Okay, so I understand that ${joinList(heard)}. Is that correct?`;
    S.log = [{ you: true, label: "You · Associate", text: line }, { label: `${c.name} · Customer`, text: "Yes, exactly! That's exactly what I'm dealing with." }];
    say(line);
    renderInspire(true);
  }
  function renderInspire(top) {
    S.phase = "inspire";
    const c = cust(), keys = "ABCD";
    const opts = c.inspire.map((o, k) => choice(keys[k], "Inspire", `…${o.line}`, { missed: S.inspireMiss.includes(k), attrs: `data-i="${k}"` }));
    frame(custCard(c) + notesCard(c),
      phaseHead("Phase 02 / Inspire", "Paint the experience they want.", "Say back what you heard. Then describe the viewing experience in their words, not spec-sheet words.") +
      dialogue() +
      `<section class="sf-move" id="move" aria-label="Your move"><p class="sf-mono sf-muted">Your move · Finish the line</p>
        <p class="sf-prompt">“Awesome, based on your environment, I want to recommend a viewing experience that…”</p>${opts.join("")}</section>`);
    $$("[data-i]").forEach((b) => b.addEventListener("click", () => pickInspire(+b.dataset.i)));
    settle(top);
    if (!top) { const f = $("#move .sf-choice:not(:disabled)"); if (f) f.focus({ preventScroll: true }); scrollToMove(); }
  }
  function pickInspire(k) {
    const c = cust(), o = c.inspire[k];
    const text = `Awesome, based on your environment, I want to recommend a viewing experience that ${o.line}`;
    say(text);
    if (k === c.inspireCorrect) {
      S.inspirePick = { text, react: o.react };
      S.log.push({ you: true, label: "You · Inspire", text }, { label: `${c.name} · Customer`, text: o.react });
      lockMove(); setTimeout(startSolve, reduced ? 200 : 1100);
      $("#dialogue").innerHTML = S.log.map(bubble).join("");
    } else {
      S.inspireMiss.push(k);
      S.log.push({ you: true, label: "You · Inspire", text }, { miss: true, label: `${c.name} · Not quite`, text: o.react });
      renderInspire(false);
    }
  }
  function lockMove() { $$("#move .sf-choice, #move .sf-tv").forEach((b) => { b.disabled = true; }); }

  /* ---------- Solve ---------- */
  function startSolve() {
    const c = cust();
    S.log = [{ you: true, label: "You · Inspire", text: S.inspirePick.text }, { label: `${c.name} · Customer`, text: S.inspirePick.react }];
    renderSolve(true);
  }
  function renderSolve(top) {
    S.phase = "solve";
    const c = cust(), keys = "ABCD";
    const opts = c.solve.map((o, k) => choice(keys[k], "Solve", o.line, { missed: S.solveMiss.includes(k), attrs: `data-s="${k}"` }));
    frame(custCard(c) + notesCard(c),
      phaseHead("Phase 03 / Solve", "Match the screen to their problem.", "Explain how one technology solves what they told you. Tie it back to their room.") +
      dialogue() +
      `<section class="sf-move" id="move" aria-label="Your move"><p class="sf-mono sf-muted">Your move · Solve</p>${opts.join("")}</section>`);
    $$("[data-s]").forEach((b) => b.addEventListener("click", () => pickSolve(+b.dataset.s)));
    settle(top);
    if (!top) { const f = $("#move .sf-choice:not(:disabled)"); if (f) f.focus({ preventScroll: true }); scrollToMove(); }
  }
  function pickSolve(k) {
    const c = cust(), o = c.solve[k];
    say(o.line);
    if (k === c.solveCorrect) {
      S.solvePick = { text: o.line, react: o.react };
      S.log.push({ you: true, label: "You · Solve", text: o.line }, { label: `${c.name} · Customer`, text: o.react });
      $("#dialogue").innerHTML = S.log.map(bubble).join("");
      lockMove(); setTimeout(startClose, reduced ? 200 : 1100);
    } else {
      S.solveMiss.push(k);
      S.log.push({ you: true, label: "You · Solve", text: o.line }, { miss: true, label: `${c.name} · Not quite`, text: o.react });
      renderSolve(false);
    }
  }

  /* ---------- 04 · Close ---------- */
  function startClose() {
    const c = cust();
    S.phase = "close";
    S.log = [
      { you: true, label: "You · Inspire", text: S.inspirePick.text }, { label: `${c.name} · Customer`, text: S.inspirePick.react },
      { you: true, label: "You · Solve", text: S.solvePick.text }, { label: `${c.name} · Customer`, text: S.solvePick.react }
    ];
    const cards = D.tvs.map((t) => `<button type="button" class="sf-tv" data-tv="${t.id}" data-key="${t.key}">
        <span class="sf-tv__head"><span class="sf-key" aria-hidden="true">${t.key}</span><span class="sf-tv__name">${esc(t.name)}</span></span>
        <span class="sf-tv__desc">${esc(t.desc)}</span>
        <span class="sf-mono">Best for · ${esc(t.best)}</span>
      </button>`).join("");
    frame(custCard(c) + notesCard(c),
      phaseHead("Phase 04 / Close", "Recommend one screen.", "Pick the TV that fits what you learned. You’ll find out 30 days later if they kept it.") +
      dialogue() +
      `<section class="sf-move" id="move" aria-label="Your move"><p class="sf-mono sf-muted">Your move · Recommend</p><div class="sf-tvgrid">${cards}</div></section>`);
    $$("[data-tv]").forEach((b) => b.addEventListener("click", () => recommend(b.dataset.tv)));
    settle(true);
  }
  function recommend(id) {
    const c = cust(), tv = tvById(id);
    say(`I'd recommend the ${tv.name}.`);
    const r = {
      i: S.ci, name: c.name, pick: id, kept: id === c.answer, asked: S.asked.length,
      keyAsked: S.asked.includes(c.key), inspireFirst: S.inspireMiss.length === 0, solveFirst: S.solveMiss.length === 0
    };
    S.results.push(r);
    lockMove();
    setTimeout(() => renderLater(r), reduced ? 150 : 700);
  }

  /* ---------- 05 · 30 days later ---------- */
  function renderLater(r) {
    S.phase = "later";
    const c = cust(), tv = tvById(r.pick), right = tvById(c.answer);
    const kept = S.results.filter((x) => x.kept).length, ret = S.results.length - kept;
    const left = custCard(c, `Customer ${S.ci + 1} of ${N} · Sale closed`) +
      `<section class="sf-card" aria-label="Shift score"><p class="sf-mono sf-muted">Shift score</p>
        <div class="sf-tally"><div><strong class="sf-sage">${kept}</strong><span class="sf-mono sf-muted">Kept</span></div>
        <div><strong style="color:var(--red)">${ret}</strong><span class="sf-mono sf-muted">Returned</span></div></div>
        <p class="sf-fine">${N - S.results.length ? `${N - S.results.length} customer${N - S.results.length === 1 ? "" : "s"} still on the floor.` : "That was your last customer."}</p></section>`;

    const whyRows = c.why.map(([i, reason]) => `<div class="sf-why__row"><p><span class="sf-mono sf-sage">D${i + 1} · ${esc(topicOf(c, i))}</span><b>${esc(c.discover[i].note)}</b></p><span aria-hidden="true">→</span><p>${esc(reason)}</p></div>`).join("");
    const alts = D.tvs.filter((t) => t.id !== r.pick).map((t) => {
      const ok = t.id === c.answer;
      return `<div class="sf-alt${ok ? " is-right" : ""}"><b>${esc(t.short)}</b><p>${ok ? "Kept. " + esc(c.kept) : esc(c.returned[t.id])}</p></div>`;
    }).join("");

    const coach = [];
    if (!r.keyAsked) coach.push(`You never asked about ${topicOf(c, c.key).toLowerCase()}. That was the detail that decided this sale.`);
    if (!r.inspireFirst) coach.push(`Inspire took ${S.inspireMiss.length + 1} tries. Listen for the one thing they said that matters most, and paint that.`);
    if (!r.solveFirst) coach.push(`Solve took ${S.solveMiss.length + 1} tries. Name the tech, then tie it to their room in the same sentence.`);
    if (r.asked === 4 && r.inspireFirst && r.solveFirst && r.kept) coach.push("Clean D.I.S.C.: four questions, first-try Inspire and Solve. That's floor-ready.");

    const last = S.ci >= N - 1;
    frame(left, `
      <header class="sf-phase">
        <p class="sf-mono sf-accent">30 days later…</p>
        <div class="sf-result">
          <h1 class="sf-big ${r.kept ? "sf-big--kept" : "sf-big--ret"}" id="phaseTitle" tabindex="-1">${r.kept ? "Kept." : "Returned."}</h1>
          <span class="sf-tag sf-mono ${r.kept ? "sf-sage" : "sf-tag--ret"}" ${r.kept ? "" : 'style="color:var(--red)"'}>${esc(tv.name)}</span>
        </div>
        <p class="sf-story">${r.kept ? esc(c.kept) : `${esc(c.returned[r.pick].replace(/^Returned\.\s*/, ""))} The right fit was the <strong>${esc(right.name)}</strong>.`}</p>
      </header>
      <section class="sf-card" aria-label="Calibration">
        <p class="sf-mono sf-muted">Calibration · Coaching, not grades</p>
        <h2 class="sf-prompt">${r.kept ? "Why it worked" : `Why the ${esc(right.short)} was the fit`}</h2>
        <div class="sf-why">${whyRows}</div>
        ${coach.map((t) => `<p class="sf-coach">${esc(t)}</p>`).join("")}
      </section>
      <section class="sf-card sf-card--tight" aria-label="Other options"><p class="sf-mono sf-muted">If you had picked…</p>${alts}</section>
      <div class="sf-actions">
        ${last ? `<button type="button" class="sf-btn sf-btn--primary" id="nextBtn">See shift report →</button>`
               : `<button type="button" class="sf-btn sf-btn--primary" id="nextBtn">Take next customer →</button>
                  <button type="button" class="sf-btn" id="finishBtn">Finish shift</button>`}
      </div>`);
    $("#nextBtn").addEventListener("click", () => { if (last) renderReport(); else { S.ci += 1; renderGreet(); } });
    const fb = $("#finishBtn"); if (fb) fb.addEventListener("click", renderReport);
    settle(true);
  }

  /* ---------- Shift report ---------- */
  function summary() {
    const R = S.results, n = R.length;
    const kept = R.filter((r) => r.kept).length;
    return {
      date: new Date().toISOString(), served: n, total: N, kept, returned: n - kept,
      keptPct: n ? Math.round((kept / N) * 100) : 0,
      inspireFirst: R.filter((r) => r.inspireFirst).length,
      solveFirst: R.filter((r) => r.solveFirst).length,
      avgAsked: n ? Math.round((R.reduce((a, r) => a + r.asked, 0) / n) * 10) / 10 : 0,
      ready: n === N && kept >= 4,
      customers: R.map((r) => ({ name: r.name, pick: tvById(r.pick).short, kept: r.kept }))
    };
  }
  function renderReport() {
    S.phase = "report";
    const s = summary();
    const rows = S.results.map((r) => {
      const c = D.customers[r.i];
      return `<tr><td><b>${esc(r.name)}</b><br><span class="sf-fine">${esc(c.role)}</span></td>
        <td>${esc(tvById(r.pick).short)}</td>
        <td class="sf-fine">${r.asked} of 4 asked · Inspire ${r.inspireFirst ? "1st try" : "retried"} · Solve ${r.solveFirst ? "1st try" : "retried"}</td>
        <td class="${r.kept ? "sf-pass" : "sf-fail"}">${r.kept ? "✓ Kept" : "✕ Returned"}</td></tr>`;
    }).join("");
    const skipped = N - s.served;
    const opened = !!(window.opener && !window.opener.closed);
    app.innerHTML = `<div class="sf-report">
      <header class="sf-phase">
        <p class="sf-mono sf-accent">Shift complete${skipped ? ` · ${skipped} customer${skipped === 1 ? "" : "s"} not served` : ""}</p>
        <h1 class="sf-h2" id="phaseTitle" tabindex="-1">${s.ready ? "You're floor-ready." : s.served === N ? "Good shift. Run it back to lock it in." : "Shift ended early."}</h1>
        <p class="sf-lead">${s.ready ? "At least 4 of 5 customers kept their TV. That's the bar for working the wall on your own." : "The goal is 4 of 5 kept. Run the shift again, or head back and review the deep dive before you try again."}</p>
      </header>
      <div class="sf-stats">
        <div class="sf-stat"><span class="sf-mono sf-muted">Kept</span><strong class="sf-sage">${s.kept} / ${N}</strong></div>
        <div class="sf-stat"><span class="sf-mono sf-muted">Avg. questions</span><strong>${s.avgAsked} / 4</strong></div>
        <div class="sf-stat"><span class="sf-mono sf-muted">Inspire 1st try</span><strong>${s.inspireFirst} / ${s.served}</strong></div>
        <div class="sf-stat"><span class="sf-mono sf-muted">Solve 1st try</span><strong>${s.solveFirst} / ${s.served}</strong></div>
      </div>
      <section class="sf-card" aria-label="Customer results">
        <table class="sf-table"><thead><tr><th scope="col">Customer</th><th scope="col">Recommended</th><th scope="col">D.I.S.C.</th><th scope="col">30 days later</th></tr></thead><tbody>${rows || `<tr><td colspan="4" class="sf-fine">No customers served.</td></tr>`}</tbody></table>
      </section>
      <div class="sf-actions">
        <button type="button" class="sf-btn sf-btn--primary" id="closeBtn">${opened ? "Close window & finish training ✓" : "Back to the training module →"}</button>
        <button type="button" class="sf-btn" id="againBtn">↻ Run the shift again</button>
      </div>
      <p class="sf-fine">Your result is saved to the training module${opened ? " when this window closes" : ""}.</p>
    </div>`;
    save(s);
    $("#againBtn").addEventListener("click", () => { S.results = []; S.ci = 0; renderGreet(); });
    $("#closeBtn").addEventListener("click", () => finish(s));
    settle(true);
  }
  function save(s) {
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* storage may be blocked */ }
    try { if (window.opener && !window.opener.closed) window.opener.postMessage({ type: "salesFloorResult", result: s }, location.origin); } catch (e) { /* opener gone */ }
  }
  function finish(s) {
    save(s);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    window.close();
    setTimeout(() => { location.href = "index.html#s9"; }, 250);
  }

  /* ---------- Keyboard: A–D picks the matching option ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (!/^[A-E]$/.test(k)) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    const b = $(`#move [data-key="${k}"]:not(:disabled)`);
    if (b) { e.preventDefault(); b.focus(); b.click(); }
  });

  renderGreet();
})();
