// ===================== BABY PHOTOS =====================
// Add your photos here. Drop the image files into /images/babyphotos
// and add one line per photo — they're placed evenly around the 3D ring automatically.
const babyPhotos = [
  { src: "images/babyphotos/baby1.jpg" },
  { src: "images/babyphotos/baby2.jpg" },
  { src: "images/babyphotos/baby3.jpg" },
  { src: "images/babyphotos/baby4.jpg" },
  { src: "images/babyphotos/baby5.jpg" },
  { src: "images/babyphotos/baby6.jpg" },
  { src: "images/babyphotos/baby7.jpg" },
  { src: "images/babyphotos/baby8.jpg" },
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Take full manual control of scroll position on back/forward navigation —
// otherwise the browser's own auto-restore fights with the letter overlay's
// own scroll handling and can leave the page in the wrong spot.
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

// ===================== INTRO VIDEO =====================
const introVideo = document.querySelector(".intro-video-bg");
if (introVideo) {
  if (prefersReducedMotion) {
    introVideo.removeAttribute("loop");
    introVideo.pause();
  } else {
    introVideo.play().catch(() => {});
  }
}

// ===================== CLOSING VIDEO =====================
const closingVideo = document.querySelector(".closing-video-bg");
if (closingVideo) {
  if (prefersReducedMotion) {
    closingVideo.removeAttribute("loop");
    closingVideo.pause();
  } else {
    closingVideo.play().catch(() => {});
  }
}

// ===================== LETTER OVERLAY =====================
const envelopeHotspot = document.getElementById("envelopeHotspot");
const letterOverlay = document.getElementById("letterOverlay");
const letterClose = document.getElementById("letterClose");
const letterVideo = document.querySelector(".letter-video-bg");

if (envelopeHotspot && letterOverlay && letterClose) {
  let savedScrollY = 0;

  function openLetter() {
    savedScrollY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";

    letterOverlay.classList.add("is-open");
    letterOverlay.setAttribute("aria-hidden", "false");
    if (letterVideo) letterVideo.play().catch(() => {});
    letterClose.focus({ preventScroll: true });

    // Push a history entry so the browser/phone back button closes the
    // letter (and returns here) instead of navigating away from the site.
    // Some environments (e.g. a bare file:// page) can reject pushState —
    // the overlay should still open even if the back-button integration can't.
    try {
      history.pushState({ letterOpen: true }, "", "#letter");
    } catch (err) {
      /* ignore — history integration is a nice-to-have, not a requirement */
    }
  }

  // Only handles the visual close — never touches history itself, so it's
  // safe to call from both the close button and the popstate handler below.
  function closeLetterView() {
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";

    const chinuSection = document.getElementById("chinu-birthday");
    if (chinuSection) {
      // scrollIntoView's "auto" defers to the page's CSS scroll-behavior (smooth),
      // so it has to be overridden inline to get a true instant jump back.
      const root = document.documentElement;
      const prevScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      chinuSection.scrollIntoView({ block: "start" });
      root.style.scrollBehavior = prevScrollBehavior;
    } else {
      window.scrollTo(0, savedScrollY);
    }

    envelopeHotspot.focus({ preventScroll: true });
  }

  function closeLetter() {
    if (history.state && history.state.letterOpen) {
      history.back(); // triggers popstate below, which does the actual visual close
    } else {
      closeLetterView();
    }
  }

  window.addEventListener("popstate", () => {
    if (letterOverlay.classList.contains("is-open")) closeLetterView();
  });

  envelopeHotspot.addEventListener("click", openLetter);
  letterClose.addEventListener("click", closeLetter);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && letterOverlay.classList.contains("is-open")) closeLetter();
  });
}

// ===================== "STILL IN THERE" REVEAL MOMENT =====================
const revealHotspot = document.getElementById("revealHotspot");
const revealOverlay = document.getElementById("revealOverlay");
const revealClose = document.getElementById("revealClose");
const revealStage = document.getElementById("revealStage");
const revealHiddenImg = document.getElementById("revealHiddenImg");

