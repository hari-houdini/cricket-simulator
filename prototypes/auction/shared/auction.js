/*
  Shared auction engine for the five auction prototypes. Nothing is sent anywhere.

  What it does
  - Runs a small auction: a lot with a 5 second timer that restarts on every
    bid, rival owners who bid at random, the hammer, the next lot, and the end.
  - Fills the slots a page lays out: [data-slot="lobby|lot|owners|status"],
    the two drawers (bid log, unsold pool) and the counts on their triggers.
  - The demo control jumps to any state: open lot, rival leading, you leading,
    next bid over your purse, squad full, purse spent, sold, unsold, complete.

  Accessibility
  - Two live regions exist from load: polite for bids and results, assertive
    only when you are outbid. The timer is never a live region. The bid button
    keeps focus and uses aria-disabled, so the reason it is off is still read.
  - Every owner state is words ("Leading", "Out, squad full"), never colour alone.
  - Drawers: a trigger with aria-expanded. A "sheet" drawer is a modal dialog
    that takes focus, traps Tab, closes on Escape and returns focus.
  - Reduced motion hides the draining bar and ring. The seconds stay as digits.
  - Browsers: no optional chaining on calls, no Array.at, no structuredClone.
*/
(() => {
  "use strict";

  const SQUAD = 15;
  const LOWEST_BASE = 30;
  const BID_MS = 5000;
  const HAMMER_MS = 3200;
  const LOBBY = "Sunday League";

  const TEAM = {
    csk: "Chennai Super Kings",
    mi: "Mumbai Indians",
    rcb: "Royal Challengers Bengaluru",
    kkr: "Kolkata Knight Riders",
  };
  const ABBR = { csk: "CSK", mi: "MI", rcb: "RCB", kkr: "KKR" };
  const ROLE = {
    batter: "Batter",
    bowler: "Bowler",
    allrounder: "All-rounder",
    keeper: "Wicket-keeper",
  };
  const CAT = { marquee: "Marquee", capped: "Capped", uncapped: "Uncapped" };
  const POOL = [
    { name: "Jasprit Bumrah", role: "bowler", cat: "marquee", base: 200 },
    { name: "Rishabh Pant", role: "keeper", cat: "marquee", base: 200 },
    { name: "Hardik Pandya", role: "allrounder", cat: "marquee", base: 200 },
    { name: "Axar Patel", role: "allrounder", cat: "capped", base: 100 },
    { name: "Tilak Varma", role: "batter", cat: "capped", base: 100 },
    { name: "Arshdeep Singh", role: "bowler", cat: "capped", base: 100 },
    { name: "Ishan Kishan", role: "keeper", cat: "capped", base: 100 },
    { name: "Dhruv Jurel", role: "keeper", cat: "uncapped", base: 30 },
    { name: "Harshit Rana", role: "bowler", cat: "uncapped", base: 30 },
    { name: "Nitish Reddy", role: "allrounder", cat: "uncapped", base: 30 },
    { name: "Rinku Singh", role: "batter", cat: "capped", base: 100 },
    { name: "Shubman Gill", role: "batter", cat: "marquee", base: 200 },
  ];

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ---------------------------------------------------------------- money */

  function fmt(l) {
    if (l >= 100) {
      return "₹" + String(Math.round(l) / 100) + "cr";
    }
    return "₹" + l + "L";
  }
  function spoken(l) {
    return l >= 100 ? String(l / 100) + " crore rupees" : l + " lakh rupees";
  }
  function increment(l) {
    return l < 100 ? 10 : l <= 500 ? 50 : 100;
  }

  /* ---------------------------------------------------------------- state */

  let S;
  let lastFocus = null;

  function owners0() {
    return [
      { id: "asha", name: "Asha", team: "mi", admin: true, purse: 4150, squad: 8 },
      { id: "ravi", name: "Ravi", team: "rcb", you: true, purse: 6200, squad: 7 },
      { id: "meera", name: "Meera", team: "csk", purse: 7800, squad: 6 },
      { id: "dev", name: "Dev", team: "kkr", purse: 20, squad: 12 },
    ];
  }
  const byId = (id) => S.owners.filter((o) => o.id === id)[0];
  const you = () => S.owners.filter((o) => o.you)[0];
  const isOut = (o) => o.squad >= SQUAD || o.purse < LOWEST_BASE;
  const outWhy = (o) => (o.squad >= SQUAD ? "squad full" : "purse spent");

  function makeLot(state, high) {
    const p = POOL[state.idx % POOL.length];
    state.lot = { p: p, high: high || null };
    state.lot.min = high ? high.amount + increment(high.amount) : p.base;
    state.max = {};
    state.owners.forEach((o) => {
      state.max[o.id] = Math.round((p.base * (1 + Math.random() * 4)) / 10) * 10;
    });
  }

  function seedLog() {
    return [
      { n: 19, player: "Virat Kohli", id: "ravi", amount: 1000 },
      { n: 20, player: "Virat Kohli", id: "meera", amount: 1100 },
      { n: 21, player: "Virat Kohli", id: "ravi", amount: 1200 },
      { n: 22, player: "Shreyas Iyer", id: "asha", amount: 650 },
      { n: 23, player: "Shreyas Iyer", id: "meera", amount: 700 },
      { n: 24, player: "Shreyas Iyer", id: "asha", amount: 800 },
    ];
  }

  function scene(over, high) {
    const state = {
      idx: 2,
      remaining: 34,
      sold: 18,
      unsold: [POOL[7], POOL[8], POOL[9]],
      log: seedLog(),
      seq: 24,
      owners: owners0(),
      phase: "bidding",
      paused: true,
      leftMs: 3000,
      endsAt: 0,
      result: null,
      hammerUntil: 0,
      lastBot: 0,
      max: {},
    };
    Object.keys(over || {}).forEach((k) => {
      state[k] = over[k];
    });
    makeLot(state, high);
    return state;
  }

  const SCENARIOS = {
    live() {
      const state = scene({
        idx: 0,
        remaining: 11,
        sold: 0,
        unsold: [],
        log: [],
        seq: 0,
        paused: false,
        leftMs: BID_MS,
        owners: [
          { id: "asha", name: "Asha", team: "mi", admin: true, purse: 10000, squad: 0 },
          { id: "ravi", name: "Ravi", team: "rcb", you: true, purse: 10000, squad: 0 },
          { id: "meera", name: "Meera", team: "csk", purse: 10000, squad: 0 },
          { id: "dev", name: "Dev", team: "kkr", purse: 10000, squad: 0 },
        ],
      });
      state.endsAt = Date.now() + BID_MS;
      return state;
    },
    open: () => scene({}, null),
    rival: () => scene({}, { id: "meera", amount: 350 }),
    leading: () => scene({}, { id: "ravi", amount: 350 }),
    "cant-afford"() {
      return scene({}, { id: "meera", amount: 6200 });
    },
    "squad-full"() {
      const state = scene({}, { id: "asha", amount: 450 });
      const me = state.owners[1];
      me.squad = 15;
      me.purse = 3100;
      return state;
    },
    "purse-empty"() {
      const state = scene({}, { id: "asha", amount: 300 });
      const me = state.owners[1];
      me.squad = 11;
      me.purse = 20;
      return state;
    },
    sold() {
      const state = scene({ phase: "hammer", leftMs: 0 }, { id: "asha", amount: 400 });
      state.result = { kind: "sold", p: state.lot.p, id: "asha", amount: 400 };
      return state;
    },
    unsold() {
      const state = scene({ phase: "hammer", leftMs: 0 }, null);
      state.result = { kind: "unsold", p: state.lot.p };
      return state;
    },
    complete() {
      const state = scene({ phase: "complete", remaining: 0, sold: 53, leftMs: 0 }, null);
      state.unsold = [POOL[7], POOL[8], POOL[9], POOL[10]];
      state.owners[0].squad = 15;
      state.owners[0].purse = 90;
      state.owners[1].squad = 15;
      state.owners[1].purse = 340;
      state.owners[2].squad = 14;
      state.owners[2].purse = 1250;
      state.owners[3].squad = 13;
      state.owners[3].purse = 20;
      return state;
    },
  };

  /* ---------------------------------------------------------------- voices */

  let politeTimer = 0;
  function say(text) {
    const el = $("[data-live]");
    if (!el) return;
    el.textContent = "";
    window.clearTimeout(politeTimer);
    politeTimer = window.setTimeout(() => {
      el.textContent = text;
    }, 60);
  }
  function alertSay(text) {
    const el = $("[data-alert]");
    if (!el) return;
    el.textContent = "";
    window.setTimeout(() => {
      el.textContent = text;
    }, 60);
  }
  const who = (o) => (o.you ? "You" : o.name + " (" + ABBR[o.team] + ")");

  /* ------------------------------------------------------------- the lot */

  function buildSlots() {
    const lot = $('[data-slot="lot"]');
    const actSlot = $('[data-slot="act"]');
    const ACT =
      '<div class="act" data-f="act"><button type="button" class="btn btn-primary bid-btn" data-bid aria-describedby="bid-note"></button>' +
      '<p class="note" id="bid-note" data-f="note"></p></div>' +
      '<div class="verdict" data-f="verdict" hidden></div>' +
      '<div class="out" data-f="out" hidden></div>';
    if (actSlot) actSlot.innerHTML = ACT;
    if (lot) {
      lot.innerHTML =
        '<article class="lot glass" data-lot>' +
        '<p class="lot-kicker" data-f="kicker"></p>' +
        '<div class="lot-who"><h2 class="player" data-f="name"></h2>' +
        '<p class="pills"><span class="pill" data-f="role"></span><span class="pill pill-cat" data-f="cat"></span></p></div>' +
        '<div class="timer" data-timer role="timer" aria-label="Time left on this lot">' +
        '<svg class="ring" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><circle class="ring-track" cx="22" cy="22" r="19"/><circle class="ring-fg" cx="22" cy="22" r="19" pathLength="1"/></svg>' +
        '<span class="secs"><span data-f="secs">5</span><span class="sr-only"> seconds left</span></span>' +
        '<span class="bar" aria-hidden="true"><i></i></span></div>' +
        '<dl class="figures">' +
        '<div class="fig inset"><dt>Base price</dt><dd data-f="base"></dd></div>' +
        '<div class="fig inset fig-bid"><dt>Current bid</dt><dd data-f="bid"></dd><dd class="holder" data-f="holder"></dd></div></dl>' +
        (actSlot ? "" : ACT) + "</article>" +
        '<section class="complete glass" data-complete hidden aria-labelledby="done-title">' +
        '<p class="lot-kicker">Auction complete</p><h2 id="done-title" class="player">The auction is over</h2>' +
        '<p class="done-text" data-f="done"></p>' +
        '<a class="btn btn-primary" href="#xi">Pick your starting XI</a></section>';
    }
  }

  const f = (name) => $('[data-f="' + name + '"]');
  function setF(name, text) {
    const el = f(name);
    if (el && el.textContent !== text) el.textContent = text;
    return el;
  }

  function lotNumber() {
    return S.sold + S.unsold.length + 1;
  }

  function renderLot() {
    const done = S.phase === "complete";
    const lotEl = $("[data-lot]");
    const doneEl = $("[data-complete]");
    if (lotEl) lotEl.hidden = done;
    if (doneEl) doneEl.hidden = !done;
    if (done) {
      const t = $('[data-f="done"]');
      if (t) {
        t.textContent =
          S.sold + " players sold and " + S.unsold.length + " unsold. Every squad and purse is final.";
      }
      return;
    }
    const L = S.lot;
    const me = you();
    setF("kicker", "Lot " + lotNumber() + (S.phase === "hammer" ? " · Hammer" : " · Now bidding"));
    setF("name", L.p.name);
    setF("role", ROLE[L.p.role]);
    const cat = setF("cat", CAT[L.p.cat]);
    if (cat) cat.setAttribute("data-cat", L.p.cat);
    setF("base", fmt(L.p.base));
    const bidEl = setF("bid", L.high ? fmt(L.high.amount) : "No bids yet");
    if (bidEl) bidEl.setAttribute("data-empty", L.high ? "false" : "true");
    const holder = L.high ? byId(L.high.id) : null;
    setF("holder", holder ? "Held by " + who(holder) : "Opens at " + fmt(L.p.base));

    const act = f("act");
    const verdict = f("verdict");
    const out = f("out");
    const timer = $("[data-lot] [data-timer]");
    const hammer = S.phase === "hammer";
    act.hidden = hammer || isOut(me);
    verdict.hidden = !hammer;
    out.hidden = hammer || !isOut(me);
    timer.hidden = hammer;

    if (hammer) {
      const r = S.result;
      if (r.kind === "sold") {
        const o = byId(r.id);
        verdict.setAttribute("data-kind", "sold");
        verdict.innerHTML =
          '<p class="stamp">Sold</p><p>' + r.p.name + " goes to " + (o.you ? "you" : o.name + " (" + ABBR[o.team] + ")") + " for " + fmt(r.amount) + ".</p>";
      } else {
        verdict.setAttribute("data-kind", "unsold");
        verdict.innerHTML =
          '<p class="stamp">Unsold</p><p>No bids for ' + r.p.name + ". The player joins the unsold pool.</p>";
      }
      return;
    }
    if (isOut(me)) {
      out.innerHTML =
        '<p class="out-title">You are out of this auction</p><p>' +
        (me.squad >= SQUAD
          ? "Your squad is full, 15 of 15."
          : "Your purse is spent. You have " + fmt(me.purse) + " and the lowest base price is " + fmt(LOWEST_BASE) + ".") +
        " You can keep watching, and the bid log and unsold pool stay open.</p>";
      return;
    }
    const btn = $("[data-bid]");
    const note = f("note");
    const leading = L.high && L.high.id === me.id;
    const short = me.purse < L.min;
    let label;
    let disabled = false;
    let text;
    let tone = "";
    if (leading) {
      label = "You lead at " + fmt(L.high.amount);
      disabled = true;
      text = "Wait for the hammer, or for a rival to bid.";
    } else if (short) {
      label = "Bid " + fmt(L.min);
      disabled = true;
      tone = "warn";
      text = "Not enough purse. You have " + fmt(me.purse) + " and this bid is " + fmt(L.min) + ".";
    } else {
      label = "Bid " + fmt(L.min);
      text = L.high ? "Beats " + (holder.you ? "your" : holder.name + "’s") + " " + fmt(L.high.amount) + "." : "Opens the bidding at the base price.";
    }
    btn.textContent = label;
    btn.setAttribute("aria-disabled", disabled ? "true" : "false");
    btn.setAttribute("data-leading", leading ? "true" : "false");
    note.textContent = text;
    note.setAttribute("data-tone", tone);
  }

  /* --------------------------------------------------------------- timer */

  function renderTimer() {
    const s = Math.max(0, Math.ceil(S.leftMs / 1000));
    setF("secs", String(s));
    const t = $("[data-lot] [data-timer]");
    if (t) t.setAttribute("data-urgent", S.leftMs <= 2000 && S.phase === "bidding" ? "true" : "false");
  }

  function restartTimerAnim() {
    const elapsed = BID_MS - S.leftMs;
    $$("[data-lot] .bar i").forEach((el) => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "drain " + BID_MS + "ms linear " + -elapsed + "ms forwards";
      el.style.animationPlayState = S.paused ? "paused" : "running";
    });
    $$("[data-lot] .ring-fg").forEach((el) => {
      el.style.animation = "none";
      void el.getBoundingClientRect();
      el.style.animation = "ringdrain " + BID_MS + "ms linear " + -elapsed + "ms forwards";
      el.style.animationPlayState = S.paused ? "paused" : "running";
    });
  }

  /* ------------------------------------------------------ other sections */

  function renderStatus() {
    const el = $('[data-slot="status"]');
    if (!el) return;
    const items = [
      ["Sold", S.sold],
      ["Unsold", S.unsold.length],
      ["Left", S.remaining],
    ];
    el.innerHTML = items
      .map(
        (it) =>
          '<div class="stat inset"><dt class="stat-l">' + it[0] + '</dt><dd class="stat-n" data-n="' + it[0].toLowerCase() + '">' + it[1] + "</dd></div>",
      )
      .join("");
  }

  function ownerState(o) {
    if (S.phase === "complete") return { key: "done", text: o.squad >= SQUAD ? "Squad complete" : "Squad " + o.squad + " of " + SQUAD };
    if (isOut(o)) return { key: "out", text: "Out · " + outWhy(o) };
    if (S.lot && S.lot.high && S.lot.high.id === o.id && S.phase === "bidding") return { key: "leading", text: "Leading" };
    if (S.lot && S.phase === "bidding" && o.purse < S.lot.min) return { key: "priced", text: "Priced out of this lot" };
    return { key: "in", text: "Still bidding" };
  }

  function renderOwners() {
    const el = $('[data-slot="owners"]');
    if (!el) return;
    el.innerHTML = S.owners
      .map((o, i) => {
        const st = ownerState(o);
        let pips = "";
        for (let n = 0; n < SQUAD; n += 1) pips += n < o.squad ? "<i data-on></i>" : "<i></i>";
        return (
          '<li class="o" style="--i:' + i + ';--p:' + Math.min(1, o.purse / 10000) + '" data-state="' + st.key + '" data-you="' + !!o.you + '" data-admin="' + !!o.admin + '">' +
          '<span class="o-abbr">' + ABBR[o.team] + '<span class="sr-only"> ' + TEAM[o.team] + "</span></span>" +
          '<span class="o-main"><span class="o-name"><strong>' + o.name + "</strong>" +
          (o.admin ? ' <span class="badge badge-admin">Admin</span>' : "") +
          (o.you ? ' <span class="badge badge-you">You</span>' : "") +
          '</span><span class="o-state">' + st.text + "</span></span>" +
          '<span class="o-purse"><span class="o-k">Purse</span><span class="o-v">' + fmt(o.purse) + "</span></span>" +
          '<span class="o-squad"><span class="o-k">Squad</span><span class="o-v">' + o.squad + " of " + SQUAD + '</span><span class="pips" aria-hidden="true">' + pips + "</span></span>" +
          '<span class="o-bar" aria-hidden="true"><i></i></span></li>'
        );
      })
      .join("");
  }

  function renderLists() {
    const log = $('[data-list="log"]');
    if (log) {
      log.innerHTML = S.log.length
        ? S.log
            .slice()
            .reverse()
            .slice(0, 40)
            .map((e) => {
              const o = byId(e.id);
              return '<li class="row-item"><span class="row-n">#' + e.n + '</span><span class="row-main"><strong>' + e.player + "</strong><span>" + who(o) + '</span></span><span class="row-amt">' + fmt(e.amount) + "</span></li>";
            })
            .join("")
        : '<li class="row-empty">No bids yet.</li>';
    }
    const un = $('[data-list="unsold"]');
    if (un) {
      un.innerHTML = S.unsold.length
        ? S.unsold
            .map(
              (p) =>
                '<li class="row-item"><span class="row-n">' + ROLE[p.role].charAt(0) + '</span><span class="row-main"><strong>' + p.name + "</strong><span>" + ROLE[p.role] + " · " + CAT[p.cat] + '</span></span><span class="row-amt">' + fmt(p.base) + "</span></li>",
            )
            .join("")
        : '<li class="row-empty">No unsold players yet.</li>';
    }
    $$('[data-count="log"]').forEach((c) => {
      c.textContent = String(S.log.length);
    });
    $$('[data-count="unsold"]').forEach((c) => {
      c.textContent = String(S.unsold.length);
    });
  }

  function renderAll() {
    $$('[data-slot="lobby"]').forEach((el) => {
      el.textContent = LOBBY;
    });
    document.title = "Auction · " + LOBBY + " · Prototype";
    renderStatus();
    renderOwners();
    renderLot();
    renderLists();
    renderTimer();
    const pause = $("[data-pause]");
    if (pause) {
      pause.setAttribute("aria-pressed", S.paused ? "true" : "false");
      pause.textContent = S.paused ? "Resume timer" : "Pause timer";
    }
  }

  /* ------------------------------------------------------------- the flow */

  function place(o) {
    const L = S.lot;
    const amount = L.min;
    S.seq += 1;
    S.log.push({ n: S.seq, player: L.p.name, id: o.id, amount: amount });
    const prev = L.high ? byId(L.high.id) : null;
    L.high = { id: o.id, amount: amount };
    L.min = amount + increment(amount);
    S.leftMs = BID_MS;
    S.endsAt = Date.now() + BID_MS;
    S.paused = false;
    S.lastBot = Date.now();
    renderAll();
    restartTimerAnim();
    const bid = $('[data-f="bid"]');
    if (bid) {
      bid.classList.remove("bump");
      void bid.offsetWidth;
      bid.classList.add("bump");
    }
    if (o.you) {
      say("You lead at " + spoken(amount) + ".");
    } else if (prev && prev.you) {
      alertSay("Outbid. " + o.name + " leads at " + spoken(amount) + ".");
    } else {
      say(o.name + " bid " + spoken(amount) + ".");
    }
  }

  function eligibleRival() {
    const L = S.lot;
    return S.owners.filter(
      (o) => !o.you && !isOut(o) && o.purse >= L.min && !(L.high && L.high.id === o.id),
    );
  }

  function botsAct() {
    if (Date.now() - S.lastBot < 800) return;
    const pool = eligibleRival().filter((o) => S.max[o.id] >= S.lot.min);
    for (let i = 0; i < pool.length; i += 1) {
      if (Math.random() < 0.2) {
        place(pool[i]);
        return;
      }
    }
  }

  function hammer() {
    const L = S.lot;
    S.phase = "hammer";
    S.leftMs = 0;
    S.hammerUntil = Date.now() + HAMMER_MS;
    if (L.high) {
      const o = byId(L.high.id);
      o.purse -= L.high.amount;
      o.squad += 1;
      S.sold += 1;
      S.result = { kind: "sold", p: L.p, id: o.id, amount: L.high.amount };
      say("Sold. " + L.p.name + " to " + (o.you ? "you" : o.name) + " for " + spoken(L.high.amount) + ".");
    } else {
      S.unsold.push(L.p);
      S.result = { kind: "unsold", p: L.p };
      say("Unsold. No bids for " + L.p.name + ".");
    }
    renderAll();
  }

  function advance() {
    if (S.remaining <= 0 || S.owners.every(isOut)) {
      S.phase = "complete";
      renderAll();
      say("The auction is complete. " + S.sold + " players sold and " + S.unsold.length + " unsold.");
      return;
    }
    S.remaining -= 1;
    S.idx += 1;
    S.phase = "bidding";
    makeLot(S, null);
    S.leftMs = BID_MS;
    S.endsAt = Date.now() + BID_MS;
    S.lastBot = Date.now();
    renderAll();
    restartTimerAnim();
    say("Next player: " + S.lot.p.name + ", " + ROLE[S.lot.p.role] + ", base price " + spoken(S.lot.p.base) + ".");
  }

  function tick() {
    if (S.phase === "bidding" && !S.paused) {
      S.leftMs = Math.max(0, S.endsAt - Date.now());
      botsAct();
      if (S.leftMs <= 0) {
        hammer();
        return;
      }
      renderTimer();
    } else if (S.phase === "hammer" && !S.paused && Date.now() >= S.hammerUntil) {
      advance();
    }
  }

  function load(id) {
    S = SCENARIOS[id]();
    renderAll();
    restartTimerAnim();
    const names = {
      live: "Live auction. Rivals bid and the timer runs.",
      open: "Lot open with no bids.",
      rival: "A rival leads and you can outbid.",
      leading: "You lead the bidding.",
      "cant-afford": "The next bid is more than your purse.",
      "squad-full": "You are out: your squad is full.",
      "purse-empty": "You are out: your purse is spent.",
      sold: "The hammer fell: sold.",
      unsold: "The hammer fell: unsold.",
      complete: "The auction is complete.",
    };
    say(names[id]);
  }

  /* -------------------------------------------------------------- drawers */

  function drawer(name) {
    return $('[data-drawer="' + name + '"]');
  }
  function closeAll(returnFocus) {
    $$("[data-drawer]").forEach((d) => {
      if (!d.hidden && d.getAttribute("data-mode") === "sheet") d.hidden = true;
    });
    $$("[data-open]").forEach((t) => {
      const d = drawer(t.getAttribute("data-open"));
      if (d && d.hidden) t.setAttribute("aria-expanded", "false");
    });
    const back = $("[data-backdrop]");
    if (back) back.hidden = true;
    if (returnFocus && lastFocus) lastFocus.focus();
  }
  function toggle(name, trigger) {
    const d = drawer(name);
    if (!d) return;
    const open = d.hidden;
    if (d.getAttribute("data-mode") === "sheet") {
      closeAll(false);
      if (open) {
        lastFocus = trigger;
        d.hidden = false;
        const back = $("[data-backdrop]");
        if (back) back.hidden = false;
        const h = $("h2", d);
        if (h) h.focus();
        trigger.setAttribute("aria-expanded", "true");
      }
      return;
    }
    d.hidden = !open;
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function trap(e) {
    const open = $$('[data-drawer][data-mode="sheet"]').filter((d) => !d.hidden)[0];
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeAll(true);
      return;
    }
    if (e.key !== "Tab") return;
    const items = $$('button, [href], [tabindex="0"]', open).filter((n) => !n.disabled);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === $("h2", open))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ----------------------------------------------------------------- boot */

  function boot() {
    buildSlots();
    load("live");
    window.setTimeout(() => document.body.setAttribute("data-ready", "true"), 1400);
    window.setInterval(tick, 150);
    document.addEventListener("click", (e) => {
      const t = e.target.closest ? e.target.closest("[data-bid],[data-open],[data-close],[data-backdrop],[data-rival],[data-pause]") : null;
      if (!t) return;
      if (t.hasAttribute("data-bid")) {
        if (t.getAttribute("aria-disabled") === "true" || S.phase !== "bidding") return;
        place(you());
      } else if (t.hasAttribute("data-open")) {
        toggle(t.getAttribute("data-open"), t);
      } else if (t.hasAttribute("data-close") || t.hasAttribute("data-backdrop")) {
        closeAll(true);
      } else if (t.hasAttribute("data-rival")) {
        if (S.phase !== "bidding") {
          say("No lot is open to bid on.");
          return;
        }
        const r = eligibleRival();
        if (r.length) place(r[0]);
        else say("No rival can bid on this lot.");
      } else if (t.hasAttribute("data-pause")) {
        S.paused = !S.paused;
        if (!S.paused) {
          S.endsAt = Date.now() + S.leftMs;
          S.hammerUntil = Date.now() + HAMMER_MS;
        }
        renderAll();
        restartTimerAnim();
      }
    });
    document.addEventListener("keydown", trap);
    const sel = $("[data-scenario]");
    if (sel) {
      sel.addEventListener("change", () => {
        closeAll(false);
        load(sel.value);
      });
    }
  }
  boot();
})();
