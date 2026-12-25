"use strict";

/* ---------- Interactive phone demo (sample messages) ---------- */
var SCENARIOS = {
  reminder: {
    desc: "Sarah books a haircut. She instantly gets a confirmation, then a friendly reminder the day before — and confirms with one tap. No forgotten appointments, no empty chair.",
    steps: [
      { from: "system", text: "Sample simulation — fictional salon, sample messages" },
      { from: "them", text: "Hi Sarah! You're booked at Glow Studio Salon 💇‍♀️\nHaircut with Mia — Sat, Jan 10 at 11:00 AM.\nReply C to confirm or R to reschedule." },
      { from: "me", text: "C" },
      { from: "them", text: "Perfect, see you Saturday! 🎉" },
      { from: "system", text: "— Friday, one day before —" },
      { from: "them", text: "Friendly reminder, Sarah: haircut tomorrow (Sat) at 11:00 AM with Mia at Glow Studio Salon. Reply Y if you're still coming." },
      { from: "me", text: "Y 👍" },
      { from: "them", text: "Great, your chair is reserved. See you tomorrow!" }
    ]
  },
  missed: {
    desc: "A new client calls while every stylist is busy. Instead of losing her to the next salon, she instantly gets a text and books by reply.",
    steps: [
      { from: "system", text: "Sample simulation — fictional salon, sample messages" },
      { from: "system", text: "📞 Missed call — Saturday 12:40 PM (all stylists busy)" },
      { from: "them", text: "Hi! Sorry we missed your call at Glow Studio Salon — we're with clients right now. How can we help? Reply here and we'll book you in. 💬" },
      { from: "me", text: "Hi! Do you have anything for balayage this week?" },
      { from: "them", text: "Yes! Mia has Thursday 2:00 PM or Friday 10:30 AM open. Which works for you?" },
      { from: "me", text: "Friday 10:30 please" },
      { from: "them", text: "Booked ✅ Balayage with Mia, Fri Jan 16 at 10:30 AM. We'll text a reminder the day before." }
    ]
  },
  review: {
    desc: "After a happy visit, the client gets one friendly text with a direct Google review link. Happy clients finally become public 5-star reviews.",
    steps: [
      { from: "system", text: "Sample simulation — fictional salon, sample messages" },
      { from: "system", text: "— 2 hours after Sarah's haircut —" },
      { from: "them", text: "Hi Sarah, thanks for visiting Glow Studio Salon today! How was your haircut with Mia? Reply 1–5 ⭐" },
      { from: "me", text: "5! Loved it 😍" },
      { from: "them", text: "That makes our day! Would you share it on Google? It takes 20 seconds and helps us a lot:\n👉 g.page/glow-studio-salon/review (sample link)" },
      { from: "me", text: "Done! ⭐⭐⭐⭐⭐" },
      { from: "them", text: "Thank you, Sarah! See you in 6 weeks 💛" }
    ]
  }
};

var phoneBody = document.getElementById("phoneBody");
var scenarioDesc = document.getElementById("scenarioDesc");
var playBtn = document.getElementById("playBtn");
var current = "reminder";
var timers = [];

function clearTimers() { timers.forEach(clearTimeout); timers = []; }
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

function setScenario(name) {
  current = name;
  document.querySelectorAll(".scenario").forEach(function (b) {
    b.classList.toggle("active", b.getAttribute("data-scenario") === name);
  });
  scenarioDesc.textContent = SCENARIOS[name].desc;
  clearTimers();
  phoneBody.innerHTML = "";
  playBtn.textContent = "▶ Play demo";
}

function addBubble(step) {
  var d = document.createElement("div");
  d.className = "bubble " + step.from;
  d.textContent = step.text;
  phoneBody.appendChild(d);
  requestAnimationFrame(function () { d.classList.add("show"); });
  phoneBody.scrollTop = phoneBody.scrollHeight;
}

