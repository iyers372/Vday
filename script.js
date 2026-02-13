// ----------------------------
// CONTENT (Cards 1–7)
// ----------------------------
const cards = [
  { img: "imgs/1.jpg", message: "Remember the day we first met? You told me I looked homeless cause i was wearing a sweatshirt with sweatpants, then I took the sweatshirt off and you were like oH tHAT's wHy. You talked for 1.5 HOURS JUST TO ANNOY ME THAT DAY." },
  { img: "imgs/2.jpg", message: "Us and cars are always fun when you're driving. Except for Inox parking lot, not that. And also not me driving cause you scare the shit out of me when you randomly change the gear to neutral. PS: Still gonna give you boners in the car and kiss you at red lights." },
  { img: "imgs/3.jpg", message: "I'm always going to HARASS you when you try to sleep, and then take pics of you wghen you fall asleep anyway" },
  { img: "imgs/4.jpg", message: "Remember all the marker fights where I so clearly beat you ? I love them too. I also love that you cleaned me up after :P" },
  { img: "imgs/5.jpg", message: "If we can get through the menu at Aer, we can get through anything. ChatGPT for the win. Eventhough we ended up ordering fries and plain pizza LOL" },
  { img: "imgs/6.jpg", message: "Left cheek, right cheek, forehead, nose, lips. This is one of my favorite things that you do for me, and I will always want you to do it just ONE LAST TIME. " },
  { img: "imgs/7.jpg", message: "I promise to always talk so much bs that your main reaction is facepalm and saying 'Kya bolti hai yaar ye ladki'; drink your coffee at Starbucks cause I like yours more and force you to do nose strips with me." }
];

// ----------------------------
// ELEMENTS
// ----------------------------
const introEl = document.getElementById("intro");
const introTextEl = document.getElementById("intro-text");
const stageEl = document.getElementById("stage");

const bgEl = document.getElementById("bg-image");

const cardEl = document.getElementById("card");
const mediaEl = document.getElementById("card-media");
const imgEl = document.getElementById("card-img");
const msgEl = document.getElementById("card-message");

const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const navControls = document.getElementById("nav-controls");
const dotsEl = document.getElementById("dots");

const valControls = document.getElementById("valentine-controls");
const ynWrap = document.getElementById("yn-wrap");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");

const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

// End message overlay (we'll create it if not in HTML)
let endEl = document.getElementById("end");
let endTextEl = document.getElementById("end-text");

// ----------------------------
// STATE
// ----------------------------
let index = 0; // 0..7 where 7 is the question card (8th screen)
let confettiOn = false;
let confettiPieces = [];
let confettiStopTimeout = null;

// ----------------------------
// HELPERS
// ----------------------------
function wait(ms){ return new Promise(r => setTimeout(r, ms)); }

async function typeText(el, text, speed = 45){
  el.textContent = "";
  for (let i = 0; i < text.length; i++){
    el.textContent += text[i];
    await wait(speed);
  }
}

async function typeAppend(el, text, speed = 45){
  for (let i = 0; i < text.length; i++){
    el.textContent += text[i];
    await wait(speed);
  }
}

async function deleteText(el, speed = 22){
  while (el.textContent.length > 0){
    el.textContent = el.textContent.slice(0, -1);
    await wait(speed);
  }
}

// Ensure end overlay exists in DOM
function ensureEndOverlay(){
  if (endEl && endTextEl) return;

  endEl = document.createElement("div");
  endEl.id = "end";
  endEl.className = "end";

  endTextEl = document.createElement("p");
  endTextEl.id = "end-text";
  endTextEl.className = "end-text";

  endEl.appendChild(endTextEl);
  document.body.appendChild(endEl);
}

// ----------------------------
// INTRO SEQUENCE:
// 1) Type + delete on black
// 2) Fade in background
// 3) 1s later fade in card
// ----------------------------
async function runIntro(){
  stageEl.hidden = true;

  const line = "Hey Keyaan, it’s Sushmita. I made something for you";
  await typeText(introTextEl, line, 42);
  await wait(700);
  await deleteText(introTextEl, 18);
  await wait(250);

  introEl.classList.add("fade-out");
  await wait(820);

  introEl.hidden = true;
  stageEl.hidden = false;

  // Reset transition states
  bgEl.classList.remove("show-bg");
  cardEl.classList.remove("show-card");

  // Let browser paint before starting transitions
  await wait(50);

  // Fade in background
  bgEl.classList.add("show-bg");

  // 1 second after bg begins fading, fade in card
  await wait(1000);
  cardEl.classList.add("show-card");
}

// ----------------------------
// DOTS
// ----------------------------
function buildDots() {
  dotsEl.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    const d = document.createElement("div");
    d.className = "dot" + (i === index ? " active" : "");
    dotsEl.appendChild(d);
  }
}

