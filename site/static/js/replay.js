const STEP_PCTS = [0, 18, 34, 52, 66, 84];
const STEP_LABELS = [
  "Read docs",
  "Plan",
  "Tool call",
  "Tool call",
  "Waiting for you",
  "Handoff",
];
const WAIT_INDEX = 4;
const WAIT_PCT = STEP_PCTS[WAIT_INDEX];

export function initReplay() {
  const bar = document.getElementById("replay-bar");
  if (!bar) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waitingSection = document.getElementById("approval-ladder");
  const progressEl = bar.querySelector(".replay-progress");
  const headEl = bar.querySelector(".replay-head");
  const stepEls = [...bar.querySelectorAll(".replay-steps span")];
  const segEls = [...bar.querySelectorAll(".replay-seg")];
  const keysEl = bar.querySelector(".replay-keys");

  let approved = reduced;
  let stopped = false;
  let lockY = null;

  function setProgress(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    progressEl.style.width = `${clamped}%`;
    headEl.style.left = `${clamped}%`;

    let active = 0;
    for (let i = 0; i < STEP_PCTS.length; i++) {
      if (clamped >= STEP_PCTS[i]) active = i;
    }
    stepEls.forEach((el, i) => el.classList.toggle("active", i === active));
    segEls.forEach((el, i) => el.classList.toggle("active", i === active));
  }

  function scrollProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return (window.scrollY / max) * 100;
  }

  function applyWaitingLock() {
    if (reduced || approved || stopped || !waitingSection) return;
    const rect = waitingSection.getBoundingClientRect();
    const threshold = window.innerHeight * 0.35;
    if (rect.top <= threshold && rect.bottom > threshold) {
      if (lockY === null) lockY = waitingSection.offsetTop;
      document.body.classList.add("replay-waiting");
      window.scrollTo(0, lockY);
      setProgress(WAIT_PCT);
      return true;
    }
    document.body.classList.remove("replay-waiting");
    lockY = null;
    return false;
  }

  function onScroll() {
    if (stopped) return;
    if (applyWaitingLock()) return;
    setProgress(scrollProgress());
  }

  function approve() {
    if (approved || stopped) return;
    approved = true;
    document.body.classList.remove("replay-waiting");
    lockY = null;
    if (keysEl) keysEl.hidden = true;
    const next = waitingSection ? waitingSection.offsetTop + waitingSection.offsetHeight * 0.3 : window.scrollY + 200;
    window.scrollTo({ top: next, behavior: reduced ? "auto" : "smooth" });
    setTimeout(onScroll, reduced ? 0 : 400);
  }

  function stopReplay() {
    stopped = true;
    document.body.classList.remove("replay-waiting");
    document.body.classList.add("replay-stopped");
    lockY = null;
    if (keysEl) keysEl.hidden = true;
  }

  window.addEventListener(
    "scroll",
    () => {
      window.requestAnimationFrame(onScroll);
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && document.body.classList.contains("replay-waiting")) {
      e.preventDefault();
      approve();
    }
    if (e.key === "Escape") {
      stopReplay();
    }
  });

  if (reduced && keysEl) {
    keysEl.innerHTML =
      '<span>Reduced motion: timeline follows scroll. No pause at Waiting for you.</span>';
  }

  onScroll();
}