/* ══════════════════════════
   CANVAS — particles & lightning
══════════════════════════ */
const cv = document.getElementById("cv");
const ctx = cv.getContext("2d");
function resize() {
  cv.width = innerWidth;
  cv.height = innerHeight;
}
resize();
window.addEventListener("resize", resize);

let particles = [];
let lightnings = [];
let charge = 0;
let charging = false;
let exploded = false;
let chargeInterval = null;
let roundIdx = 0;

/* ── FLOATING AMBIENT PARTICLES ── */
function spawnAmbient() {
  const cx = innerWidth / 2,
    cy = innerHeight / 2;
  const angle = Math.random() * Math.PI * 2;
  const dist = 60 + Math.random() * 60;
  particles.push({
    x: cx + Math.cos(angle) * dist,
    y: cy + Math.sin(angle) * dist,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -(0.3 + Math.random() * 0.6),
    size: 0.5 + Math.random() * 1.5,
    life: 1,
    decay: 0.008 + Math.random() * 0.006,
    color: `hsl(${20 + Math.random() * 30},100%,${50 + Math.random() * 20}%)`,
    type: "ambient",
  });
}

/* ── ORBIT PARTICLES ── */
function spawnOrbit() {
  const cx = innerWidth / 2,
    cy = innerHeight / 2;
  const angle = Math.random() * Math.PI * 2;
  const radius = 90 + Math.random() * 40;
  const speed = (Math.random() > 0.5 ? 1 : -1) * (0.02 + Math.random() * 0.015);
  particles.push({
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
    angle,
    radius,
    speed,
    orbitCx: cx,
    orbitCy: cy,
    size: 1 + Math.random() * 2.5,
    life: 1,
    decay: 0.004 + Math.random() * 0.003,
    color: `hsl(${10 + Math.random() * 40},100%,${55 + charge * 0.3}%)`,
    type: "orbit",
  });
}

/* ── EXPLOSION PARTICLES ── */
function explodeParticles(cx, cy) {
  const count = 120 + Math.floor(charge * 0.8);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 14;
    const hue = 10 + Math.random() * 40;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 2 + Math.random() * 6,
      life: 1,
      decay: 0.012 + Math.random() * 0.018,
      color: `hsl(${hue},100%,${55 + Math.random() * 25}%)`,
      type: "explode",
      trail: [],
    });
  }
  // sparks
  for (let i = 0; i < 60; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 6 + Math.random() * 20;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 0.8 + Math.random() * 1.5,
      life: 1,
      decay: 0.02 + Math.random() * 0.025,
      color: "white",
      type: "spark",
    });
  }
}

/* ── LIGHTNING ── */
function makeLightning() {
  const cx = innerWidth / 2,
    cy = innerHeight / 2;
  const angle = Math.random() * Math.PI * 2;
  const len = 40 + Math.random() * 80;
  const pts = [{ x: cx, y: cy }];
  let ax = cx,
    ay = cy;
  for (let i = 0; i < 6; i++) {
    ax += (Math.cos(angle + (Math.random() - 0.5) * 1.2) * len) / 6;
    ay += (Math.sin(angle + (Math.random() - 0.5) * 1.2) * len) / 6;
    pts.push({ x: ax, y: ay });
  }
  lightnings.push({
    pts,
    life: 1,
    decay: 0.15 + Math.random() * 0.1,
    width: 1 + Math.random() * 1.5,
    color: `hsl(${20 + Math.random() * 30},100%,80%)`,
  });
}