function play() {
  clearTimers();
  phoneBody.innerHTML = "";
  playBtn.textContent = "↻ Restart demo";
  var steps = SCENARIOS[current].steps;
  var t = 350;
  steps.forEach(function (step) {
    if (step.from === "system") {
      later(function () { addBubble(step); }, t);
      t += 900;
    } else {
      var typingAt = t;
      later(function () {
        var ty = document.createElement("div");
        ty.className = "typing" + (step.from === "me" ? " me" : "");
        ty.innerHTML = "<i></i><i></i><i></i>";
        ty.id = "typingEl";
        phoneBody.appendChild(ty);
      }, typingAt);
      t += 950;
      later(function () {
        var ty = document.getElementById("typingEl");
        if (ty) ty.remove();
        addBubble(step);
      }, t);
      t += 1250;
    }
  });
}

document.querySelectorAll(".scenario").forEach(function (b) {
  b.addEventListener("click", function () { setScenario(b.getAttribute("data-scenario")); play(); });
});
playBtn.addEventListener("click", play);
setScenario("reminder");

/* ---------- Dashboard charts (sample data, plain canvas) ---------- */
function setupCanvas(id) {
  var c = document.getElementById(id);
  if (!c) return null;
  var dpr = window.devicePixelRatio || 1;
  var w = c.width, h = c.height;
  c.width = w * dpr; c.height = h * dpr;
  var ctx = c.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.font = "12px -apple-system, 'Segoe UI', Roboto, sans-serif";
  return { ctx: ctx, w: w, h: h };
}

function barChart(id, labels, values, color, suffix) {
  var s = setupCanvas(id); if (!s) return;
  var ctx = s.ctx, padL = 34, padB = 28, padT = 22;
  var max = Math.max.apply(null, values) * 1.18;
  var cw = (s.w - padL - 10) / values.length;
  ctx.strokeStyle = "#ead9c2"; ctx.fillStyle = "#8a7a68"; ctx.textAlign = "center";
  for (var g = 0; g <= 3; g++) {
    var y = padT + (s.h - padT - padB) * g / 3;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(s.w - 6, y); ctx.stroke();
  }
  values.forEach(function (v, i) {
    var bh = (s.h - padT - padB) * v / max;
    var x = padL + cw * i + cw * 0.18, y = s.h - padB - bh;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, cw * 0.64, bh, 6); ctx.fill();
    ctx.fillStyle = "#1c1917"; ctx.font = "bold 13px sans-serif";
    ctx.fillText(v + (suffix || ""), x + cw * 0.32, y - 6);
    ctx.fillStyle = "#57534e"; ctx.font = "12px sans-serif";
    ctx.fillText(labels[i], x + cw * 0.32, s.h - 9);
  });
}

function lineChart(id, labels, values, color, suffix) {
  var s = setupCanvas(id); if (!s) return;
  var ctx = s.ctx, padL = 34, padB = 28, padT = 22;
  var max = Math.max.apply(null, values) * 1.18;
  var stepX = (s.w - padL - 24) / (values.length - 1);
  ctx.strokeStyle = "#ead9c2";
  for (var g = 0; g <= 3; g++) {
    var gy = padT + (s.h - padT - padB) * g / 3;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(s.w - 6, gy); ctx.stroke();
  }
  var pts = values.map(function (v, i) {
    return [padL + 8 + stepX * i, s.h - padB - (s.h - padT - padB) * v / max];
  });
  ctx.beginPath();
  pts.forEach(function (p, i) { i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); });
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
  ctx.lineTo(pts[pts.length - 1][0], s.h - padB); ctx.lineTo(pts[0][0], s.h - padB); ctx.closePath();
  ctx.fillStyle = color + "22"; ctx.fill();
  ctx.textAlign = "center";
  pts.forEach(function (p, i) {
    ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = "#1c1917"; ctx.font = "bold 12.5px sans-serif";
    ctx.fillText(values[i] + (suffix || ""), p[0], p[1] - 10);
    ctx.fillStyle = "#57534e"; ctx.font = "12px sans-serif";
    ctx.fillText(labels[i], p[0], s.h - 9);
  });
}

barChart("chartBookings", ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], [14, 16, 15, 19, 24, 31], "#b45309");
barChart("chartNoshow", ["Before", "After"], [18, 6], "#dc2626", "%");
lineChart("chartReviews", ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"], [42, 58, 79, 104, 138, 171], "#d97706");
barChart("chartRevenue", ["Cut", "Color", "Balayage", "Treat", "Style"], [4.2, 6.8, 5.9, 2.4, 1.8], "#0f766e", "k");
