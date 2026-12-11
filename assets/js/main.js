const replayButton = document.querySelector("[data-replay]");
const scene = document.querySelector("[data-intro-scene]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const reachCounter = document.querySelector("[data-count-up]");
let introTimers = [];

const waitForImage = (image) => new Promise((resolve) => {
  if (image.complete) {
    resolve();
    return;
  }

  image.addEventListener("load", resolve, { once: true });
  image.addEventListener("error", resolve, { once: true });
});

const startIntro = (replay = false) => {
  if (!scene) return;

  introTimers.forEach((timer) => window.clearTimeout(timer));
  introTimers = [];
  scene.classList.remove("is-intro-complete", "is-intro-reduced", "is-intro-pending", "is-profile-revealing");
  scene.classList.remove("is-intro-playing");
  scene.classList.toggle("is-replaying", replay);

  if (reducedMotion.matches) {
    scene.classList.add("is-intro-reduced");
    return;
  }

  void scene.offsetWidth;
  scene.classList.add("is-intro-playing");
  introTimers.push(window.setTimeout(() => scene.classList.add("is-profile-revealing"), 1600));
  introTimers.push(window.setTimeout(() => {
    scene.classList.remove("is-intro-playing", "is-profile-revealing", "is-replaying");
    scene.classList.add("is-intro-complete");
  }, 2900));
};

if (scene) {
  const background = new Image();
  background.src = new URL("assets/img/alpine-twilight.webp", document.baseURI).href;
  const skier = scene.querySelector(".skier");
  const portrait = scene.querySelector(".portrait__image");

  Promise.all([background, skier, portrait].map(waitForImage)).then(() => {
    requestAnimationFrame(() => startIntro());
  });
}

if (reachCounter) {
  const target = Number(reachCounter.dataset.countUp);
  const formatCount = new Intl.NumberFormat("en-US");

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    reachCounter.textContent = "0";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;

      observer.disconnect();
      const duration = 1800;
      let startTime;

      const updateCount = (timestamp) => {
        startTime ??= timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easedProgress = 1 - (1 - progress) ** 3;
        reachCounter.textContent = formatCount.format(Math.round(target * easedProgress));

        if (progress < 1) requestAnimationFrame(updateCount);
      };

      requestAnimationFrame(updateCount);
    }, { threshold: 0.35 });

    observer.observe(reachCounter);
  } else {
    reachCounter.textContent = formatCount.format(target);
  }
}

replayButton?.addEventListener("click", () => {
  if (!scene || reducedMotion.matches) return;

  startIntro(true);
});
