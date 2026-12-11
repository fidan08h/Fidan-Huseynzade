(() => {
  const body = document.body;
  const items = [...document.querySelectorAll(".projects-intro, .project-card")];
  if (!body.classList.contains("projects-winter-page") || items.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  body.classList.add("has-scroll-reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: "0px 0px -7% 0px",
    threshold: .08,
  });

  items.forEach((item) => observer.observe(item));
})();
