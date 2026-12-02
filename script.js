/* =========================================================
   Mental Health Score Prediction – single-screen logic
   Modules: CONFIG · helpers · validation · API · panel state ·
            wiring
   ========================================================= */
"use strict";

/* ---------- CONFIG ---------- */
const CONFIG = {
  API_URL: "https://mental-health-score-prediction-uzie.onrender.com/predict",
  TIMEOUT_MS: 60000,
  // The backend does not document a scale. This assumes a 1–10 scale where
  // a higher score means better mental health. Change here if yours differs.
  SCORE_MIN: 1,
  SCORE_MAX: 10,
  BANDS: [
    { max: 5,  tone: "low",  emoji: "😟", title: "Not good",  text: "Your habits point to a lower mental health score.",
      tips: [["💬", "Talk to a counsellor or someone you trust"], ["😴", "Protect your sleep: aim for 7–9 hours"], ["🏃", "Add a short daily walk or workout"]] },
    { max: 7,  tone: "good", emoji: "🙂", title: "Good",      text: "Your habits point to a healthy score, with room to improve.",
      tips: [["⚖️", "Keep a steady sleep schedule"], ["📵", "Take regular breaks from social media"], ["🏃", "Stay active on most days"]] },
    { max: 10, tone: "high", emoji: "😄", title: "Very good", text: "Your habits point to a strong mental health score.",
      tips: [["🌟", "Keep up your current routine"], ["🤝", "Stay connected with friends and family"], ["😴", "Keep your sleep consistent"]] }
  ],
  // Must match the values accepted by main.py
  COUNTRIES: ["India", "USA", "Canada", "Australia", "UK", "Germany", "Mexico", "Turkey", "France", "Other"],
  PLATFORMS: ["Facebook", "LinkedIn", "Instagram", "Snapchat", "Twitter", "YouTube", "TikTok", "LINE", "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"]
};

/* ---------- DOM ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const form = $("#assessmentForm");
const panel = $("#resultPanel");
const arc = $("#gaugeArc");

function fillSelect(id, values) {
  const el = document.getElementById(id);
  values.forEach(v => el.add(new Option(v, v)));
}

/* ---------- Validation (mirrors main.py's Pydantic model) ---------- */
const RULES = {
  age:                     { type: "int",    min: 10, max: 100,  label: "Age" },
  gender:                  { type: "choice", label: "Gender" },
  country:                 { type: "choice", label: "Country" },
  academic_level:          { type: "choice", label: "Academic level" },
  most_used_platform:      { type: "choice", label: "Platform" },
  purpose_of_use:          { type: "choice", label: "Purpose" },
  avg_daily_usage_hours:   { type: "float",  min: 0, max: 24,    label: "Daily use" },
  daily_unlocks:           { type: "int",    min: 0, max: 5000,  label: "Phone unlocks" },
  study_hours:             { type: "float",  min: 0, max: 24,    label: "Study hours" },
  physical_activity_hours: { type: "float",  min: 0, max: 24,    label: "Physical activity" },
  sleep_hours_per_night:   { type: "float",  min: 0, max: 24,    label: "Sleep" },
  stress_level:            { type: "choice", label: "Stress level" }
};

function markInvalid(name, bad) {
  if (name === "stress_level") { $("#stressGroup").classList.toggle("invalid-group", bad); return; }
  form.elements[name].classList.toggle("invalid", bad);
}
function clearInvalid() { Object.keys(RULES).forEach(n => markInvalid(n, false)); setMsg(""); }
function setMsg(text) { $("#formMsg").textContent = text; }

/**
 * Validate and build the JSON payload. Keys match the backend field names.
 * @returns {{ok: boolean, payload: object, firstBad: string|null, message: string}}
 */