if (revealHotspot && revealOverlay && revealClose && revealStage) {
  let revealSavedScrollY = 0;
  const supportsFineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (!supportsFineHover || prefersReducedMotion) {
    // No hover on touch devices — fall back to a slow, automatic crossfade loop.
    revealStage.classList.add("auto-crossfade");
  } else {
    revealStage.addEventListener("pointerenter", () => revealStage.classList.add("is-active"));
    revealStage.addEventListener("pointerleave", () => revealStage.classList.remove("is-active"));
    revealStage.addEventListener("pointermove", (e) => {
      const rect = revealStage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      revealStage.style.setProperty("--mx", `${x}px`);
      revealStage.style.setProperty("--my", `${y}px`);
      revealStage.style.setProperty("--mr", "70px");

      if (revealHiddenImg) {
        const px = (x / rect.width - 0.5) * 14; // very subtle parallax drift
        const py = (y / rect.height - 0.5) * 14;
        revealHiddenImg.style.setProperty("--px", `${px}px`);
        revealHiddenImg.style.setProperty("--py", `${py}px`);
      }
    });
  }

  function openReveal() {
    revealSavedScrollY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = `-${revealSavedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";

    revealOverlay.classList.add("is-open");
    revealOverlay.setAttribute("aria-hidden", "false");
    revealClose.focus({ preventScroll: true });

    try {
      history.pushState({ revealOpen: true }, "", "#reveal");
    } catch (err) {
      /* ignore — history integration is a nice-to-have, not a requirement */
    }
  }

  function closeRevealView() {
    revealOverlay.classList.remove("is-open");
    revealOverlay.setAttribute("aria-hidden", "true");
    revealStage.classList.remove("is-active");

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";

    const babySection = document.getElementById("baby-photos");
    if (babySection) {
      const root = document.documentElement;
      const prevScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      babySection.scrollIntoView({ block: "start" });
      root.style.scrollBehavior = prevScrollBehavior;
    } else {
      window.scrollTo(0, revealSavedScrollY);
    }

    revealHotspot.focus({ preventScroll: true });
  }

  function closeReveal() {
    if (history.state && history.state.revealOpen) {
      history.back();
    } else {
      closeRevealView();
    }
  }

  window.addEventListener("popstate", () => {
    if (revealOverlay.classList.contains("is-open")) closeRevealView();
  });

  revealHotspot.addEventListener("click", openReveal);
  revealClose.addEventListener("click", closeReveal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && revealOverlay.classList.contains("is-open")) closeReveal();
  });
}

// ===================== LETTERS FROM FRIENDS =====================
// Add more letters here any time — each one just needs a name, a file in
// images/letters/, and its type ("image" or "pdf"). The envelope grid and
// lightbox are generated automatically.
const friendLetters = [
  { name: "Aradhya", src: "images/letters/aradhya.pdf", type: "pdf" },
  { name: "Bhuvan", src: "images/letters/bhuvan.jpeg", type: "image" },
  { name: "Rajas", src: "images/letters/rajas.jpeg", type: "image" },
  { name: "Rutuja", src: "images/letters/Rutuja.pdf", type: "pdf" },
  { name: "Sujoy", src: "images/letters/sujoy.jpeg", type: "image" },
  { name: "Jaskaran", src: "images/letters/jaskaran.jpeg", type: "image" },
  { name: "Jui", src: "images/letters/jui.jpeg", type: "image" },
  { name: "Maitreya", src: "images/letters/Maitreya.jpeg", type: "image" },
  { name: "Om", src: "images/letters/om.jpeg", type: "image" },
  { name: "Gautam", src: "images/letters/gautam.jpeg", type: "image" },
];

const lettersGrid = document.getElementById("lettersGrid");
const letterLightbox = document.getElementById("letterLightbox");
const letterLightboxClose = document.getElementById("letterLightboxClose");
const letterLightboxName = document.getElementById("letterLightboxName");
const letterLightboxViewer = document.getElementById("letterLightboxViewer");
const letterLightboxOpenLink = document.getElementById("letterLightboxOpenLink");

if (lettersGrid && letterLightbox && letterLightboxClose && letterLightboxName && letterLightboxViewer && letterLightboxOpenLink) {
  let lightboxSavedScrollY = 0;
  let lastEnvelopeFocused = null;

  friendLetters.forEach((letter) => {
    const card = document.createElement("button");
    card.className = "envelope-card";
    card.setAttribute("aria-label", `Read ${letter.name}'s letter`);

    const icon = document.createElement("span");
    icon.className = "envelope-icon";
    card.appendChild(icon);

    const name = document.createElement("span");
    name.className = "envelope-name";
    name.textContent = letter.name;
    card.appendChild(name);

    card.addEventListener("click", () => openLetterLightbox(letter, card));
    lettersGrid.appendChild(card);
  });

  function openLetterLightbox(letter, triggerEl) {
    lightboxSavedScrollY = window.scrollY;
    lastEnvelopeFocused = triggerEl || null;

    document.body.style.position = "fixed";
    document.body.style.top = `-${lightboxSavedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";

    letterLightboxName.textContent = letter.name;
    letterLightboxViewer.innerHTML = "";

    if (letter.type === "pdf") {
      const iframe = document.createElement("iframe");
      iframe.src = letter.src;
      iframe.title = `${letter.name}'s letter`;
      letterLightboxViewer.appendChild(iframe);
      letterLightboxOpenLink.href = letter.src;
      letterLightboxOpenLink.style.display = "inline-block";
    } else {
      const img = document.createElement("img");
      img.src = letter.src;
      img.alt = `${letter.name}'s letter`;
      letterLightboxViewer.appendChild(img);
      letterLightboxOpenLink.style.display = "none";
    }

    letterLightbox.classList.add("is-open");
    letterLightbox.setAttribute("aria-hidden", "false");
    letterLightboxClose.focus({ preventScroll: true });

    try {
      history.pushState({ letterLightboxOpen: true }, "", "#friend-letter");
    } catch (err) {
      /* ignore — history integration is a nice-to-have, not a requirement */
    }
  }

  function closeLetterLightboxView() {
    letterLightbox.classList.remove("is-open");
    letterLightbox.setAttribute("aria-hidden", "true");

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";

    const lettersSection = document.getElementById("friend-letters");
    if (lettersSection) {
      const root = document.documentElement;
      const prevScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      lettersSection.scrollIntoView({ block: "start" });
      root.style.scrollBehavior = prevScrollBehavior;
    } else {
      window.scrollTo(0, lightboxSavedScrollY);
    }

    if (lastEnvelopeFocused) lastEnvelopeFocused.focus({ preventScroll: true });
    letterLightboxViewer.innerHTML = "";
  }

  function closeLetterLightbox() {
    if (history.state && history.state.letterLightboxOpen) {
      history.back();
    } else {
      closeLetterLightboxView();
    }
  }

  window.addEventListener("popstate", () => {
    if (letterLightbox.classList.contains("is-open")) closeLetterLightboxView();
  });

  letterLightboxClose.addEventListener("click", closeLetterLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && letterLightbox.classList.contains("is-open")) closeLetterLightbox();
  });
}

