/* =========================================================
   Letter Pop — site interactions & the little playable game
   ========================================================= */

const $ = (sel, scope = document) => scope.querySelector(sel);
const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const rand = (n) => Math.floor(Math.random() * n);
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------------------------- nav ---------------------------- */

const nav = $("#nav");
const burger = $("#burger");
const mobileMenu = $("#mobileMenu");

const setNav = () => nav.classList.toggle("scrolled", window.scrollY > 24);
setNav();
window.addEventListener("scroll", setNav, { passive: true });

burger?.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
$$("a", mobileMenu).forEach((a) =>
  a.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  })
);

$("#year").textContent = new Date().getFullYear();

/* ------------------------- reveal on scroll ------------------------- */

const revealItems = $$(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealItems.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
    io.observe(el);
  });
} else {
  revealItems.forEach((el) => el.classList.add("in"));
}

/* --------------------------- 3D tilt cards --------------------------- */

if (window.matchMedia("(hover: hover)").matches && !reducedMotion.matches) {
  $$("[data-tilt]").forEach((card) => {
    let raf = 0;
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `rotateY(${px * 11}deg) rotateX(${-py * 11}deg) translateY(-6px)`;
      });
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf);
      card.style.transform = "";
    });
  });
}

/* ------------------------- sound effects ------------------------- */

const Sound = (() => {
  let ctx = null;
  let enabled = true;

  function ac() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, endFreq, duration, type, volume, delay = 0) {
    const c = ac();
    if (!c || !enabled) return;
    const start = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    pop(strength = 1) {
      tone(660, 240, 0.13, "sine", 0.16 * strength);
      tone(990, 520, 0.08, "triangle", 0.07 * strength);
    },
    boop() {
      tone(240, 150, 0.18, "triangle", 0.1);
    },
    sparkle() {
      tone(880, 1320, 0.16, "sine", 0.09);
      tone(1320, 1760, 0.2, "sine", 0.06, 0.1);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, "sine", 0.11, i * 0.11));
    },
    get enabled() {
      return enabled;
    },
    set enabled(v) {
      enabled = v;
    },
  };
})();

/* Hero letter taps get a little pop too */
window.addEventListener("letterpop", () => Sound.pop(0.75));

/* ------------------------- sticker album ------------------------- */

const STICKERS = [
  ["🐻", "Barnaby Bear", 0, "Bears have soft fur and big paws!"],
  ["🐱", "Cleo Cat", 5, "Cats purr when they feel happy!"],
  ["🐶", "Dash Dog", 8, "Dogs wag their tails when excited!"],
  ["🦁", "Leo Lion", 11, "A lion can make a loud roar!"],
  ["🌳", "Oak Tree", 14, "Trees give us shade and clean air!"],
  ["🦓", "Ziggy Zebra", 17, "Every zebra has its own stripe pattern!"],
  ["🍎", "Crisp Apple", 20, "Apples crunch when you take a bite!"],
  ["🥚", "Sunny Egg", 23, "Eggs have a hard shell and a yellow middle!"],
  ["🍇", "Sweet Grapes", 26, "Grapes grow in bunches on vines!"],
  ["🍦", "Berry Cone", 29, "Ice cream melts faster on a sunny day!"],
  ["🍕", "Cheesy Pizza", 32, "Pizza can have stretchy cheese on top!"],
  ["🍒", "Twin Cherries", 35, "Cherries often grow in pairs!"],
  ["☀️", "Happy Sun", 38, "The Sun is a giant glowing star!"],
  ["🌙", "Sleepy Moon", 41, "Sometimes the Moon looks round, sometimes like a smile!"],
  ["🌈", "Magic Rainbow", 44, "Rainbows appear after rain and sunshine!"],
  ["🪁", "Sky Kite", 47, "Kites need a windy day to fly!"],
  ["⭐", "Three Stars", 50, "Look for tiny twinkling stars at night!"],
  ["☂️", "Rain Umbrella", 53, "Umbrellas keep us dry in the rain!"],
  ["🐟", "Splash Fish", 56, "Fish breathe with gills!"],
  ["🐙", "Ollie Octopus", 59, "Octopuses have eight wiggly arms!"],
  ["🐳", "Wally Whale", 62, "Whales sing songs underwater!"],
  ["👑", "Royal Crown", 66, "Royal crowns sparkle with jewels!"],
  ["🎹", "Music Keys", 70, "Xylophones make music when you tap!"],
  ["🪀", "Spinning Yo-Yo", 75, "Yo-yos roll up and down on a string!"],
];