function collectAndValidate() {
  const payload = {};
  let firstBad = null, message = "";
  const fail = (name, msg) => { markInvalid(name, true); if (!firstBad) { firstBad = name; message = msg; } };

  for (const [name, rule] of Object.entries(RULES)) {
    markInvalid(name, false);
    const raw = String(form.elements[name].value ?? "").trim();
    if (raw === "") { fail(name, `${rule.label}: ${rule.type === "choice" ? "choose an option." : "enter a value."}`); continue; }
    if (rule.type === "choice") { payload[name] = raw; continue; }

    const num = Number(raw);
    if (!Number.isFinite(num)) { fail(name, `${rule.label}: enter a valid number.`); continue; }
    if (rule.type === "int" && !Number.isInteger(num)) { fail(name, `${rule.label}: use a whole number.`); continue; }
    if (num < rule.min || num > rule.max) { fail(name, `${rule.label}: enter ${rule.min} to ${rule.max}.`); continue; }
    payload[name] = num;
  }

  // A day only has 24 hours.
  if (!firstBad) {
    const total = payload.sleep_hours_per_night + payload.study_hours + payload.physical_activity_hours;
    if (total > 24) fail("sleep_hours_per_night", `Sleep, study and activity total ${total} h, more than a day.`);
  }
  return { ok: !firstBad, payload, firstBad, message };
}