// ===================== BACKGROUND MUSIC =====================
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");

if (bgMusic && musicToggle) {
  let musicStarted = false;

  function startMusicOnce() {
    if (musicStarted) return;
    musicStarted = true;
    bgMusic.play().catch(() => {
      musicStarted = false; // browser still blocked it — try again on the next gesture
    });
  }

  ["scroll", "click", "touchstart", "keydown"].forEach((evt) => {
    window.addEventListener(evt, startMusicOnce, { once: true, passive: true });
  });

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
  });

  bgMusic.addEventListener("play", () => {
    musicToggle.classList.remove("is-muted");
    musicToggle.setAttribute("aria-pressed", "true");
  });

  bgMusic.addEventListener("pause", () => {
    musicToggle.classList.add("is-muted");
    musicToggle.setAttribute("aria-pressed", "false");
  });
}

// ===================== SCROLL CUE =====================
const scrollCue = document.getElementById("scrollCue");
if (scrollCue) {
  scrollCue.addEventListener("click", () => {
    document.getElementById("chinu-birthday")?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

// ===================== SCROLL REVEAL =====================
const revealEls = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("in-view"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// ===================== BABY PHOTO 3D CROWN RING =====================
// Photos sit on a full ellipse encircling the centre text (like a crown/halo),
// facing outward with a keystone tilt, slowly orbiting on their own. Every
// photo stays the same size and evenly spaced all the way around — only the
// tilt changes, strongest at the sides and flat at the very top/bottom.
const RING_PERIOD_MS = 34000; // time for one full revolution
const RING_RADIUS_FACTOR = 0.34; // true-circle radius, relative to the collage's smaller side
const RING_CARD_FACTOR = 0.22; // card width, relative to the collage width
const RING_MAX_TILT_DEG = 55; // keystone tilt at the sides

function buildBabyCollage() {
  const collage = document.getElementById("photoCollage");
  if (!collage) return;

  if (babyPhotos.length === 0) {
    const note = document.createElement("p");
    note.className = "collage-empty-note";
    note.textContent = "Add photos to the babyPhotos array in script.js to fill this collage.";
    collage.appendChild(note);
    return;
  }

  const count = babyPhotos.length;
  const cards = babyPhotos.map((photo, i) => {
    const card = document.createElement("div");
    card.className = "photo-card";
    card.dataset.baseAngle = String((i / count) * 360);

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = "";
    img.loading = "lazy";
    card.appendChild(img);

    card.addEventListener("pointerenter", () => card.classList.add("is-hovered"));
    card.addEventListener("pointerleave", () => card.classList.remove("is-hovered"));

    collage.appendChild(card);
    return card;
  });

  let spinDeg = 0;

  function layout() {
    const width = collage.clientWidth;
    const height = collage.clientHeight;
    const cardSize = width * RING_CARD_FACTOR;
    // A single pixel radius (not a separate % of width vs height) keeps the
    // ring a true circle, so equally-spaced angles land equal distances apart.
    const radiusPx = Math.min(width, height) * RING_RADIUS_FACTOR;

    cards.forEach((card) => {
      const angle = parseFloat(card.dataset.baseAngle) + spinDeg;
      const rad = (angle * Math.PI) / 180;
      const sin = Math.sin(rad);
      const cos = Math.cos(rad);
      const depth = (1 + cos) / 2; // 1 = nearest (bottom), 0 = farthest (top) — used for stacking order only
      const tilt = RING_MAX_TILT_DEG * sin;
      const hoverScale = card.classList.contains("is-hovered") ? 1.12 : 1;

      card.style.left = `${50 + (radiusPx / width) * 100 * sin}%`;
      card.style.top = `${50 + (radiusPx / height) * 100 * cos}%`;
      card.style.width = `${cardSize}px`;
      card.style.zIndex = String(Math.round(depth * 100) + (card.classList.contains("is-hovered") ? 200 : 1));
      card.style.transform = `perspective(700px) translate(-50%, -50%) scale(${hoverScale}) rotateY(${tilt.toFixed(2)}deg)`;
    });
  }

  layout();
  window.addEventListener("resize", layout);

  if (prefersReducedMotion) return;

  let paused = false;
  collage.addEventListener("pointerenter", () => { paused = true; });
  collage.addEventListener("pointerleave", () => { paused = false; });

  const degPerMs = 360 / RING_PERIOD_MS;
  let lastTs = null;

  function tick(ts) {
    if (lastTs === null) lastTs = ts;
    const dt = ts - lastTs;
    lastTs = ts;
    if (!paused) {
      spinDeg = (spinDeg + dt * degPerMs) % 360;
      layout();
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

buildBabyCollage();