/* ── DRAW LOOP ── */
(function loop() {
  requestAnimationFrame(loop);
  ctx.fillStyle = "rgba(6,6,8,.35)";
  ctx.fillRect(0, 0, cv.width, cv.height);

  // ambient spawn
  if (charge > 5 && Math.random() < charge * 0.003) spawnAmbient();
  if (charge > 20 && Math.random() < charge * 0.006) spawnOrbit();
  if (charge > 50 && Math.random() < 0.35) makeLightning();

  // draw lightnings
  lightnings = lightnings.filter((l) => l.life > 0);
  lightnings.forEach((l) => {
    ctx.beginPath();
    ctx.moveTo(l.pts[0].x, l.pts[0].y);
    for (let i = 1; i < l.pts.length; i++) ctx.lineTo(l.pts[i].x, l.pts[i].y);
    ctx.strokeStyle = l.color
      .replace(")", `,${l.life})`)
      .replace("hsl(", "hsla(");
    ctx.lineWidth = l.width;
    ctx.stroke();
    l.life -= l.decay;
  });

  // draw particles
  particles = particles.filter((p) => p.life > 0);
  particles.forEach((p) => {
    if (p.type === "orbit") {
      p.angle += p.speed;
      p.x = p.orbitCx + Math.cos(p.angle) * p.radius;
      p.y = p.orbitCy + Math.sin(p.angle) * p.radius;
    } else {
      if (p.type === "explode" || p.type === "spark") {
        p.vx *= 0.97;
        p.vy += 0.12;
        p.vy *= 0.99;
      }
      p.x += p.vx || 0;
      p.y += p.vy || 0;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life;
    ctx.fill();
    ctx.globalAlpha = 1;
    p.life -= p.decay;
  });
})();

/* ══════════════════════════
   MESSAGES
══════════════════════════ */
const MSGS = [
  {
    line1: "HAPPY",
    line2: "WEDNESDAY",
    line3: "MBA LULU",
    sub: "Halfway through the week!",
    quote:
      "Semangat buat hari ini Mba. Semoga semua urusan lancar dan tetap tenang :).",
    hue: 25,
  },
  {
    line1: "SEMANGAT",
    line2: "KERJA",
    line3: "HARI INI",
    sub: "You've got this!",
    quote:
      "Jangan lupa istirahat. Fokus satu-satu biar nggak pusing liat tumpukan email xixixixi.",
    hue: 15,
  },
  {
    line1: "TENANG",
    line2: "DAN",
    line3: "FOKUS",
    sub: "Stay steady, stay awesome.",
    quote:
      "Selamat beraktivitas, Mba. Awali hari dengan tenang, insyaallah semuanya bakal terasa lebih ringan.",
    hue: 30,
  },
  {
    line1: "HAVE A",
    line2: "GOOD",
    line3: "DAY",
    sub: "Sending positive vibes only",
    quote:
      "Semoga hari Rabu, penuh dengan berita baik dan pekerjaan yang menyenangkan buat Mba Lulu.",
    hue: 20,
  },
  {
    line1: "REHAT",
    line2: "SEJENAK",
    line3: "MBA",
    sub: "Don't forget to breathe",
    quote:
      "Kalau udah kerasa capek, tarik napas dulu and Keep Fighting!",
    hue: 10,
  },
];

/* ══════════════════════════
   CHARGE MECHANIC
══════════════════════════ */
function startCharge(e) {
  if (e) e.preventDefault();
  if (exploded) return;
  charging = true;

  chargeInterval = setInterval(() => {
    if (!charging) return;
    charge = Math.min(100, charge + 1.6);
    updateChargeVisuals();
    if (charge >= 100) {
      clearInterval(chargeInterval);
      triggerExplosion();
    }
  }, 30);
}

function stopCharge() {
  charging = false;
  clearInterval(chargeInterval);
  // slowly decay if not exploded
  if (!exploded && charge > 0) {
    const decay = setInterval(() => {
      if (charging || exploded) {
        clearInterval(decay);
        return;
      }
      charge = Math.max(0, charge - 1.2);
      updateChargeVisuals();
      if (charge <= 0) clearInterval(decay);
    }, 40);
  }
}

function updateChargeVisuals() {
  const pct = Math.round(charge);
  document.getElementById("charge-pct").textContent = pct;
  document.getElementById("chargeBar").style.width = pct + "%";

  const btn = document.getElementById("core-btn");
  const icon = document.getElementById("coreIcon");
  const lbl = document.getElementById("coreLabel");
  const root = document.getElementById("root");

  btn.className = "";
  root.className = "";

  if (charge < 30) {
    lbl.textContent = "HOLD";
    icon.textContent = "⚛";
  } else if (charge < 60) {
    btn.classList.add("c1");
    lbl.textContent = "CHARGING";
    icon.textContent = "⚡";
    root.classList.add("shake-sm");
  } else if (charge < 85) {
    btn.classList.add("c2");
    lbl.textContent = "CRITICAL";
    icon.textContent = "🔥";
    root.classList.add("shake-md");
    if (charge > 70 && Math.random() < 0.2) addCrack();
  } else {
    btn.classList.add("c3");
    lbl.textContent = "MELTDOWN";
    icon.textContent = "💥";
    root.classList.add("shake-lg");
    if (Math.random() < 0.35) addCrack();
  }

  // update hold hint
  const hints = [
    "TAHAN TOMBOL UNTUK MENGISI ENERGI",
    "TERUS... JANGAN LEPAS...",
    "HAMPIR MELEDAK!!!",
    "KRITIS — LEPAAAAAS!!!",
  ];
  const hi = charge < 25 ? 0 : charge < 55 ? 1 : charge < 80 ? 2 : 3;
  document.getElementById("holdHint").textContent = hints[hi];
  document.getElementById("holdHint").style.color =
    charge > 80 ? "rgba(255,60,0,.8)" : "rgba(255,255,255,.15)";
}

function addCrack() {
  const btn = document.getElementById("core-btn");
  const crack = document.createElement("div");
  crack.className = "crack-line";
  const ang = Math.random() * 360;
  const len = 20 + Math.random() * 60;
  const top = 20 + Math.random() * 120;
  crack.style.cssText = `width:${len}px;height:1px;top:${top}px;left:${
    80 - len / 2
  }px;--ang:${ang}deg;`;
  btn.appendChild(crack);
  setTimeout(() => crack.remove(), 1500);
}

/* ══════════════════════════
   EXPLOSION
══════════════════════════ */
function triggerExplosion() {
  if (exploded) return;
  exploded = true;

  const cx = innerWidth / 2,
    cy = innerHeight / 2;
  const msg = MSGS[roundIdx % MSGS.length];

  // hide button area
  document.getElementById("root").style.transition = "opacity .15s";
  document.getElementById("root").style.opacity = "0";

  // shards burst
  setTimeout(() => {
    spawnShards(cx, cy);
  }, 50);

  // shockwaves
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      const sw = document.createElement("div");
      sw.className = "shockwave";
      sw.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;z-index:55;pointer-events:none;border-color:rgba(255,${
        100 + i * 40
      },${i * 20},.${8 - i * 2})`;
      document.body.appendChild(sw);
      setTimeout(() => sw.remove(), 900);
    }, i * 120);
  }

  // particles
  explodeParticles(cx, cy);

  // flash
  setTimeout(() => {
    const f = document.getElementById("flash");
    f.style.background = `radial-gradient(circle at center, white, rgba(255,120,0,.8))`;
    f.style.transition = "none";
    f.style.opacity = "1";
    setTimeout(() => {
      f.style.transition = "opacity .6s ease";
      f.style.opacity = "0";
    }, 60);
  }, 200);

  // BIG flash
  setTimeout(() => {
    const f = document.getElementById("flash");
    f.style.background = "white";
    f.style.transition = "none";
    f.style.opacity = "1";
  }, 350);

  // reveal message
  setTimeout(() => {
    const f = document.getElementById("flash");
    f.style.transition = "opacity .5s ease";
    f.style.opacity = "0";
    showMessage(msg);
  }, 700);
}

function spawnShards(cx, cy) {
  const colors = ["#FF6B00", "#FF3A00", "#FFAA00", "#FF0000", "white"];
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("div");
    s.className = "shard";
    const size = 6 + Math.random() * 24;
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 150 + Math.random() * 250;
    const tx = Math.cos(angle) * dist,
      ty = Math.sin(angle) * dist;
    const rot = (Math.random() - 0.5) * 720;
    s.style.cssText = `
      left:${cx - size / 2}px;top:${cy - size / 2}px;
      width:${size}px;height:${size}px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      box-shadow:0 0 ${size}px currentColor;
      --tx:${tx}px;--ty:${ty}px;--rot:${rot}deg;--dur:${
      0.4 + Math.random() * 0.4
    }s;
      border-radius:${Math.random() > 0.5 ? "50%" : "3px"};
    `;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

/* ══════════════════════════
   MESSAGE REVEAL
══════════════════════════ */
function showMessage(msg) {
  const ms = document.getElementById("msg");
  ms.classList.add("on");

  // word lines
  const wordEl = document.getElementById("msg-word");
  wordEl.innerHTML = `
    <span class="reveal-line line1" style="animation-duration:.45s">${msg.line1}</span>
    <span class="reveal-line line2" style="animation-duration:.45s;animation-delay:.1s">${msg.line2}</span>
    <span class="reveal-line line3" style="animation-duration:.45s;animation-delay:.2s">${msg.line3}</span>
  `;
  wordEl.style.opacity = "1";
  setTimeout(() => {
    wordEl
      .querySelectorAll(".reveal-line")
      .forEach((l) => l.classList.add("go"));
  }, 80);

  // sub
  setTimeout(() => {
    document.getElementById("msg-sub").textContent = msg.sub;
    document.getElementById("msg-sub").classList.add("on");
  }, 600);

  // quote
  setTimeout(() => {
    document.getElementById("msg-quote").innerHTML = msg.quote;
    document.getElementById("msg-quote").classList.add("on");
  }, 900);

  // energy meter
  setTimeout(() => {
    const em = document.getElementById("eMeter");
    em.innerHTML = "";
    const barColors = [
      "#FF3A00",
      "#FF5500",
      "#FF7700",
      "#FF9900",
      "#FFB800",
      "#FFD600",
      "#FFF",
    ];
    for (let i = 0; i < 28; i++) {
      const b = document.createElement("div");
      b.className = "e-bar";
      const h = 8 + Math.random() * 22;
      b.style.cssText = `height:${h}px;--c:${
        barColors[Math.floor(i / 4)]
      };animation-delay:${i * 0.04}s`;
      em.appendChild(b);
      setTimeout(() => b.classList.add("go"), 50 + i * 35);
    }
    em.classList.add("on");
  }, 1100);

  // replay
  setTimeout(() => {
    document.getElementById("replay").classList.add("on");
  }, 1400);

  // continue explosion particles from canvas
  setTimeout(() => {
    const cx = innerWidth / 2,
      cy = innerHeight / 2;
    for (let i = 0; i < 3; i++)
      setTimeout(() => explodeParticles(cx, cy), i * 300);
  }, 100);
}

/* ══════════════════════════
   RESET
══════════════════════════ */
function resetAll() {
  roundIdx++;
  exploded = false;
  charge = 0;

  // hide msg
  const ms = document.getElementById("msg");
  ms.style.transition = "opacity .4s";
  ms.style.opacity = "0";
  setTimeout(() => {
    ms.classList.remove("on");
    ms.style.opacity = "";
    ms.style.transition = "";
    ["msg-sub", "msg-quote", "eMeter", "replay"].forEach((id) => {
      document.getElementById(id).classList.remove("on");
    });
    document.getElementById("msg-word").innerHTML = "";
    document.getElementById("msg-word").style.opacity = "0";

    // restore root
    const root = document.getElementById("root");
    root.className = "";
    root.style.opacity = "1";
    document.getElementById("core-btn").className = "";
    document.getElementById("coreIcon").textContent = "⚛";
    document.getElementById("coreLabel").textContent = "HOLD";
    document.getElementById("chargeBar").style.width = "0%";
    document.getElementById("charge-pct").textContent = "0";
    document.getElementById("holdHint").textContent =
      "TAHAN TOMBOL UNTUK MENGISI ENERGI";
    document.getElementById("holdHint").style.color = "";
    document.getElementById("flash").style.opacity = "0";
  }, 420);
}