/* ---------- API ---------- */
/** POST the payload to FastAPI and return the predicted score. */
async function requestPrediction(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CONFIG.TIMEOUT_MS);
  let res;
  try {
    res = await fetch(CONFIG.API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
  } catch (err) {
    if (err.name === "AbortError") throw new Error("The server took too long to respond. Try again.");
    throw new Error("Cannot reach the server at 127.0.0.1:2200. Start it with: python -m uvicorn main:app --port 2200 --reload");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let detail = "";
    try {
      const body = await res.json();
      detail = Array.isArray(body.detail)
        ? body.detail.map(d => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`).join("; ")
        : String(body.detail || "");
    } catch (_) { /* not JSON */ }
    if (res.status === 422) throw new Error(`The server rejected the input. ${detail}`);
    throw new Error(`The server returned error ${res.status}. ${detail || "Check the uvicorn terminal for details."}`);
  }

  const score = Number((await res.json()).predicted_mental_health_score);
  if (!Number.isFinite(score)) throw new Error("The server response had no valid score.");
  return score;
}

/* ---------- Result panel (states: idle · loading · result · error) ---------- */
function setState(state) { panel.dataset.state = state; }

function bandFor(score) {
  return CONFIG.BANDS.find(b => score <= b.max) || CONFIG.BANDS[CONFIG.BANDS.length - 1];
}

/**
 * Build up to 3 suggestions: tips based on the person's own answers first,
 * then the generic tips for their score band.
 */
function buildTips(band, p) {
  const t = [];
  if (p.sleep_hours_per_night < 7) t.push(["😴", "Aim for 7–9 hours of sleep each night"]);
  if (p.avg_daily_usage_hours > 5) t.push(["📱", "Try bringing social media down to 3–4 hours a day"]);
  if (p.physical_activity_hours < 1) t.push(["🏃", "Add 30–60 minutes of movement every day"]);
  if (p.stress_level === "High" || p.stress_level === "Very High") t.push(["🧘", "Take short breaks and talk to someone you trust about stress"]);
  if (p.daily_unlocks > 100) t.push(["🔕", "Mute notifications to cut down phone checking"]);
  for (const g of band.tips) { if (t.length >= 3) break; if (!t.some(x => x[0] === g[0])) t.push(g); }
  return t.slice(0, 3);
}

function showResult(score, payload) {
  const { SCORE_MIN: lo, SCORE_MAX: hi } = CONFIG;
  const pct = Math.min(1, Math.max(0, (score - lo) / (hi - lo)));
  const band = bandFor(score);

  countUp($("#scoreValue"), score);
  $("#scoreScale").textContent = `out of ${hi}`;
  $("#scoreBand").textContent = band.title;
  $("#scoreMessage").textContent = band.text;
  $("#scoreEmoji").textContent = band.emoji;
  const list = $("#scoreTips"); list.textContent = "";
  buildTips(band, payload).forEach(([icon, text]) => {
    const li = document.createElement("li");
    const s = document.createElement("span"); s.textContent = icon;
    li.append(s, document.createTextNode(text)); list.appendChild(li);
  });
  panel.dataset.tone = band.tone;
  setState("result");
  launchConfetti();

  arc.style.strokeDashoffset = 100;                     // start empty, then animate
  requestAnimationFrame(() => requestAnimationFrame(() => { arc.style.strokeDashoffset = 100 - pct * 100; }));
}

function showError(message) { $("#errorText").textContent = message; setState("error"); }

function resetPanel() {
  arc.style.strokeDashoffset = 100;
  $("#scoreValue").textContent = "–";
  $("#scoreScale").textContent = "";
  $("#scoreEmoji").textContent = "";
  panel.dataset.tone = "";
  setState("idle");
}

/* ---------- Count-up number + confetti blast ---------- */
function countUp(el, to, ms = 1000) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / ms), eased = 1 - Math.pow(1 - k, 3);
    el.textContent = Number.isInteger(to) ? Math.round(to * eased) : (to * eased).toFixed(1);
    if (k < 1) requestAnimationFrame(step); else el.textContent = to;
  };
  requestAnimationFrame(step);
}


/** Burst of multicoloured confetti that bounces around the screen for ~2 seconds. */
function launchConfetti(duration = 2400) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let cv = $("#confetti");
  if (!cv) { cv = document.createElement("canvas"); cv.id = "confetti"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv); }
  const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);

  // Blast from the middle of the gauge
  const r = $("#resultPanel").getBoundingClientRect();
  const ox = r.left + r.width / 2, oy = r.top + r.height * 0.4;
  const colors = ["#FF5A5F", "#FFB400", "#2FB5A8", "#5B8DB8", "#B9F0D2", "#FF8FD8", "#7C5CFF", "#FFD93D"];
  const parts = Array.from({ length: 170 }, () => {
    const a = Math.random() * Math.PI * 2, s = 6 + Math.random() * 13;
    return { x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, size: 6 + Math.random() * 7,
             color: colors[Math.floor(Math.random() * colors.length)], round: Math.random() < 0.3,
             rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4 };
  });

  const t0 = performance.now();
  let last = t0;
  (function frame(now) {
    const dt = Math.min(2, (now - last) / 16.7); last = now;
    const life = now - t0, fade = life > duration - 500 ? Math.max(0, (duration - life) / 500) : 1;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = fade;
    for (const p of parts) {
      p.vy += 0.38 * dt; p.vx *= 0.995; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > H - p.size) { p.y = H - p.size; p.vy *= -0.62; p.vx *= 0.9; }   // bounce on the floor
      if (p.x < 0 || p.x > W) { p.vx *= -0.8; p.x = Math.min(W, Math.max(0, p.x)); } // bounce off the sides
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, 6.28); ctx.fill(); }
      else ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (life < duration) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  })(t0);
}

/* ---------- Wiring ---------- */
function syncUsage() { $("#usageOut").textContent = `${Number($("#avg_daily_usage_hours").value).toFixed(1)} h`; }

async function onSubmit(e) {
  e.preventDefault();
  setMsg("");
  const { ok, payload, firstBad, message } = collectAndValidate();
  if (!ok) {
    setMsg(message);
    const el = form.elements[firstBad];
    (el instanceof RadioNodeList ? el[0] : el).focus();
    return;
  }
  $("#predictBtn").disabled = true;
  setState("loading");
  try {
    showResult(await requestPrediction(payload), payload);
  } catch (err) {
    showError(err.message);
  } finally {
    $("#predictBtn").disabled = false;
  }
}

function resetAll() {
  form.reset();
  setTimeout(() => { syncUsage(); clearInvalid(); resetPanel(); }, 0);
}

function init() {
  fillSelect("country", CONFIG.COUNTRIES);
  fillSelect("most_used_platform", CONFIG.PLATFORMS);
  syncUsage();

  $("#avg_daily_usage_hours").addEventListener("input", syncUsage);
  form.addEventListener("submit", onSubmit);
  form.addEventListener("reset", resetAll);
  form.addEventListener("input", e => { if (e.target.name) { markInvalid(e.target.name, false); setMsg(""); } });

  $("#againBtn").addEventListener("click", resetAll);
  $("#retryBtn").addEventListener("click", () => setState("idle"));

  // Info dialog (How it works · About · Privacy)
  const dlg = $("#infoDialog");
  $("#infoBtn").addEventListener("click", () => dlg.showModal());
  $("#closeInfo").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
}

document.addEventListener("DOMContentLoaded", init);