const stickerGrid = $("#stickerGrid");
if (stickerGrid) {
  stickerGrid.innerHTML = STICKERS.map(
    ([art, name, stars, fact]) => `
      <div class="sticker" title="${fact}">
        <span class="sticker-art" aria-hidden="true">${art}</span>
        <span class="sticker-name">${name}</span>
        <span class="sticker-stars">${stars} ★</span>
      </div>`
  ).join("");
}

/* ---------------------------- mini game ---------------------------- */

const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const LEVELS = [
  { letter: "A", word: "Apple", art: "🍎" },
  { letter: "B", word: "Ball", art: "⚽" },
  { letter: "C", word: "Cat", art: "🐱" },
  { letter: "D", word: "Dog", art: "🐶" },
  { letter: "E", word: "Egg", art: "🥚" },
  { letter: "F", word: "Fish", art: "🐟" },
  { letter: "M", word: "Monkey", art: "🐵" },
  { letter: "S", word: "Sun", art: "☀️" },
  { letter: "T", word: "Tiger", art: "🐯" },
  { letter: "K", word: "Kite", art: "🪁" },
];

const game = $("#game");
if (game) {
  const grid = $("#tileGrid");
  const promptEl = $("#prompt");
  const roundNum = $("#roundNum");
  const leftCount = $("#leftCount");
  const winOverlay = $("#winOverlay");
  const winStars = $("#winStars");
  const winText = $("#winText");
  const starEls = $$(".star", $("#starPill"));
  const muteBtn = $("#muteBtn");
  const hearBtn = $("#hearBtn");

  const ROUND_TARGETS = [2, 3, 4];
  const TINTS = ["tint-2", "tint-3", "tint-4", "tint-5", "tint-6", ""];

  let level = LEVELS[0];
  let round = 0;
  let mistakes = 0;
  let remaining = 0;
  let locked = false;
  let hintTimer = 0;

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.9;
      utter.pitch = 1.05;
      utter.lang = "en-US";
      window.speechSynthesis.speak(utter);
    } catch (_) {
      /* voice is a bonus, never a blocker */
    }
  }

  function setStars(n) {
    starEls.forEach((el, i) => el.classList.toggle("dim", i >= n));
  }

  function promptText() {
    const left = remaining;
    const plural = remaining === 1 ? "bubble" : "bubbles";
    leftCount.textContent = `${remaining} ${plural} left`;
    if (round === 0) {
      return `Find every <strong>${level.letter}</strong> — ${level.letter} for ${level.word}! ${level.art}`;
    }
    return `Round ${round + 1}: pop ${left} more <strong>${level.letter}</strong>${left === 1 ? "" : "’s"}!`;
  }

  function buildRound() {
    clearTimeout(hintTimer);
    const targetCount = ROUND_TARGETS[round];
    const boardSize = 8;
    const letters = [];
    for (let i = 0; i < targetCount; i++) letters.push(level.letter);
    const pool = shuffle(AB.filter((l) => l !== level.letter));
    for (let i = 0; i < boardSize - targetCount; i++) letters.push(pool[i % pool.length]);

    const board = shuffle(letters.map((letter) => ({ letter, tint: TINTS[rand(TINTS.length)] })));

    grid.innerHTML = board
      .map(
        (t) => `<button class="tile ${t.tint}" type="button" data-letter="${t.letter}" aria-label="Letter ${t.letter}"><span>${t.letter}</span></button>`
      )
      .join("");
    grid.style.position = "relative";

    remaining = targetCount;
    locked = false;
    roundNum.textContent = String(round + 1);
    promptEl.innerHTML = promptText();
    winOverlay.hidden = true;

    hintTimer = setTimeout(showHint, 7000);
  }

  function showHint() {
    if (locked) return;
    $$(".tile", grid).forEach((tile) => {
      if (tile.dataset.letter === level.letter && !tile.classList.contains("gone")) {
        tile.classList.add("hint");
      }
    });
  }

  function burst(tile) {
    const gridRect = grid.getBoundingClientRect();
    const r = tile.getBoundingClientRect();
    const colors = ["#ffc93c", "#ff6f59", "#3bb8ff", "#2fd3a5", "#ff8ed4", "#7a5cff"];
    const cx = r.left - gridRect.left + r.width / 2;
    const cy = r.top - gridRect.top + r.height / 2;
    for (let i = 0; i < 9; i++) {
      const spark = document.createElement("span");
      const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
      const dist = 40 + Math.random() * 55;
      spark.className = "spark";
      spark.style.left = `${cx}px`;
      spark.style.top = `${cy}px`;
      spark.style.background = colors[i % colors.length];
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      grid.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    }
  }

  function onTileClick(tile) {
    if (locked || tile.classList.contains("gone") || tile.classList.contains("correct")) return;
    const isTarget = tile.dataset.letter === level.letter;

    if (isTarget) {
      burst(tile);
      Sound.pop(1);
      tile.classList.add("correct");
      tile.disabled = true;
      remaining = Math.max(0, remaining - 1);
      setTimeout(() => tile.classList.add("gone"), 430);
      leftCount.textContent = `${remaining} ${remaining === 1 ? "bubble" : "bubbles"} left`;

      if (remaining === 0) {
        locked = true;
        clearTimeout(hintTimer);
        setTimeout(finishRound, 780);
      } else {
        promptEl.innerHTML = promptText();
      }
    } else {
      mistakes += 1;
      Sound.boop();
      tile.classList.add("wrong");
      setTimeout(() => tile.classList.remove("wrong"), 450);
      promptEl.innerHTML = `Almost! Look for the glowing <strong>${level.letter}</strong>.`;
      showHint();
    }
  }

  grid.addEventListener("click", (e) => {
    const tile = e.target.closest(".tile");
    if (tile) onTileClick(tile);
  });

  function finishRound() {
    if (round < 2) {
      round += 1;
      const praised = ["Yes!", "Great popping!", "Super!"][rand(3)];
      promptEl.innerHTML = `${praised} Next round…`;
      setTimeout(buildRound, 520);
    } else {
      win();
    }
  }

  function win() {
    const stars = mistakes === 0 ? 3 : 2;
    setStars(stars);
    winStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    winText.textContent =
      mistakes === 0
        ? "Three perfect stars. Barnaby Bear is doing a happy dance!"
        : "Every bubble popped — that’s what counts. Two happy stars!";
    winOverlay.hidden = false;
    Sound.win();
    speak("You did it! Great popping!");
  }

  function newGame(announce = false) {
    level = LEVELS[rand(LEVELS.length)];
    round = 0;
    mistakes = 0;
    setStars(0);
    winOverlay.hidden = true;
    buildRound();
    if (announce) {
      speak(`Find every ${level.letter}. ${level.letter} for ${level.word}.`);
    }
  }

  $("#againBtn")?.addEventListener("click", () => newGame(true));

  muteBtn?.addEventListener("click", () => {
    Sound.enabled = !Sound.enabled;
    muteBtn.textContent = Sound.enabled ? "🔈 Sound on" : "🔇 Sound off";
    muteBtn.setAttribute("aria-pressed", String(!Sound.enabled));
    if (Sound.enabled) Sound.pop(0.5);
  });

  hearBtn?.addEventListener("click", () => {
    speak(`${level.letter}. ${level.letter} for ${level.word}. Find every ${level.letter}.`);
  });

  newGame();
}

/* --------------------------- hero 3D --------------------------- */

const hero = $("#hero");
const heroCanvas = $("#heroCanvas");

if (heroCanvas) {
  import("./hero3d.js")
    .then(({ initHero }) => initHero(heroCanvas))
    .catch((err) => {
      console.warn("3D hero unavailable, using the flat fallback.", err);
      hero?.classList.add("no-3d");
    });
}

/* Pause the marquee when the tab is hidden (saves battery) */
document.addEventListener("visibilitychange", () => {
  const track = document.querySelector(".marquee-track");
  if (track) track.style.animationPlayState = document.hidden ? "paused" : "running";
});
