(() => {
  const canvas = document.querySelector("[data-about-snowfall]");
  if (!(canvas instanceof HTMLCanvasElement)) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("Snowfall could not create a 2D canvas context.");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const projectSnowfall = canvas.hasAttribute("data-project-snowfall");
  const layers = [
    { share: .48, minSize: .45, maxSize: 1.15, minSpeed: projectSnowfall ? 8 : 14, maxSpeed: projectSnowfall ? 16 : 27, opacity: .31, drift: 5 },
    { share: .34, minSize: 1, maxSize: 2.1, minSpeed: projectSnowfall ? 14 : 26, maxSpeed: projectSnowfall ? 27 : 45, opacity: .48, drift: 10 },
    { share: .18, minSize: 2.1, maxSize: 4.4, minSpeed: projectSnowfall ? 22 : 40, maxSpeed: projectSnowfall ? 40 : 67, opacity: .5, drift: 16 },
  ];

  let particles = [];
  let particlesByLayer = layers.map(() => []);
  let frame = 0;
  let previousTime = 0;
  let width = 0;
  let height = 0;
  let wind = 0;

  const randomBetween = (min, max) => min + Math.random() * (max - min);

  function createParticle(layerIndex, randomY = true) {
    const layer = layers[layerIndex];
    return {
      layer: layerIndex,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -randomBetween(4, 24),
      size: randomBetween(layer.minSize, layer.maxSize),
      speed: randomBetween(layer.minSpeed, layer.maxSpeed),
      drift: randomBetween(-layer.drift, layer.drift),
      phase: Math.random() * Math.PI * 2,
      opacity: randomBetween(layer.opacity * .62, layer.opacity),
    };
  }

  function particleCount() {
    const area = width * height;
    const density = width < 600 ? .000095 : width < 1000 ? .000125 : .00015;
    return Math.max(32, Math.min(290, Math.round(area * density)));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = reducedMotion.matches
      ? Math.min(40, Math.round(particleCount() * .18))
      : particleCount();
    particles = [];
    particlesByLayer = layers.map(() => []);
    layers.forEach((layer, layerIndex) => {
      const layerCount = Math.round(count * layer.share);
      for (let index = 0; index < layerCount; index += 1) {
        const particle = createParticle(layerIndex);
        particles.push(particle);
        particlesByLayer[layerIndex].push(particle);
      }
    });
    draw();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    for (let layerIndex = 0; layerIndex < layers.length; layerIndex += 1) {
      const layer = layers[layerIndex];
      context.fillStyle = "#eef8ff";
      context.shadowColor = layerIndex === 2 ? "rgba(214,239,255,.62)" : "rgba(202,225,249,.25)";
      context.shadowBlur = layerIndex === 2 ? 7 : layerIndex === 1 ? 2 : 0;
      particlesByLayer[layerIndex].forEach((particle) => {
        context.globalAlpha = particle.opacity;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      });
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function animate(timestamp) {
    const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, .04) : 0;
    previousTime = timestamp;
    wind += delta * .22;
    particles.forEach((particle) => {
      const layer = layers[particle.layer];
      const breeze = Math.sin(wind + particle.phase) * layer.drift * .5;
      particle.y += particle.speed * delta;
      particle.x += (particle.drift + breeze) * delta;
      if (particle.y - particle.size > height) {
        Object.assign(particle, createParticle(particle.layer, false));
      }
      if (particle.x < -particle.size * 3) particle.x = width + particle.size;
      if (particle.x > width + particle.size * 3) particle.x = -particle.size;
    });
    draw();
    frame = window.requestAnimationFrame(animate);
  }

  function syncMotionPreference() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    resize();
    if (!reducedMotion.matches && !document.hidden) frame = window.requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    } else if (!reducedMotion.matches && !frame) {
      frame = window.requestAnimationFrame(animate);
    }
  });
  reducedMotion.addEventListener("change", syncMotionPreference);
  resize();
  if (!reducedMotion.matches) frame = window.requestAnimationFrame(animate);
})();
