(() => {
  const passport = document.querySelector("[data-alpine-passport]");
  if (!(passport instanceof HTMLElement)) return;

  const storageKey = "fidan-about-alpine-passport-v1";
  const totalStamps = 6;
  const allowedStamps = new Set([
    "programming",
    "diplomacy",
    "leadership",
    "languages",
    "creativity",
    "robotics",
  ]);
  const status = passport.querySelector("[data-passport-status]");
  const count = passport.querySelector("[data-passport-count]");
  const progress = passport.querySelector("[data-passport-progress]");
  const progressFill = passport.querySelector("[data-passport-progress-fill]");
  const certificate = passport.querySelector("[data-passport-certificate]");
  const award = document.querySelector("[data-passport-award]");
  const closeAward = award?.querySelector("[data-passport-close]");
  const collected = new Set();
  let canPersist = true;
  let observer;

  const announce = (message) => {
    if (status) status.textContent = message;
  };

  function readProgress() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;

      const data = JSON.parse(saved);
      if (
        data?.version !== 1
        || !Array.isArray(data.stamps)
        || data.stamps.some((stamp) => typeof stamp !== "string" || !allowedStamps.has(stamp))
      ) {
        throw new Error("The saved Alpine passport has an unsupported format.");
      }

      data.stamps.forEach((stamp) => collected.add(stamp));
    } catch (error) {
      canPersist = false;
      announce("Saved passport progress could not be read. Stamps will be kept for this visit only.");
    }
  }

  function refreshProgress() {
    const previousCount = collected.size;
    readProgress();
    collected.forEach((stampName) => updateStamp(stampName));
    updateProgress({ completedNow: previousCount < totalStamps && collected.size === totalStamps });
  }

  function saveProgress() {
    if (!canPersist) return false;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        version: 1,
        stamps: [...collected],
      }));
      return true;
    } catch (error) {
      canPersist = false;
      announce("Browser storage is unavailable. New stamps will be kept for this visit only.");
      return false;
    }
  }

  function updateStamp(stampName, isNew = false) {
    const stamp = passport.querySelector(`[data-passport-stamp="${stampName}"]`);
    if (!stamp) return;

    stamp.classList.add("is-collected");
    stamp.setAttribute("aria-label", `${stampName[0].toUpperCase()}${stampName.slice(1)} stamp collected. Visit this achievement again.`);
    const stampState = stamp.querySelector("[data-passport-state]");
    if (stampState) stampState.textContent = "Collected";

    if (isNew) {
      stamp.classList.remove("is-stamping");
      void stamp.offsetWidth;
      stamp.classList.add("is-stamping");
      stamp.addEventListener("animationend", () => stamp.classList.remove("is-stamping"), { once: true });
    }
  }

  function updateProgress({ completedNow = false } = {}) {
    const total = collected.size;
    if (count) count.textContent = `${total} / ${totalStamps}`;
    if (progress) progress.setAttribute("aria-valuenow", String(total));
    if (progressFill) progressFill.style.width = `${(total / totalStamps) * 100}%`;
    if (certificate) certificate.hidden = total !== totalStamps;

    if (total === totalStamps) {
      announce("All six stamps collected. Your Alpine Explorer certificate is ready.");
      if (completedNow && award instanceof HTMLDialogElement && !award.open) award.showModal();
    }
  }

  function collect(stampName) {
    if (!allowedStamps.has(stampName) || collected.has(stampName)) return;

    collected.add(stampName);
    updateStamp(stampName, true);
    const saved = saveProgress();
    if (collected.size < totalStamps) {
      const suffix = saved ? " Progress saved on this device." : "";
      announce(`${stampName[0].toUpperCase()}${stampName.slice(1)} stamp collected. ${collected.size} of ${totalStamps} stamps found.${suffix}`);
    }
    updateProgress({ completedNow: collected.size === totalStamps });
  }

  readProgress();

  collected.forEach((stampName) => updateStamp(stampName));
  updateProgress();
  if (canPersist && collected.size > 0 && collected.size < totalStamps) {
    announce(`${collected.size} of ${totalStamps} stamps already collected on this device. Keep exploring to find the rest.`);
  }

  const achievements = [...document.querySelectorAll("[data-passport-achievement]")];
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const achievement = entry.target;
        collect(achievement.dataset.passportAchievement);
        observer.unobserve(achievement);
      });
    }, {
      rootMargin: "-10% 0px -15% 0px",
      threshold: 0.05,
    });
    achievements.forEach((achievement) => observer.observe(achievement));
  } else {
    const checkVisibleAchievements = () => {
      achievements.forEach((achievement) => {
        if (!achievement.isConnected || achievement.dataset.passportFound === "true") return;
        const bounds = achievement.getBoundingClientRect();
        if (bounds.top > window.innerHeight * .85 || bounds.bottom < window.innerHeight * .15) return;
        achievement.dataset.passportFound = "true";
        collect(achievement.dataset.passportAchievement);
      });
    };
    window.addEventListener("scroll", checkVisibleAchievements, { passive: true });
    window.addEventListener("resize", checkVisibleAchievements, { passive: true });
    checkVisibleAchievements();
  }

  closeAward?.addEventListener("click", () => {
    if (award instanceof HTMLDialogElement && award.open) award.close();
  });

  award?.addEventListener("click", (event) => {
    if (event.target === award && award instanceof HTMLDialogElement) award.close();
  });

  window.addEventListener("pageshow", refreshProgress);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) refreshProgress();
  });

})();