// ----------------------------
// RENDER (question ONLY on final card)
// ----------------------------
function setStageForIndex() {
  buildDots();

  cardEl.classList.remove("big-mode");
  valControls.hidden = true;
  navControls.hidden = false;

  const isQuestion = index === 7;

  if (!isQuestion) {
    const c = cards[index];

    mediaEl.style.display = "flex";
    imgEl.src = c.img;
    imgEl.style.display = "block";
    msgEl.textContent = c.message;

    prevBtn.disabled = index === 0;
    nextBtn.textContent = "Next →";

  } else {
    cardEl.classList.add("big-mode");

    mediaEl.style.display = "none";
    msgEl.textContent = "";

    navControls.hidden = true;
    valControls.hidden = false;

    placeNoInitial();
  }
}

// ----------------------------
// NAVIGATION
// ----------------------------
prevBtn.addEventListener("click", () => {
  if (index > 0) {
    index--;
    setStageForIndex();
  }
});

nextBtn.addEventListener("click", () => {
  if (index < 7) {
    index++;
    setStageForIndex();
  }
});

// ----------------------------
// "NO" BUTTON DODGE
// ----------------------------
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function moveNoButtonAway(pointerX, pointerY) {
  const wrapRect = ynWrap.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const bx = btnRect.left + btnRect.width / 2;
  const by = btnRect.top + btnRect.height / 2;

  const dx = bx - pointerX;
  const dy = by - pointerY;
  const dist = Math.sqrt(dx*dx + dy*dy);

  const triggerDist = 140;
  if (dist < triggerDist) {
    const nx = (dx / (dist || 1));
    const ny = (dy / (dist || 1));

    const currentLeft = parseFloat(noBtn.style.left || `${wrapRect.width * 0.62}`);
    const currentTop  = parseFloat(noBtn.style.top  || `${wrapRect.height * 0.5}`);

    const push = 90;
    let newLeft = currentLeft + nx * push;
    let newTop  = currentTop  + ny * push;

    const pad = 12;
    newLeft = clamp(newLeft, pad, wrapRect.width - btnRect.width - pad);
    newTop  = clamp(newTop,  pad, wrapRect.height - btnRect.height - pad);

    noBtn.style.position = "absolute";
    noBtn.style.left = `${newLeft}px`;
    noBtn.style.top = `${newTop}px`;
    noBtn.style.transform = "translateY(-50%)";
  }
}

function placeNoInitial() {
  const wrapRect = ynWrap.getBoundingClientRect();
  noBtn.style.position = "absolute";
  noBtn.style.left = `${wrapRect.width * 0.62}px`;
  noBtn.style.top = `${wrapRect.height * 0.5}px`;
  noBtn.style.transform = "translateY(-50%)";
}

window.addEventListener("resize", () => {
  if (index === 7) placeNoInitial();
});

ynWrap.addEventListener("mousemove", (e) => {
  if (index !== 7) return;
  moveNoButtonAway(e.clientX, e.clientY);
});

ynWrap.addEventListener("touchmove", (e) => {
  if (index !== 7) return;
  const t = e.touches[0];
  if (!t) return;
  moveNoButtonAway(t.clientX, t.clientY);
}, { passive: true });

// ----------------------------
// YES -> CONFETTI + FADE OUT CARD + END TYPE TEXT
// ----------------------------
yesBtn.addEventListener("click", async () => {
  // Confetti on
  startConfetti();

  // Fade out card
  cardEl.classList.add("fade-out");

  // Stop confetti after a bit
  clearTimeout(confettiStopTimeout);
  confettiStopTimeout = setTimeout(() => stopConfetti(), 6500);

  // After fade-out, show end message
  await wait(950);

  ensureEndOverlay();
  endEl.classList.add("show");

  // Type sequence: "LOL as you should" then 0.5s pause, then "JK I love you"
  endTextEl.textContent = "";
  await typeText(endTextEl, "LOL as you should", 45);
  await wait(500);
  await typeAppend(endTextEl, "… JK I love you", 45);
});

// ----------------------------
// CONFETTI
// ----------------------------
function resizeCanvas() {
  confettiCanvas.width = window.innerWidth * devicePixelRatio;
  confettiCanvas.height = window.innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function makeConfettiPiece() {
  return {
    x: rand(0, window.innerWidth),
    y: rand(-80, -10),
    w: rand(6, 10),
    h: rand(10, 16),
    vx: rand(-1.2, 1.2),
    vy: rand(2.6, 5.2),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.12, 0.12),
    hue: rand(0, 360),
    alpha: rand(0.75, 1)
  };
}

function startConfetti() {
  confettiOn = true;
  confettiPieces = Array.from({ length: 180 }, makeConfettiPiece);
  requestAnimationFrame(confettiLoop);
}

function stopConfetti() {
  confettiOn = false;
}

function confettiLoop() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const p of confettiPieces) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = `hsl(${p.hue} 90% 60%)`;
    ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
    ctx.restore();

    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;

    if (p.y > window.innerHeight + 40) {
      p.x = rand(0, window.innerWidth);
      p.y = rand(-80, -10);
      p.vy = rand(2.6, 5.2);
    }
    if (p.x < -40) p.x = window.innerWidth + 40;
    if (p.x > window.innerWidth + 40) p.x = -40;
  }

  if (confettiOn) requestAnimationFrame(confettiLoop);
  else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

// ----------------------------
// START
// ----------------------------
setStageForIndex();
runIntro();
