(() => {
  const canvas = document.querySelector("[data-canvas]");
  const viewport = document.querySelector("[data-viewport]");
  if (!(canvas instanceof HTMLCanvasElement) || !viewport) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("ADA Snow Rush could not create a 2D canvas context.");

  const ui = {
    overlay: document.querySelector("[data-overlay]"),
    title: document.querySelector("[data-overlay-title]"),
    copy: document.querySelector("[data-overlay-copy]"),
    primary: document.querySelector("[data-primary]"),
    picker: document.querySelector("[data-level-picker]"),
    storyResume: document.querySelector("[data-story-resume]"),
    storyResumeAchievements: document.querySelector("[data-story-resume-achievements]"),
    storyUi: document.querySelector("[data-story-ui]"),
    storyPassportToggle: document.querySelector("[data-story-passport-toggle]"),
    storyPassport: document.querySelector("[data-story-passport]"),
    storyPassportCount: document.querySelector("[data-story-passport-count]"),
    storyPassportProgress: document.querySelector("[data-story-passport-progress]"),
    storyPassportFill: document.querySelector("[data-story-passport-fill]"),
    storyPassportStamps: document.querySelector("[data-story-passport-stamps]"),
    storyCard: document.querySelector("[data-story-card]"),
    storyCardKicker: document.querySelector("[data-story-card-kicker]"),
    storyCardTitle: document.querySelector("[data-story-card-title]"),
    storyCardCopy: document.querySelector("[data-story-card-copy]"),
    storyCardStamp: document.querySelector("[data-story-card-stamp]"),
    score: document.querySelector("[data-score]"),
    speed: document.querySelector("[data-speed]"),
    health: document.querySelector("[data-health]"),
    combo: document.querySelector("[data-combo]"),
    progress: document.querySelector("[data-progress]"),
    progressBar: document.querySelector("[data-progress-bar]"),
    tokens: document.querySelector("[data-tokens]"),
    best: document.querySelector("[data-best]"),
    level: document.querySelector("[data-level]"),
    toast: document.querySelector("[data-toast]"),
    mapPlayer: document.querySelector("[data-map-player]"),
    mapMarker: document.querySelector("[data-map-marker]"),
    hint: document.querySelector("[data-run-hint]"),
    muteLabel: document.querySelector("[data-mute-label]"),
    soundVolume: document.querySelector("[data-sound-volume]"),
    musicVolume: document.querySelector("[data-music-volume]"),
    achievements: document.querySelector("[data-achievements]"),
  };

  const levels = [
    { name: "Campus Slalom", tagline: "CAMPUS SLALOM", length: 1700, speed: 29, difficulty: 1, gates: 11, description: "Thread the glowing gates through the university gardens. Keep your line clean and scoop up ADA tokens." },
    { name: "Library Freestyle", tagline: "LIBRARY FREESTYLE", length: 2050, speed: 34, difficulty: 1.35, gates: 13, description: "The library run is faster, steeper, and full of kicker ramps. Land a clean flip to turn your combo into a high score." },
    { name: "ADA Avalanche", tagline: "ADA AVALANCHE", length: 2300, speed: 38, difficulty: 1.7, gates: 15, description: "A wall of snow is on your tail. Charge through the final ridge, dodge the debris, and reach the festival lights." },
  ];
  const levelsUnlocked = levels.length;
  let storageBest = Number(localStorage.getItem("adaSnowRushBest") || 0);
  const achievements = new Set(JSON.parse(localStorage.getItem("adaSnowRushAchievements") || "[]"));
  const bestByLevel = JSON.parse(localStorage.getItem("adaSnowRushLevelBest") || "{}");
  const medalsByLevel = JSON.parse(localStorage.getItem("adaSnowRushLevelMedals") || "{}");
  const skier = new Image();
  skier.src = new URL("assets/img/alpine-skier.webp", document.baseURI).href;
  const resort = new Image();
  resort.src = new URL("assets/img/ada-ski-resort.webp", document.baseURI).href;
  const achievementTitles = [
    ["first-trick", "First flight"],
    ["gate-runner", "Gate runner"],
    ["token-hunter", "Token hunter"],
    ["perfect-run", "Clean sweep"],
    ["avalanche-master", "Storm chaser"],
  ];

  // The ski collection is independent of the original six-stamp About passport.
  const storyPassportKey = "fidan-ski-resume-v2";
  const storyChapters = [
    { id: "piano", flag: "PIANO", icon: "♪", title: "Keys to my story", copy: "I started playing piano in first grade. Music has been part of my life ever since." },
    { id: "volleyball", flag: "VOLLEYBALL", icon: "🏐", title: "Above the net", copy: "I am a professional volleyball player. My sport is a place for teamwork, focus and determination." },
    { id: "skiing", flag: "SKIING", icon: "⛷", title: "Where I feel free", copy: "Skiing is one of my passions. The mountains are the inspiration for this very game.", image: "ada-ski-resort.webp", alt: "Illustrated snowy ADA ski resort" },
    { id: "creativity", flag: "SCULPTURE", icon: "✦", title: "Ideas in clay", copy: "I researched beginner sculpture resources and designed a website to help others learn the craft.", image: "sculpture-home.png", alt: "My sculpture learning website", aboutHref: "about.html#achievement-creativity", documentHref: "assets/docs/sculpture-research.pdf", shared: "creativity" },
    { id: "programming", flag: "CODING", icon: "⌘", title: "From sixth grade to AI", copy: "I started coding in sixth grade and won an AI Olympiad with a Telegram bot that creates images from text prompts.", aboutHref: "about.html#achievement-programming", shared: "programming" },
    { id: "diplomacy", flag: "MY VOICE", icon: "◈", title: "A voice at the table", copy: "I represented Syria at ADASIMUN’23, co-chaired ModelCOP29, moderated XXI IMUN and became ADASIMUN’24 Secretary-General.", image: "mun-debate-photo.png", alt: "My Model UN debate", aboutHref: "about.html#achievement-diplomacy", shared: "diplomacy" },
    { id: "leadership", flag: "LEADERSHIP", icon: "★", title: "10,000 connections", copy: "My Vote Fidan Student Council campaign reached 10,000 people on Instagram.", image: "vote-fidan-portrait.png", alt: "My student council campaign portrait", aboutHref: "about.html#achievement-leadership", shared: "leadership" },
    { id: "ada", flag: "ADA UNIVERSITY", icon: "◆", title: "The next chapter", copy: "I study Computer Science at ADA University, where I keep building, learning and exploring.", image: "profile.jpg", alt: "Portrait of Fidan Huseynzade", aboutHref: "about.html" },
  ];
  const storyStampNames = storyChapters.map(chapter => chapter.id);
  const storyStampLabels = Object.fromEntries(storyChapters.map(chapter => [chapter.id, chapter.flag]));

  function readStoryStamps() {
    try {
      const saved = localStorage.getItem(storyPassportKey);
      if (!saved) return new Set();
      const data = JSON.parse(saved);
      if (
        data?.version !== 1
        || !Array.isArray(data.stamps)
        || data.stamps.some((stamp) => typeof stamp !== "string" || !storyStampNames.includes(stamp))
      ) {
        throw new Error("The saved story passport has an unsupported format.");
      }
      return new Set(data.stamps);
    } catch (error) {
      console.error("Could not read the ADA Snow Rush story passport.", error);
      return new Set();
    }
  }

  const state = {
    mode: "menu", level: 0, selectedLevel: 0, distance: 0, score: 0, tokens: 0,
    health: 3, combo: 1, comboTime: 0, speed: 0, x: 0, xVelocity: 0, lean: 0, cameraTilt: 0, cameraX: 0, cameraY: 0,
    jumpHeight: 0, jumpVelocity: 0, rotation: 0, trickTarget: 0, trickActive: false, trickCount: 0,
    airTricks: 0, cleanLandings: 0, gatesPassed: 0, elapsed: 0, shake: 0, arrivalTime: 0,
    boostTime: 0, invulnerable: 0, avalanche: 0, particles: [], objects: [], resortSkiers: [],
    snow: [], keys: new Set(), muted: false, lastTime: 0, toastTimer: 0,
    clouds: [], finishStats: null, carveSoundCooldown: 0, previousSteer: 0, powderAccumulator: 0,
    soundVolume: 70, musicVolume: 38, musicStep: 0, nextMusicTime: 0, musicStarted: false,
    storyStamps: readStoryStamps(), storyNotificationTimer: 0,
  };
  let audioContext = null;
  let masterGain = null;
  let musicGain = null;
  let musicScheduler = null;
  let windGain = null;
  let windFilter = null;
  let audioEnabled = true;
  const width = 1280;
  const height = 720;
  const horizon = 300;
  const viewDistance = 650;

  function getAudioOutput() {
    audioContext ??= new window.AudioContext();
    if (audioContext.state === "suspended") void audioContext.resume();
    if (!masterGain) {
      masterGain = audioContext.createGain();
      masterGain.connect(audioContext.destination);
    }
    masterGain.gain.setTargetAtTime(state.muted ? .0001 : state.soundVolume / 100, audioContext.currentTime, .02);
    return masterGain;
  }

  const random = (seed) => {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  };

  const fmt = (value) => Math.round(value).toString().padStart(6, "0");
  const medalForScore = (score) => score > 8500 ? "GOLD" : score > 4300 ? "SILVER" : "BRONZE";

  function resize() {
    const bounds = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * dpr));
    canvas.height = Math.max(1, Math.round(bounds.height * dpr));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  }

  function createWorld(levelIndex) {
    const randomAt = random(1883 + levelIndex * 2819);
    const level = levels[levelIndex];
    const objects = [];
    for (let i = 0; i < level.gates; i += 1) {
      const distance = 115 + i * (level.length - 230) / level.gates;
      objects.push({ type: "gate", primaryGate: true, distance, x: Math.sin(i * 1.7 + levelIndex) * .24, halfWidth: .34, passed: false });
      if (i % 2 === 0) objects.push({ type: "token", distance: distance + 36, x: (randomAt() - .5) * 1.35, passed: false });
      if (i % 4 === 1) objects.push({ type: "boost", distance: distance + 82, x: (randomAt() - .5) * 1.45, passed: false });
      if (levelIndex > 0 && i % 2 === 1) objects.push({ type: "ramp", distance: distance + 55, x: (randomAt() - .5) * .8, passed: false });
      if (i % 3 !== 2) objects.push({ type: ["tree", "bank", "ice"][Math.floor(randomAt() * 3)], distance: distance + 105, x: (randomAt() - .5) * 1.65, passed: false });
    }
    for (let distance = 170; distance < level.length; distance += 330) {
      objects.push({ type: "gate", distance: distance + 150, x: Math.cos(distance * .012) * .3, halfWidth: .34, passed: false });
    }
    objects.sort((a, b) => a.distance - b.distance);
    for (let distance = 320; distance < level.length; distance += 540) {
      objects.push({ type: "fountain", distance, x: (distance % 2 ? -1 : 1) * 1.22, passed: false });
    }
    objects.sort((a, b) => a.distance - b.distance);
    {
      const gates = objects.filter(object => object.type === "gate" && object.primaryGate);
      storyChapters.forEach((chapter, i) => {
        const gate = gates[Math.round(i * (gates.length - 1) / (storyChapters.length - 1))];
        gate.chapter = i;
        gate.halfWidth = .48;
        gate.x *= .65;
      });
    }
    state.objects = objects;
    state.snow = Array.from({ length: 145 }, () => ({
      x: randomAt() * width, y: randomAt() * height, size: randomAt() * 2 + .5,
      speed: randomAt() * 55 + 30, drift: randomAt() * 16 - 8,
    }));
    state.clouds = Array.from({ length: 6 }, (_, index) => ({
      x: index * 270 - 60, y: 25 + randomAt() * 115, width: 100 + randomAt() * 160,
      speed: 2 + randomAt() * 7, alpha: .08 + randomAt() * .1,
    }));
    const jacketColors = ["#d45b54", "#397e91", "#d18c43", "#7564a7", "#5f8c69", "#bd668c", "#405e82", "#c5a849"];
    state.resortSkiers = Array.from({ length: 8 }, (_, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      return {
        distance: 55 + index * 84 + (randomAt() - .5) * 28,
        lane: side * (1.19 + randomAt() * .28),
        phase: randomAt() * Math.PI * 2,
        pace: level.speed * (.76 + randomAt() * .44),
        carve: .045 + randomAt() * .055,
        jacket: jacketColors[index],
        equipment: index % 3 === 1 ? "board" : "skis",
        style: index % 4 === 2 ? "jump" : index % 3 === 0 ? "carve" : "cruise",
        jumpPeriod: 7 + randomAt() * 4,
      };
    });
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch (error) {
      console.error("Could not save ADA Snow Rush progress.", error);
    }
  }

  function updateRecordDisplay() {
    ui.best.textContent = fmt(storageBest);
    document.querySelectorAll("[data-run-badge]").forEach((badge) => {
      const index = Number(badge.dataset.runBadge);
      const item = badge.closest("li");
      item.classList.toggle("is-unlocked", index < levelsUnlocked);
      item.classList.toggle("is-complete", Boolean(bestByLevel[index]));
      badge.textContent = bestByLevel[index] ? "PB SET" : "READY";
      const record = item.querySelector("[data-run-record]");
      const best = Number(bestByLevel[index] || 0);
      const medal = medalsByLevel[index] || (best ? medalForScore(best) : "");
      record.textContent = best ? `BEST ${fmt(best)} · ${medal} MEDAL` : "NO FINISH YET";
    });
    ui.achievements.replaceChildren();
    achievementTitles.forEach(([id, title]) => {
      const badge = document.createElement("span");
      badge.className = achievements.has(id) ? "is-earned" : "";
      badge.textContent = achievements.has(id) ? `✦ ${title}` : "◇ Locked";
      ui.achievements.append(badge);
    });
  }

  function renderLevelPicker() {
    ui.picker.replaceChildren();
    levels.forEach((level, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.disabled = index >= levelsUnlocked;
      button.textContent = `0${index + 1} ${level.name}`;
      button.setAttribute("aria-pressed", String(state.selectedLevel === index));
      button.addEventListener("click", () => {
        state.selectedLevel = index;
        createWorld(index);
        ui.level.textContent = `RUN 0${index + 1}  ·  ${level.tagline}`;
        ui.hint.textContent = index === 2 ? "The avalanche gains ground if you slow down." : "Thread the glowing gates to charge your combo.";
        ui.picker.querySelectorAll("button").forEach((choice, choiceIndex) => {
          choice.setAttribute("aria-pressed", String(choiceIndex === index));
        });
        playSound("select");
      });
      ui.picker.append(button);
    });
  }

  function persistStoryStamps() {
    try {
      localStorage.setItem(storyPassportKey, JSON.stringify({
        version: 1,
        stamps: storyStampNames.filter((stamp) => state.storyStamps.has(stamp)),
      }));
    } catch (error) {
      console.error("Could not save the ADA Snow Rush story passport.", error);
    }
  }

  function renderStoryPassport() {
    const earned = storyStampNames.filter((stamp) => state.storyStamps.has(stamp)).length;
    ui.storyPassportCount.textContent = `${earned} / ${storyStampNames.length}`;
    ui.storyPassportProgress.setAttribute("aria-valuenow", String(earned));
    ui.storyPassportFill.style.width = `${earned / storyStampNames.length * 100}%`;
    ui.storyPassportStamps.replaceChildren();
    storyStampNames.forEach((stamp) => {
      const item = document.createElement("li");
      item.className = state.storyStamps.has(stamp) ? "is-earned" : "";
      const seal = document.createElement("span");
      seal.className = "snow-story__stamp-seal";
      seal.setAttribute("aria-hidden", "true");
      seal.textContent = state.storyStamps.has(stamp) ? storyChapters.find(chapter => chapter.id === stamp).icon : "◇";
      const label = document.createElement("span");
      label.textContent = storyStampLabels[stamp];
      const status = document.createElement("span");
      status.className = "snow-story__stamp-status";
      status.textContent = state.storyStamps.has(stamp) ? "Collected" : "Ahead";
      item.append(seal, label, status);
      ui.storyPassportStamps.append(item);
    });
  }

  function renderStoryResume() {
    ui.storyResumeAchievements.replaceChildren();
    storyChapters.forEach((achievement, index) => {
      const card = document.createElement("article");
      const earned = state.storyStamps.has(achievement.id);
      card.className = "story-resume__achievement" + (earned ? " is-earned" : " is-locked");
      const stamp = document.createElement("span");
      stamp.className = "resume-stamp";
      stamp.textContent = earned ? achievement.icon + "  STAMP " + String(index + 1).padStart(2, "0") : "◇  UNDISCOVERED";
      const title = document.createElement("h4");
      title.textContent = earned ? achievement.title : achievement.flag;
      const copy = document.createElement("p");
      copy.textContent = earned ? achievement.copy : "Ski through this flag to unlock the chapter.";
      card.append(stamp, title, copy);
      if (earned && achievement.image) {
        const photo = document.createElement("img");
        photo.src = "assets/img/" + achievement.image;
        photo.alt = achievement.alt;
        photo.loading = "lazy";
        card.append(photo);
      }
      if (earned && achievement.aboutHref) {
        const link = document.createElement("a");
        link.href = achievement.aboutHref;
        link.textContent = "Explore achievement ↗";
        card.append(link);
      }
      if (earned && achievement.documentHref) {
        const link = document.createElement("a");
        link.href = achievement.documentHref;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Read the 40-page research ↗";
        card.append(link);
      }
      ui.storyResumeAchievements.append(card);
    });
    document.querySelector("[data-resume-summary]").textContent =
      state.storyStamps.size + " / " + storyChapters.length + " chapters collected · " +
      (state.storyStamps.size === storyChapters.length ? "Complete résumé unlocked!" : "Replay to discover missed chapters.");
  }

  function showStoryCheckpoint(index) {
    const chapter = storyChapters[index];
    if (!chapter) return;
    const alreadyCollected = state.storyStamps.has(chapter.id);
    if (!alreadyCollected) {
      state.storyStamps.add(chapter.id);
      persistStoryStamps();
      if (chapter.shared) {
        try {
          const key = "fidan-about-alpine-passport-v1";
          const previous = JSON.parse(localStorage.getItem(key) || '{"version":1,"stamps":[]}');
          const allowed = ["programming", "diplomacy", "leadership", "languages", "creativity", "robotics"];
          const stamps = new Set(Array.isArray(previous.stamps) ? previous.stamps.filter(stamp => allowed.includes(stamp)) : []);
          stamps.add(chapter.shared);
          localStorage.setItem(key, JSON.stringify({version: 1, stamps: [...stamps]}));
        } catch { /* Story collection still works without storage. */ }
      }
    }
    renderStoryPassport();
    ui.storyCard.hidden = false;
    ui.storyCardKicker.textContent = "CHAPTER " + String(index + 1).padStart(2, "0") + " · " + chapter.flag;
    const photo = document.querySelector("[data-story-card-photo]");
    photo.hidden = !chapter.image;
    if (chapter.image) { photo.src = "assets/img/" + chapter.image; photo.alt = chapter.alt; }
    document.querySelector(".snow-story__card-crystal").textContent = chapter.icon;
    ui.storyCardTitle.textContent = chapter.title;
    ui.storyCardCopy.textContent = chapter.copy;
    ui.storyCardStamp.textContent = alreadyCollected ? "Already collected" : "✦ Stamp added to your passport";
    ui.storyCard.classList.remove("is-visible");
    void ui.storyCard.offsetWidth;
    ui.storyCard.classList.add("is-visible");
    window.clearTimeout(state.storyNotificationTimer);
    state.storyNotificationTimer = window.setTimeout(() => {
      ui.storyCard.classList.remove("is-visible");
      ui.storyCard.hidden = true;
    }, 6500);
  }

  function showMenuOverlay() {
    ui.storyResume.hidden = true;
    ui.picker.hidden = false;
    renderLevelPicker();
    showOverlay(
      "Ski through<br><em>my résumé.</em>",
      "Eight milestones. One mountain. My story. Pass through the labeled red and blue gates to reveal my passions and achievements.",
      "Start résumé adventure",
      () => startRun(),
    );
  }

  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => ui.toast.classList.remove("is-visible"), 1050);
  }

  function showOverlay(title, copy, buttonText, buttonAction) {
    ui.title.innerHTML = title;
    ui.copy.textContent = copy;
    ui.primary.textContent = buttonText;
    const arrow = document.createElement("span");
    arrow.textContent = "→";
    ui.primary.append(arrow);
    ui.primary.onclick = buttonAction;
    ui.overlay.hidden = false;
    ui.overlay.classList.remove("is-dismissed");
  }

  function hideOverlay() {
    ui.overlay.classList.add("is-dismissed");
    window.setTimeout(() => {
      if (ui.overlay.classList.contains("is-dismissed")) ui.overlay.hidden = true;
    }, 270);
  }

  function playSound(type) {
    if (state.muted || !audioEnabled) return;
    try {
      const output = getAudioOutput();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      const patterns = {
        token: [880, 1320, .13, "sine"], gate: [560, 900, .16, "triangle"],
        trick: [420, 1080, .24, "sine"], crash: [180, 65, .25, "sawtooth"],
        jump: [250, 480, .12, "triangle"], land: [125, 70, .2, "sine"],
        carve: [390, 180, .18, "sawtooth"], select: [340, 420, .06, "sine"],
        boost: [300, 920, .2, "sawtooth"], finish: [520, 1040, .45, "sine"],
      };
      const [from, to, duration, waveform] = patterns[type] || patterns.select;
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, to), now + duration);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.08, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(gain).connect(output);
      oscillator.start(now);
      oscillator.stop(now + duration + .02);
      const textures = {
        carve: { filter: "highpass", frequency: 820, level: .075 },
        jump: { filter: "bandpass", frequency: 1250, level: .024 },
        land: { filter: "lowpass", frequency: 420, level: .09 },
        crash: { filter: "lowpass", frequency: 260, level: .14 },
      };
      const texture = textures[type];
      if (texture) {
        const noiseBuffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
        const noise = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const textureGain = audioContext.createGain();
        noise.buffer = noiseBuffer;
        filter.type = texture.filter;
        filter.frequency.value = texture.frequency;
        textureGain.gain.setValueAtTime(.0001, now);
        textureGain.gain.exponentialRampToValueAtTime(texture.level, now + .025);
        textureGain.gain.exponentialRampToValueAtTime(.0001, now + duration);
        noise.connect(filter).connect(textureGain).connect(output);
        noise.start(now);
        noise.stop(now + duration);
      }
    } catch (error) {
      audioEnabled = false;
      console.error("ADA Snow Rush audio could not start.", error);
    }
  }

  function scheduleMusicTone(frequency, start, duration, waveform, peak, release = .12) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), start + .012);
    envelope.gain.setValueAtTime(Math.max(.0002, peak), Math.max(start + .013, start + duration - release));
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(envelope).connect(musicGain);
    oscillator.start(start);
    oscillator.stop(start + duration + .02);
  }

  function scheduleMusicNoise(start, duration, filterType, frequency, peak) {
    const noiseBuffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const envelope = audioContext.createGain();
    noise.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = frequency;
    envelope.gain.setValueAtTime(peak, start);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    noise.connect(filter).connect(envelope).connect(musicGain);
    noise.start(start);
    noise.stop(start + duration);
  }

  function scheduleMusicStep(step, start) {
    const beat = 60 / 132;
    const eighth = beat / 2;
    const bass = [55, 55, 65.41, 65.41, 49, 49, 73.42, 73.42];
    const arpeggio = [440, 523.25, 659.25, 783.99, 523.25, 659.25, 880, 659.25, 392, 493.88, 587.33, 783.99, 493.88, 587.33, 783.99, 587.33];
    const position = step % 32;
    const barPosition = Math.floor(position / 8);
    const beatPosition = position % 8;
    const chordRoot = [220, 196, 164.81, 185][barPosition];

    if (beatPosition === 0 || beatPosition === 4) {
      scheduleMusicTone(82, start, .24, "sine", .32, .2);
      scheduleMusicTone(bass[(position / 4) % bass.length], start + .018, .22, "triangle", .11, .16);
    }
    if (beatPosition === 2 || beatPosition === 6) {
      scheduleMusicNoise(start, .18, "bandpass", 1900, .13);
      scheduleMusicTone(185, start, .14, "triangle", .08, .12);
    }
    scheduleMusicNoise(start, .045, "highpass", 7600, beatPosition % 2 === 0 ? .032 : .018);
    if (position % 2 === 0) {
      const note = arpeggio[position / 2];
      scheduleMusicTone(note, start, .31, "triangle", .075, .25);
      scheduleMusicTone(note * 2, start + .012, .24, "sine", .018, .2);
    }
    if (position === 0) {
      [1, 1.25, 1.5].forEach((ratio, index) => {
        scheduleMusicTone(chordRoot * ratio, start, beat * 3.9, "sine", index === 0 ? .024 : .015, .42);
      });
    }
  }

  function startMusic() {
    try {
      audioContext ??= new window.AudioContext();
      if (audioContext.state === "suspended") void audioContext.resume();
      if (!musicGain) {
        musicGain = audioContext.createGain();
        musicGain.gain.value = 0;
        musicGain.connect(audioContext.destination);
      }
      musicGain.gain.setTargetAtTime(state.musicVolume / 100, audioContext.currentTime, .35);
      if (!state.musicStarted) {
        state.musicStarted = true;
        state.musicStep = 0;
        state.nextMusicTime = audioContext.currentTime + .06;
        musicScheduler = window.setInterval(() => {
          if (!audioContext || !musicGain || audioContext.state !== "running") return;
          const stepDuration = 60 / 132 / 2;
          const scheduleAhead = audioContext.currentTime + .12;
          while (state.nextMusicTime < scheduleAhead) {
            scheduleMusicStep(state.musicStep, state.nextMusicTime);
            state.musicStep = (state.musicStep + 1) % 32;
            state.nextMusicTime += stepDuration;
          }
        }, 25);
      }
    } catch (error) {
      console.error("ADA Snow Rush music could not start.", error);
    }
  }

  function startWind() {
    if (state.muted || !audioEnabled) return;
    try {
      const output = getAudioOutput();
      if (windGain) return;
      const sampleRate = audioContext.sampleRate;
      const noiseBuffer = audioContext.createBuffer(1, sampleRate * 2, sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      for (let index = 0; index < channel.length; index += 1) channel[index] = Math.random() * 2 - 1;
      const noise = audioContext.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      windFilter = audioContext.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 620;
      windGain = audioContext.createGain();
      windGain.gain.value = .0001;
      noise.connect(windFilter).connect(windGain).connect(output);
      noise.start();
    } catch (error) {
      audioEnabled = false;
      console.error("ADA Snow Rush wind audio could not start.", error);
    }
  }

  function updateWind() {
    if (!windGain || !audioContext) return;
    const level = levels[state.mode === "menu" ? state.selectedLevel : state.level] || levels[0];
    const speedFactor = Math.max(0, Math.min(1, state.speed / (level.speed * 1.35)));
    const volume = state.mode === "playing" ? .004 + speedFactor * .035 : .0001;
    windGain.gain.setTargetAtTime(volume, audioContext.currentTime, .18);
    if (windFilter) windFilter.frequency.setTargetAtTime(380 + speedFactor * 1150, audioContext.currentTime, .22);
  }

  function startRun(levelIndex = state.selectedLevel) {
    if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= levels.length) return;
    startWind();
    startMusic();
    state.level = levelIndex;
    state.selectedLevel = levelIndex;
    state.distance = 0;
    state.score = 0;
    state.tokens = 0;
    state.health = 3;
    state.combo = 1;
    state.comboTime = 0;
    state.speed = levels[levelIndex].speed * .34;
    state.x = 0;
    state.xVelocity = 0;
    state.lean = 0;
    state.cameraTilt = 0;
    state.cameraX = 0;
    state.cameraY = 0;
    state.jumpHeight = 0;
    state.jumpVelocity = 0;
    state.rotation = 0;
    state.trickTarget = 0;
    state.trickActive = false;
    state.trickCount = 0;
    state.airTricks = 0;
    state.cleanLandings = 0;
    state.gatesPassed = 0;
    state.elapsed = 0;
    state.arrivalTime = 0;
    state.shake = 0;
    state.boostTime = 0;
    state.invulnerable = 0;
    state.avalanche = 0;
    state.previousSteer = 0;
    state.carveSoundCooldown = 0;
    state.powderAccumulator = 0;
    state.particles = [];
    state.finishStats = null;
    state.mode = "playing";
    createWorld(levelIndex);
    ui.picker.hidden = true;
    ui.storyResume.hidden = true;
    ui.storyUi.hidden = false;
    ui.storyPassport.hidden = true;
    ui.storyPassportToggle.setAttribute("aria-expanded", "false");
    ui.storyCard.hidden = true;
    ui.storyCard.classList.remove("is-visible");
    window.clearTimeout(state.storyNotificationTimer);
    renderStoryPassport();
    ui.level.textContent = `RUN 0${levelIndex + 1}  ·  ${levels[levelIndex].tagline}`;
    ui.hint.textContent = levelIndex === 2 ? "The avalanche gains ground if you slow down." : "Thread the glowing gates to charge your combo.";
    hideOverlay();
    updateHud();
    playSound("select");
  }

  function resetToMenu() {
    state.mode = "menu";
    state.selectedLevel = Math.min(state.selectedLevel, levelsUnlocked - 1);
    ui.storyUi.hidden = true;
    showMenuOverlay();
  }

  function award(points, message, sound = "token") {
    state.score += points * state.combo;
    state.comboTime = 4;
    playSound(sound);
    showToast(`${message}  +${(points * state.combo).toLocaleString()}  ×${state.combo}`);
    burst(width / 2 + state.x * 220, 465 - state.jumpHeight, "#9af4ff", 14);
  }

  function burst(x, y, color, count = 10) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 220;
      state.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 45,
        life: .35 + Math.random() * .55, maxLife: .9, size: 2 + Math.random() * 5, color,
      });
    }
  }

  function crash(message) {
    if (state.invulnerable > 0 || state.mode !== "playing") return;
    state.health -= 1;
    state.combo = 1;
    state.comboTime = 0;
    state.invulnerable = 1.7;
    state.shake = .8;
    state.speed *= .52;
    playSound("crash");
    burst(width / 2 + state.x * 240, 560 - state.jumpHeight, "#e4faff", 25);
    showToast(message);
    if (state.health <= 0) endRun(false);
  }

  function jump() {
    if (state.mode !== "playing" || state.jumpHeight > 0) return;
    state.jumpVelocity = 720;
    state.trickActive = true;
    state.rotation = 0;
    state.trickTarget = 0;
    state.airTricks = 0;
    playSound("jump");
    burst(width / 2 + state.x * 230, 565, "#d4f7ff", 7);
  }

  function startTrick(direction) {
    if (state.mode !== "playing" || state.jumpHeight < 10) return;
    const multiplier = direction === "back" ? 1 : -1;
    state.trickTarget += Math.PI * 2 * multiplier;
    state.airTricks += 1;
    state.trickCount += 1;
    state.score += 45 * state.combo;
    state.comboTime = 4;
    showToast(direction === "back" ? "BACKFLIP!" : "FRONTFLIP!");
    playSound("trick");
  }

  function addCombo() {
    state.combo = Math.min(9, state.combo + 1);
    state.comboTime = 4;
  }

  function collectObjects() {
    for (const object of state.objects) {
      if (object.passed) continue;
      const delta = object.distance - state.distance;
      if (delta > 8) continue;
      if (delta < -8) {
        object.passed = true;
        if (object.type === "gate" && object.gateSide !== "cleared") {
          if (object.gateSide !== "missed") {
            object.gateSide = "missed";
            state.combo = 1;
            state.comboTime = 0;
          }
        }
        continue;
      }
      const lateral = Math.abs(state.x - object.x);
      if (object.type === "gate") {
        object.passed = true;
        if (lateral < object.halfWidth - .08) {
          object.gateSide = "cleared";
          state.gatesPassed += 1;
          addCombo();
          award(180, "GATE THREAD!", "gate");
          if (Number.isInteger(object.chapter)) showStoryCheckpoint(object.chapter);
        } else {
          object.gateSide = "missed";
          state.combo = 1;
          state.comboTime = 0;
          showToast("GATE MISSED");
        }
      } else if (object.type === "token" && lateral < .18 && state.jumpHeight < 90) {
        object.passed = true;
        state.tokens += 1;
        award(250, "ADA TOKEN!");
      } else if (object.type === "boost" && lateral < .2) {
        object.passed = true;
        state.boostTime = 3.8;
        award(130, "SPEED BOOST!", "boost");
      } else if (object.type === "ramp" && lateral < .25) {
        object.passed = true;
        if (state.jumpHeight === 0) {
          state.jumpVelocity = 710;
          state.trickActive = true;
          state.rotation = 0;
          state.trickTarget = 0;
          state.airTricks = 0;
          playSound("jump");
          showToast("RAMP HIT — GO BIG!");
        }
      } else if (["tree", "bank"].includes(object.type) && lateral < .2 && state.jumpHeight < 70) {
        object.passed = true;
        crash(object.type === "tree" ? "TREE! FIND YOUR LINE" : "SNOWBANK! WATCH THE EDGE");
      } else if (object.type === "ice" && lateral < .26 && state.jumpHeight < 50) {
        object.passed = true;
        state.xVelocity += (state.x < object.x ? -1 : 1) * .9;
        state.combo = 1;
        showToast("ICE PATCH!");
      }
    }
  }

  function endRun(won) {
    if (state.mode !== "playing" && state.mode !== "arriving") return;
    state.score = Math.round(state.score);
    state.mode = won ? "finished" : "lost";
    const storyComplete = won;
    ui.storyUi.hidden = true;
    ui.storyResume.hidden = !storyComplete;
    if (storyComplete) {
      renderStoryPassport();
      renderStoryResume();
    }
    const medal = state.score > 8500 ? "GOLD" : state.score > 4300 ? "SILVER" : "BRONZE";
    state.finishStats = { won, medal, score: state.score, tricks: state.trickCount, gates: state.gatesPassed, tokens: state.tokens };
    if (won) {
      playSound("finish");
      const previousBest = Number(bestByLevel[state.level] || 0);
      if (state.score > previousBest) {
        bestByLevel[state.level] = state.score;
        medalsByLevel[state.level] = medal;
        save("adaSnowRushLevelBest", bestByLevel);
        save("adaSnowRushLevelMedals", medalsByLevel);
      }
      const newBest = Math.max(storageBest, state.score);
      if (newBest > storageBest) {
        storageBest = newBest;
        save("adaSnowRushBest", newBest);
      }
      const earned = new Set(achievements);
      if (state.trickCount > 0) earned.add("first-trick");
      if (state.gatesPassed >= 5) earned.add("gate-runner");
      if (state.tokens >= 5) earned.add("token-hunter");
      if (state.health === 3) earned.add("perfect-run");
      if (state.level === 2) earned.add("avalanche-master");
      achievements.clear();
      earned.forEach((achievement) => achievements.add(achievement));
      save("adaSnowRushAchievements", [...earned]);
    } else {
      playSound("crash");
    }
    updateRecordDisplay();
    const title = storyComplete
      ? "You reached ADA University.<br><em>Story complete.</em>"
      : won ? `Run complete.<br><em>${medal} medal.</em>` : "The mountain<br><em>got you.</em>";
    const finalScore = Math.round(state.score);
    const copy = won
      ? `${levels[state.level].name} complete. Score ${finalScore.toLocaleString()} · ${state.trickCount} tricks · ${state.gatesPassed} gates · ${state.tokens} ADA tokens. ${medal} medal.`
      : `You scored ${finalScore.toLocaleString()} with ${state.trickCount} tricks. ${state.level === 2 ? "The avalanche rolled over the trail." : "Take a breath, pick your line, and try again."}`;
    const finishCopy = storyComplete
      ? `${levels[state.level].name} complete. You reached ADA University with ${state.storyStamps.size} of eight résumé chapters collected. Explore your collection below.`
      : won
      ? `${copy} You reached ADA University.`
      : copy;
    ui.picker.hidden = false;
    renderLevelPicker();
    showOverlay(title, finishCopy, storyComplete ? "Ski the story again" : "Try again", () => {
      startRun(state.selectedLevel);
    });
    ui.storyResume.hidden = !storyComplete;
  }

  function updateHud() {
    const level = levels[state.level] || levels[state.selectedLevel];
    const progress = level.length ? Math.min(100, state.distance / level.length * 100) : 0;
    ui.score.textContent = fmt(state.score);
    ui.speed.textContent = String(Math.round(state.speed * 3.6));
    ui.health.textContent = `${"♥ ".repeat(Math.max(0, state.health))}${"♡ ".repeat(3 - Math.max(0, state.health))}`.trim();
    ui.combo.textContent = `×${state.combo}`;
    ui.progress.textContent = `${Math.floor(progress)}%`;
    ui.progressBar.style.width = `${progress}%`;
    ui.tokens.textContent = String(state.tokens).padStart(2, "0");
    {
      const next = state.objects.find(object => Number.isInteger(object.chapter) && !object.passed);
      const target = document.querySelector("[data-story-next]");
      target.textContent = next ? storyChapters[next.chapter].flag + " · " + Math.max(0, Math.round(next.distance - state.distance)) + " m" : "FINISH · ADA UNIVERSITY";
    }
    ui.mapPlayer.style.left = `${50 + state.x * 40}%`;
    ui.mapMarker.style.top = `${Math.max(1, 26 - (state.distance / level.length) * 24)}px`;
  }

  function update(dt) {
    state.elapsed += dt;
    const level = levels[state.level] || levels[state.selectedLevel];
    state.carveSoundCooldown = Math.max(0, state.carveSoundCooldown - dt);
    if (state.mode === "playing") {
      const steer = (state.keys.has("ArrowRight") || state.keys.has("d") ? 1 : 0) - (state.keys.has("ArrowLeft") || state.keys.has("a") ? 1 : 0);
      const boost = state.boostTime > 0 ? 1.25 : 1;
      state.boostTime = Math.max(0, state.boostTime - dt);
      const sprinting = state.keys.has("Shift");
      const maxSpeed = level.speed * (sprinting ? 1.43 : 1.18) * boost;
      const turnDrag = Math.abs(steer) * .8 + Math.abs(state.xVelocity) * .22;
      const slopeAcceleration = 4.4 + (sprinting ? 1.5 : 0);
      const aerodynamicDrag = state.speed * .105;
      state.speed = Math.max(0, Math.min(maxSpeed, state.speed + (slopeAcceleration - aerodynamicDrag - turnDrag) * dt));
      const lateralAcceleration = steer * (.42 + state.speed * .026);
      const edgeGrip = Math.abs(state.x) > .84 ? 1.5 : 0;
      state.xVelocity += (lateralAcceleration - state.xVelocity * (1.45 + edgeGrip + Math.abs(steer) * .26)) * dt;
      state.x = Math.max(-1.06, Math.min(1.06, state.x + state.xVelocity * dt));
      const leanTarget = Math.max(-.42, Math.min(.42, steer * .16 + state.xVelocity * .1));
      state.lean += (leanTarget - state.lean) * (1 - Math.exp(-dt * 5.5));
      const cameraTargetX = -state.x * 24 - state.xVelocity * 3;
      state.cameraX += (cameraTargetX - state.cameraX) * (1 - Math.exp(-dt * 2.8));
      const cameraTiltTarget = Math.max(-.042, Math.min(.042, state.xVelocity * -.018));
      state.cameraTilt += (cameraTiltTarget - state.cameraTilt) * (1 - Math.exp(-dt * 2.8));
      if (Math.abs(state.x) > .98 && state.jumpHeight < 20) {
        state.x = Math.sign(state.x) * .98;
        if (Math.abs(state.xVelocity) > 1.4) crash("TRAIL EDGE!");
      }
      if (Math.abs(steer) > .3 && Math.abs(state.xVelocity) > .17 && state.carveSoundCooldown <= 0) {
        playSound("carve");
        state.carveSoundCooldown = .42;
      }
      state.previousSteer = steer;

      state.distance += state.speed * dt;
      state.resortSkiers.forEach((npc) => {
        npc.distance += npc.pace * dt;
        if (npc.distance - state.distance < -45) {
          npc.distance = state.distance + viewDistance * .8 + Math.random() * 150;
        }
      });
      state.score += Math.max(0, state.speed * dt * .52);
      state.comboTime -= dt;
      if (state.comboTime <= 0 && state.combo > 1) state.combo = Math.max(1, state.combo - dt * .45);
      state.invulnerable = Math.max(0, state.invulnerable - dt);
      state.shake = Math.max(0, state.shake - dt);
      const cameraTargetY = -Math.min(32, state.jumpHeight * .11);
      state.cameraY += (cameraTargetY - state.cameraY) * (1 - Math.exp(-dt * 4.2));
      if (state.jumpHeight > 0 || state.jumpVelocity > 0) {
        state.jumpHeight += state.jumpVelocity * dt;
        state.jumpVelocity -= 1300 * dt;
        if (state.jumpHeight <= 0) {
          const landingImpact = Math.min(1, Math.abs(state.jumpVelocity) / 850);
          state.jumpHeight = 0;
          state.jumpVelocity = 0;
          if (state.trickActive) {
            const fullTurns = Math.floor(Math.abs(state.rotation) / (Math.PI * 2) + .04);
            const incomplete = Math.abs(state.rotation - state.trickTarget) > .55;
            if (incomplete || fullTurns === 0 && state.airTricks > 0) {
              crash("WIPEOUT — LAND YOUR FLIP!");
            } else if (fullTurns > 0) {
              state.cleanLandings += 1;
              addCombo();
              state.score += fullTurns * 500 * state.combo;
              showToast(`CLEAN LANDING!  +${fullTurns * 500 * state.combo}`);
              playSound("land");
              burst(width / 2 + state.x * 230, 572, "#ffffff", 20 + Math.round(landingImpact * 14));
            } else {
              state.score += 60;
              playSound("land");
              burst(width / 2 + state.x * 230, 572, "#f7fcff", 8 + Math.round(landingImpact * 10));
            }
          }
          state.trickActive = false;
          state.rotation = 0;
          state.trickTarget = 0;
          state.cameraY = 8;
          state.cameraTilt *= .45;
        } else if (state.trickActive) {
          const remaining = state.trickTarget - state.rotation;
          state.rotation += Math.sign(remaining) * Math.min(Math.abs(remaining), dt * 12.5);
        }
      }
      collectObjects();
      if (state.level === 2) {
        state.avalanche += dt * (state.speed < 36 ? 1.1 : .3);
        if (state.avalanche > 27) {
          state.avalanche = 0;
          crash("AVALANCHE DEBRIS!");
        }
      }
      if (state.distance >= level.length && state.mode === "playing") {
        state.distance = level.length;
        state.mode = "arriving";
        state.arrivalTime = 0;
        state.keys.clear();
      }
      const playerX = width / 2 + state.x * 255;
      if (state.jumpHeight === 0 && state.speed > 5) {
        const powderRate = 11 + state.speed * .55 + Math.abs(state.xVelocity) * 55;
        state.powderAccumulator += powderRate * dt;
        while (state.powderAccumulator >= 1) {
          state.powderAccumulator -= 1;
          const index = state.particles.length;
          const side = index % 2 ? -1 : 1;
          const carveSpray = Math.abs(state.xVelocity) > .24;
          state.particles.push({
            x: playerX + side * (17 + Math.random() * 10),
            y: 578 + Math.random() * 8,
            vx: -state.xVelocity * 75 + (Math.random() - .5) * (carveSpray ? 145 : 42),
            vy: -(18 + Math.random() * (carveSpray ? 90 : 42)),
            life: .24 + Math.random() * .28,
            maxLife: .52,
            size: 2 + Math.random() * (carveSpray ? 7 : 4),
            color: Math.random() > .35 ? "#f8fcff" : "#cfe2ec",
          });
        }
      }
      if (state.particles.length > 420) state.particles.splice(0, state.particles.length - 420);
      updateHud();
      updateWind();
    } else if (state.mode === "arriving") {
      state.arrivalTime += dt;
      state.speed += (0 - state.speed) * (1 - Math.exp(-dt * .8));
      state.cameraX += (0 - state.cameraX) * (1 - Math.exp(-dt * .55));
      state.cameraY += (0 - state.cameraY) * (1 - Math.exp(-dt * 1.2));
      updateWind();
      if (state.arrivalTime >= 2.6) endRun(true);
    } else {
      state.cameraX += (0 - state.cameraX) * (1 - Math.exp(-dt * 2));
      state.cameraY += (0 - state.cameraY) * (1 - Math.exp(-dt * 2.5));
      updateWind();
    }

    for (const flake of state.snow) {
      flake.y += flake.speed * dt * (state.mode === "playing" ? .55 + state.speed * .085 : .45);
      flake.x += flake.drift * dt;
      if (flake.y > height + 5) { flake.y = -5; flake.x = Math.random() * width; }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
    }
    state.clouds.forEach((cloud) => {
      cloud.x -= cloud.speed * dt;
      if (cloud.x + cloud.width < 0) cloud.x = width + 40;
    });
    state.particles = state.particles.filter((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 260 * dt;
      particle.life -= dt;
      return particle.life > 0;
    });
  }

  function fillPoly(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  function drawMountain(x, baseY, peakY, span, color) {
    fillPoly([[x - span, baseY], [x - span * .55, peakY + 45], [x - span * .2, peakY], [x + span * .08, peakY + 35], [x + span * .43, peakY - 5], [x + span, baseY]], color);
    fillPoly([[x - span * .2, peakY], [x + span * .08, peakY + 35], [x + span * .43, peakY - 5], [x + span * .24, peakY + 25]], "rgba(255,255,255,.55)");
  }

  function drawBuilding(x, y, scale, kind, side) {
    if (scale < .05) return;
    const w = (kind === "library" ? 210 : 146) * scale;
    const h = (kind === "library" ? 128 : 92) * scale;
    const base = y;
    const left = x - w / 2;
    const warm = state.level === 2 ? "#ffb980" : "#ffd794";
    fillPoly([[left - 8 * scale, base - h], [x, base - h - 24 * scale], [left + w + 8 * scale, base - h]], "#52697f");
    ctx.fillStyle = kind === "library" ? "#43566b" : "#52647a";
    ctx.fillRect(left, base - h, w, h);
    ctx.fillStyle = kind === "library" ? "#253d56" : "#31485e";
    ctx.fillRect(left + 8 * scale, base - h + 8 * scale, w - 16 * scale, 16 * scale);
    const cols = kind === "library" ? 6 : 4;
    for (let col = 0; col < cols; col += 1) {
      for (let row = 0; row < 2; row += 1) {
        ctx.fillStyle = (col + row + Math.floor(state.elapsed * 2)) % 5 === 0 ? "#addef2" : warm;
        ctx.globalAlpha = .68 + Math.sin(state.elapsed * 2 + col) * .12;
        ctx.fillRect(left + (15 + col * (w - 30 * scale) / cols) * scale, base - h + (39 + row * 30) * scale, 12 * scale, 15 * scale);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#e7f2fa";
    ctx.font = `700 ${Math.max(5, 11 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(kind === "library" ? "ADA  LIBRARY" : side < 0 ? "ADA UNIVERSITY" : "ADA CAMPUS", x, base - h + 30 * scale);
    if (kind === "library") {
      ctx.fillStyle = "rgba(149,226,250,.35)";
      ctx.fillRect(left + w * .28, base - h + 42 * scale, w * .44, h * .53);
      ctx.fillStyle = "#465c74";
      ctx.fillRect(left + w * .46, base - 42 * scale, w * .12, 42 * scale);
    }
  }

  function drawLift() {
    const sway = Math.sin(state.distance * .00035) * 10;
    const startX = 1090 + sway;
    const startY = horizon - 34;
    const endX = 1260 + sway;
    const endY = horizon + 102;
    ctx.strokeStyle = "rgba(54,75,95,.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.strokeStyle = "rgba(244,251,255,.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX, startY - 3);
    ctx.lineTo(endX, endY - 3);
    ctx.stroke();

    [.3, .78].forEach((position, index) => {
      const x = startX + (endX - startX) * position;
      const y = startY + (endY - startY) * position;
      const towerHeight = 32 + index * 23;
      ctx.strokeStyle = "#576b7d";
      ctx.lineWidth = 7 - index;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + towerHeight);
      ctx.lineTo(x, y - 4);
      ctx.lineTo(x + 8, y + towerHeight);
      ctx.stroke();
      ctx.fillStyle = "#ef8e78";
      ctx.fillRect(x - 10, y + towerHeight - 3, 20, 6);
      ctx.fillStyle = "rgba(250,254,255,.68)";
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 17, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let index = 0; index < 3; index += 1) {
      const position = (state.elapsed * .045 + index * .34) % 1;
      const x = startX + (endX - startX) * position;
      const y = startY + (endY - startY) * position;
      ctx.strokeStyle = "rgba(48,66,84,.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 20);
      ctx.stroke();
      ctx.strokeStyle = "#384e63";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 20);
      ctx.lineTo(x + 8, y + 20);
      ctx.lineTo(x + 11, y + 26);
      ctx.lineTo(x - 11, y + 26);
      ctx.closePath();
      ctx.stroke();
    }
  }

  function project(distance, x) {
    const t = Math.max(0, Math.min(1, 1 - distance / viewDistance));
    const curve = Math.sin((state.distance + distance) * .0014) * 95 * t;
    const roadWidth = 100 + t * 730;
    const center = width / 2 + curve + state.cameraX;
    return { t, y: horizon + t ** 1.6 * 278, center, roadWidth, x: center + x * roadWidth * .42, scale: .13 + t * 1.3 };
  }

  function drawBackground() {
    if (resort.complete && resort.naturalWidth) {
      drawResortBackground();
      return;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, state.level === 2 ? "#34476b" : "#6383a3");
    sky.addColorStop(.45, state.level === 2 ? "#e68e83" : "#c7e4f0");
    sky.addColorStop(.67, "#ecf6fb");
    sky.addColorStop(1, "#a9c5d5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const sun = ctx.createRadialGradient(910, 114, 5, 910, 114, 190);
    sun.addColorStop(0, "rgba(255,239,204,.7)");
    sun.addColorStop(.3, "rgba(255,218,191,.19)");
    sun.addColorStop(1, "rgba(255,218,191,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(700, 0, 420, 330);
    ctx.fillStyle = "rgba(255,237,211,.88)";
    ctx.beginPath();
    ctx.arc(910, 118, 36, 0, Math.PI * 2);
    ctx.fill();

    state.clouds.forEach((cloud) => {
      ctx.globalAlpha = cloud.alpha;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.width * .42, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + cloud.width * .2, cloud.y - 7, cloud.width * .3, 17, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + cloud.width * .42, cloud.y + 1, cloud.width * .34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    const offset = (state.distance * .045) % 310;
    for (let i = -1; i < 6; i += 1) {
      const x = i * 275 - offset * .25;
      drawMountain(x, horizon + 15, 32 + ((i + 5) % 3) * 36, 205, "#93aeca");
      drawMountain(x + 95, horizon + 23, 64 + ((i + 7) % 2) * 28, 180, "#b2c8d7");
    }
    fillPoly([[0, horizon + 15], [240, horizon - 13], [415, horizon + 12], [650, horizon - 23], [868, horizon + 8], [1088, horizon - 22], [1280, horizon + 12], [1280, 310], [0, 310]], "#f0f7fa");
    for (let x = -20; x <= width + 20; x += 26) {
      const treeY = horizon + 12 + Math.sin(x * .045 + state.distance * .0005) * 13;
      const treeHeight = 15 + Math.abs(Math.sin(x * .031)) * 20;
      ctx.globalAlpha = .32;
      fillPoly([[x, treeY - treeHeight], [x - treeHeight * .42, treeY], [x + treeHeight * .42, treeY]], x % 2 ? "#496978" : "#557686");
      ctx.globalAlpha = 1;
    }
    drawBuilding(260 - offset * .35, horizon + 32, .62, "campus", -1);
    drawBuilding(1010 + offset * .25, horizon + 28, .68, "library", 1);
    drawLift();
    ctx.fillStyle = "#607b8b";
    ctx.fillRect(620, horizon + 16, 10, 28);
    ctx.fillStyle = "#d9f9ff";
    ctx.font = "700 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ADA WINTER FESTIVAL", 625, horizon + 10);
  }

  function drawResortBackground() {
    const level = levels[state.mode === "menu" ? state.selectedLevel : state.level] || levels[0];
    const progress = state.mode === "menu" ? 0 : Math.min(1, state.distance / level.length);
    const approach = progress * progress * (3 - 2 * progress);
    const arrival = Math.min(1, state.arrivalTime / 2.6);
    const arrivalEase = arrival * arrival * (3 - 2 * arrival);
    const zoom = 1 + approach * .62 + arrivalEase * .16;
    const imageWidth = width * zoom;
    const imageHeight = height * zoom;
    const focusX = width * .51;
    const focusY = height * .42;
    const cameraSway = state.cameraX;
    const cameraBob = state.mode === "playing" ? Math.sin(state.elapsed * 4.5) * Math.min(1.4, state.speed / level.speed) : 0;
    const imageX = focusX * (1 - zoom) - cameraSway;
    const imageY = focusY * (1 - zoom) + cameraBob + state.cameraY * .2;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(resort, imageX, imageY, imageWidth, imageHeight);

    const light = ctx.createLinearGradient(0, 0, 0, height);
    light.addColorStop(0, "rgba(10,26,47,.08)");
    light.addColorStop(.4, "rgba(9,24,44,0)");
    light.addColorStop(1, "rgba(10,27,45,0)");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
  }

  function drawTrail() {
    if (resort.complete && resort.naturalWidth) {
      drawSkiTracks();
      return;
    }

    const centerTop = width / 2 + Math.sin(state.distance * .0014) * 95;
    const centerBottom = width / 2 + Math.sin((state.distance - 30) * .0014) * 95;
    const topWidth = 100;
    const bottomWidth = 550;
    fillPoly([[centerTop - topWidth, horizon], [centerTop + topWidth, horizon], [centerBottom + bottomWidth, height], [centerBottom - bottomWidth, height]], "#e8f2f7");
    fillPoly([[centerTop - topWidth, horizon], [centerTop - topWidth + 18, horizon], [centerBottom - bottomWidth + 44, height], [centerBottom - bottomWidth, height]], "#d4e4ee");
    fillPoly([[centerTop + topWidth - 18, horizon], [centerTop + topWidth, horizon], [centerBottom + bottomWidth, height], [centerBottom + bottomWidth - 44, height]], "#d5e5ee");

    const stripeOffset = (state.distance * .8) % 74;
    for (let i = 0; i < 12; i += 1) {
      const t = (i * 74 + stripeOffset) / 850;
      if (t > 1) continue;
      const y = horizon + t * (height - horizon);
      const w = 100 + t * 730;
      const center = width / 2 + Math.sin((state.distance + (1 - t) * 800) * .0014) * 95 * (1 - t);
      ctx.fillStyle = `rgba(255,255,255,${.17 + t * .16})`;
      ctx.fillRect(center - w * .36, y, w * .72, Math.max(1, t * 3));
    }
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 9; i += 1) {
        const distance = ((i * 115 - (state.distance * .9) % 1035) + 1035) % 1035;
        const p = project(distance, side * 1.22);
        const size = p.scale * 14;
        if (p.y < horizon) continue;
        ctx.fillStyle = "rgba(255,255,255,.5)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, size * 1.7, size * .5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i % 2 ? "#58758d" : "#49647d";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - size * 2.2);
        ctx.lineTo(p.x - size, p.y);
        ctx.lineTo(p.x + size, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.82)";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - size * 2.2);
        ctx.lineTo(p.x - size * .35, p.y - size * 1.25);
        ctx.lineTo(p.x + size * .22, p.y - size * 1.2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawSkiTracks() {
    if (state.mode !== "playing") return;
    const playerX = width / 2 + state.x * 255;
    const sway = Math.sin(state.distance * .0014) * 55;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let track = -1; track <= 1; track += 2) {
      const offset = track * (8 + Math.abs(state.xVelocity) * 3);
      ctx.beginPath();
      ctx.moveTo(playerX + offset, 594 - state.jumpHeight * .05);
      ctx.bezierCurveTo(
        playerX + offset * 1.2 + state.xVelocity * 8,
        640,
        width / 2 + sway + offset * 2,
        681,
        width / 2 + sway + track * 48,
        height + 30,
      );
      ctx.strokeStyle = "rgba(100,135,157,.23)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.32)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    if (state.speed > 43 && state.jumpHeight < 12) {
      const spray = ctx.createRadialGradient(playerX, 578, 2, playerX, 578, 52 + state.speed * .3);
      spray.addColorStop(0, "rgba(255,255,255,.23)");
      spray.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spray;
      ctx.beginPath();
      ctx.ellipse(playerX, 579, 74, 25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const speedRatio = speedRatioForMotion();
    if (speedRatio > 1.35) {
      ctx.globalAlpha = Math.min(.25, (speedRatioForMotion() - 1.35) * .13);
      ctx.strokeStyle = "#f4fbff";
      ctx.lineWidth = 2;
      for (let streak = 0; streak < 18; streak += 1) {
        const x = (streak * 179 + state.elapsed * state.speed * 13) % width;
        const y = (streak * 97 + state.elapsed * state.speed * 21) % height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - state.xVelocity * 13, y + 22 + state.speed * .2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function speedRatioForMotion() {
    const level = levels[state.mode === "menu" ? state.selectedLevel : state.level] || levels[0];
    return state.speed / level.speed;
  }

  function drawObjects() {
    const visible = state.objects
      .filter((object) => !object.passed && object.distance >= state.distance - 20 && object.distance - state.distance < viewDistance)
      .sort((a, b) => b.distance - a.distance);
    visible.forEach((object) => {
      const p = project(object.distance - state.distance, object.x);
      const s = p.scale;
      if (object.type === "gate") {
        const halfWidth = object.halfWidth * p.roadWidth * .42;
        const left = p.x - halfWidth;
        const right = p.x + halfWidth;
        const post = Math.max(1.5, 2.5 * s);
        const tall = Math.max(11, 64 * s);
        const fabricHeight = tall * .53;
        const gateColor = Math.round(object.distance / 100) % 2 ? "#c8323d" : "#1673b5";
        const fabricWave = Math.sin(state.elapsed * 3.1 + object.distance * .03) * Math.max(1, s * 2.2);
        ctx.fillStyle = "rgba(31,53,69,.28)";
        ctx.beginPath();
        ctx.ellipse(left, p.y + 1.5 * s, 10 * s, 3 * s, -.08, 0, Math.PI * 2);
        ctx.ellipse(right, p.y + 1.5 * s, 10 * s, 3 * s, .08, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(41,58,71,.24)";
        ctx.lineWidth = Math.max(1, post * .8);
        ctx.beginPath();
        ctx.moveTo(left + post, p.y - tall * .22);
        ctx.lineTo(left + 4 * s, p.y + 4 * s);
        ctx.moveTo(right - post, p.y - tall * .22);
        ctx.lineTo(right + 4 * s, p.y + 4 * s);
        ctx.stroke();
        ctx.fillStyle = "#f8fbfc";
        ctx.fillRect(left - post / 2, p.y - tall, post, tall);
        ctx.fillRect(right - post / 2, p.y - tall, post, tall);
        ctx.fillStyle = gateColor;
        ctx.fillRect(left - post / 2, p.y - tall, post, tall * .23);
        ctx.fillRect(right - post / 2, p.y - tall, post, tall * .23);
        fillPoly([
          [left, p.y - tall], [right, p.y - tall + fabricWave],
          [right, p.y - tall + fabricHeight + fabricWave * .55],
          [left, p.y - tall + fabricHeight],
        ], gateColor);
        if (Number.isInteger(object.chapter)) {
          const chapter = storyChapters[object.chapter];
          const fontSize = Math.max(4, Math.min(fabricHeight * .48, (right - left - 8) / (chapter.flag.length * .65)));
          ctx.save();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#fff";
          ctx.shadowColor = "rgba(0,0,0,.65)";
          ctx.shadowBlur = 2 * s;
          ctx.font = `800 ${fontSize}px sans-serif`;
          ctx.fillText(chapter.flag, p.x, p.y - tall + fabricHeight * .61 + fabricWave * .35, right - left - 4);
          if (fabricHeight > 16) {
            ctx.font = `800 ${Math.max(6, fabricHeight * .28)}px sans-serif`;
            ctx.fillText(chapter.icon + "  " + String(object.chapter + 1).padStart(2, "0"), p.x, p.y - tall + fabricHeight * .22, right - left - 4);
          }
          ctx.restore();
        }
        ctx.strokeStyle = "rgba(255,255,255,.17)";
        ctx.lineWidth = Math.max(.6, s);
        ctx.beginPath();
        ctx.moveTo(left + halfWidth * .42, p.y - tall + 2 * s);
        ctx.lineTo(left + halfWidth * .42, p.y - tall + fabricHeight - 2 * s + fabricWave * .4);
        ctx.stroke();
      } else if (object.type === "token") {
        ctx.save();
        ctx.shadowColor = "#ffcf57";
        ctx.shadowBlur = 18 * s;
        ctx.fillStyle = "#ffcf57";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 23 * s, 9 * s, 12 * s, Math.sin(state.elapsed * 4) * .4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff5c3";
        ctx.font = `bold ${Math.max(6, 12 * s)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("A", p.x, p.y - 19 * s);
        ctx.restore();
      } else if (object.type === "boost") {
        ctx.save();
        ctx.shadowColor = "#84f4fd";
        ctx.shadowBlur = 18 * s;
        ctx.fillStyle = "#73e8f5";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 34 * s);
        ctx.lineTo(p.x + 14 * s, p.y - 15 * s);
        ctx.lineTo(p.x, p.y - 20 * s);
        ctx.lineTo(p.x - 12 * s, p.y - 6 * s);
        ctx.lineTo(p.x - 7 * s, p.y - 28 * s);
        ctx.lineTo(p.x, p.y - 24 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (object.type === "ramp") {
        fillPoly([[p.x - 35 * s, p.y], [p.x + 37 * s, p.y], [p.x + 30 * s, p.y - 12 * s], [p.x - 23 * s, p.y - 28 * s]], "#7f9bb0");
        fillPoly([[p.x - 23 * s, p.y - 28 * s], [p.x + 30 * s, p.y - 12 * s], [p.x + 35 * s, p.y - 12 * s], [p.x - 20 * s, p.y - 31 * s]], "#f9fdff");
        ctx.fillStyle = "#66e8f2";
        ctx.fillRect(p.x - 18 * s, p.y - 31 * s, 36 * s, 3 * s);
      } else if (object.type === "tree") {
        const h = 63 * s;
        ctx.fillStyle = "#5b493d";
        ctx.fillRect(p.x - 3 * s, p.y - h * .3, 6 * s, h * .32);
        for (let row = 0; row < 3; row += 1) {
          fillPoly([[p.x, p.y - h + row * h * .24], [p.x - h * (.22 - row * .025), p.y - h * (.47 - row * .18)], [p.x + h * (.22 - row * .025), p.y - h * (.47 - row * .18)]], row % 2 ? "#355a65" : "#284e60");
          ctx.fillStyle = "rgba(244,252,255,.8)";
          ctx.fillRect(p.x - h * .13, p.y - h + row * h * .24, h * .26, 2 * s);
        }
      } else if (object.type === "bank") {
        ctx.fillStyle = "#b8d1df";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 8 * s, 33 * s, 11 * s, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#f6fbff";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 11 * s, 32 * s, 12 * s, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      } else if (object.type === "ice") {
        ctx.fillStyle = "rgba(107,224,255,.58)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 35 * s, 9 * s, -.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(250,255,255,.86)";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.beginPath();
        ctx.moveTo(p.x - 17 * s, p.y);
        ctx.lineTo(p.x + 10 * s, p.y - 5 * s);
        ctx.lineTo(p.x + 22 * s, p.y + 2 * s);
        ctx.stroke();
      } else if (object.type === "fountain") {
        ctx.fillStyle = "rgba(57,112,142,.6)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 48 * s, 11 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(125,232,244,.75)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 7 * s, 38 * s, 8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(190,246,255,.82)";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 7 * s);
        ctx.quadraticCurveTo(p.x + 14 * s, p.y - 39 * s, p.x + Math.sin(state.elapsed * 2) * 9 * s, p.y - 50 * s);
        ctx.stroke();
      }
    });
  }

  function drawResortSkiers() {
    state.resortSkiers.forEach((npc) => {
      const distance = npc.distance - state.distance;
      if (distance < 0 || distance > viewDistance) return;

      const projection = project(distance, npc.lane);
      if (projection.x < -70 || projection.x > width + 70) return;
      const perspective = .22 + projection.t * .48;
      const turn = Math.sin(state.elapsed * (npc.style === "carve" ? 1.15 : .68) + npc.phase);
      const sway = turn * npc.carve;
      const x = projection.x + sway * projection.roadWidth * .42;
      const jumping = npc.style === "jump";
      const jumpPhase = ((state.elapsed + npc.phase) % npc.jumpPeriod) / npc.jumpPeriod;
      const jumpArc = jumping ? Math.max(0, Math.sin(jumpPhase * Math.PI * 2 - .7)) ** 2 : 0;
      const lift = jumpArc * 19 * perspective;
      const y = projection.y - lift;
      const lean = npc.style === "carve" ? turn * .28 : sway * 1.4;
      const size = perspective;

      ctx.save();

      ctx.fillStyle = "rgba(31,51,70,.23)";
      ctx.beginPath();
      ctx.ellipse(x, projection.y + 2 * size, 15 * size + lift * .3, 4.5 * size, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = .17;
      ctx.strokeStyle = "#f8fdff";
      ctx.lineWidth = Math.max(.7, 2 * size);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 3 * size, projection.y - 5 * size);
      ctx.quadraticCurveTo(
        x - turn * 6 * size,
        projection.y - 15 * size,
        x - sway * 19 * size,
        projection.y - 31 * size,
      );
      ctx.moveTo(x + 3 * size, projection.y - 5 * size);
      ctx.quadraticCurveTo(
        x + turn * 6 * size,
        projection.y - 15 * size,
        x + sway * 19 * size,
        projection.y - 31 * size,
      );
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (npc.style === "carve" && Math.abs(turn) > .55) {
        const spray = .12 + (Math.abs(turn) - .55) * .32;
        ctx.fillStyle = `rgba(255,255,255,${spray})`;
        for (let puff = 0; puff < 3; puff += 1) {
          const drift = Math.sin(state.elapsed * 2.2 + npc.phase + puff * 2.1);
          ctx.beginPath();
          ctx.ellipse(
            x + (drift * 9 + (puff - 1) * 5) * size,
            projection.y - (5 + puff * 5) * size,
            (2.5 + puff * .7) * size,
            (1.5 + puff * .35) * size,
            drift * .2,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }

      if (jumpArc > .18) {
        ctx.fillStyle = `rgba(255,255,255,${.16 + jumpArc * .18})`;
        ctx.beginPath();
        ctx.ellipse(x - sway * 12 * size, projection.y, (10 + jumpArc * 10) * size, 3 * size, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(x, y);
      ctx.rotate(lean);

      ctx.strokeStyle = "#263b50";
      ctx.lineCap = "round";
      if (npc.equipment === "board") {
        ctx.lineWidth = Math.max(2, 5 * size);
        ctx.beginPath();
        ctx.moveTo(-12 * size, 0);
        ctx.lineTo(12 * size, 1 * size);
        ctx.stroke();
        ctx.strokeStyle = "rgba(235,247,255,.82)";
        ctx.lineWidth = Math.max(.7, 1.4 * size);
        ctx.beginPath();
        ctx.moveTo(-8 * size, -1.5 * size);
        ctx.lineTo(8 * size, -.5 * size);
        ctx.stroke();
      } else {
        ctx.lineWidth = Math.max(1.2, 2.2 * size);
        ctx.beginPath();
        ctx.moveTo(-5 * size - turn * 2 * size, 3 * size);
        ctx.lineTo(-7 * size + turn * 2 * size, 16 * size);
        ctx.moveTo(5 * size + turn * 2 * size, 3 * size);
        ctx.lineTo(7 * size + turn * 2 * size, 16 * size);
        ctx.stroke();
        ctx.strokeStyle = "rgba(238,248,255,.82)";
        ctx.lineWidth = Math.max(.7, 1 * size);
        ctx.beginPath();
        ctx.moveTo(-5 * size - turn * 2 * size, 2 * size);
        ctx.lineTo(-7 * size + turn * 2 * size, 15 * size);
        ctx.moveTo(5 * size + turn * 2 * size, 2 * size);
        ctx.lineTo(7 * size + turn * 2 * size, 15 * size);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(39,54,69,.82)";
      ctx.lineWidth = Math.max(.7, 1 * size);
      ctx.beginPath();
      ctx.moveTo(-9 * size, -14 * size);
      ctx.lineTo(-14 * size - turn * 3 * size, 5 * size);
      ctx.moveTo(9 * size, -14 * size);
      ctx.lineTo(14 * size + turn * 3 * size, 5 * size);
      ctx.stroke();

      ctx.strokeStyle = "#26384d";
      ctx.lineWidth = Math.max(1.5, 3.2 * size);
      ctx.beginPath();
      ctx.moveTo(-4 * size, -5 * size);
      ctx.lineTo(-5 * size - turn * 3 * size, 3 * size);
      ctx.moveTo(4 * size, -5 * size);
      ctx.lineTo(5 * size + turn * 3 * size, 3 * size);
      ctx.stroke();

      ctx.fillStyle = "#26394e";
      ctx.beginPath();
      ctx.ellipse(0, -14 * size, 7.5 * size, 11 * size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = npc.jacket;
      ctx.beginPath();
      ctx.ellipse(0, -16 * size, 7 * size, 9.5 * size, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = npc.jacket;
      ctx.lineWidth = Math.max(1.5, 3.2 * size);
      ctx.beginPath();
      ctx.moveTo(-5 * size, -20 * size);
      ctx.lineTo(-9 * size - turn * 5 * size, -13 * size);
      ctx.moveTo(5 * size, -20 * size);
      ctx.lineTo(9 * size + turn * 5 * size, -13 * size);
      ctx.stroke();

      ctx.fillStyle = "#e9c9ad";
      ctx.beginPath();
      ctx.arc(0, -29 * size, 4.7 * size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = npc.style === "jump" && jumpArc > .2 ? "#e5aa56" : "#34465d";
      ctx.beginPath();
      ctx.arc(0, -30 * size, 5.2 * size, Math.PI, Math.PI * 2);
      ctx.lineTo(5.2 * size, -28 * size);
      ctx.lineTo(-5.2 * size, -28 * size);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });
  }

  function drawAvalanche() {
    if (state.level !== 2 || state.mode === "menu") return;
    const progress = state.distance / levels[2].length;
    const chase = Math.max(0, Math.min(.38, state.avalanche / 85 + progress * .08));
    const y = 40 + chase * 600;
    const gradient = ctx.createLinearGradient(0, 0, 0, y + 100);
    gradient.addColorStop(0, "rgba(220,244,255,.93)");
    gradient.addColorStop(1, "rgba(170,215,238,.03)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, y);
    for (let x = width; x >= 0; x -= 80) ctx.lineTo(x, y + Math.sin(x * .05 + state.elapsed * 4) * 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f6fdff";
    ctx.font = "700 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AVALANCHE", width / 2, Math.max(24, y - 10));
  }

  function drawSkier() {
    const playerX = width / 2 + state.x * 255;
    const playerY = 548 - state.jumpHeight;
    const lean = state.lean;
    ctx.save();
    ctx.translate(playerX, playerY);
    if (state.shake > 0) ctx.translate((Math.random() - .5) * 12 * state.shake, (Math.random() - .5) * 8 * state.shake);
    ctx.rotate(lean + (state.jumpHeight > 0 ? Math.sin(state.rotation) * .1 : 0));
    if (state.invulnerable > 0 && Math.floor(state.elapsed * 12) % 2 === 0) ctx.globalAlpha = .38;

    ctx.fillStyle = "rgba(26,46,62,.3)";
    ctx.beginPath();
    ctx.globalAlpha = Math.max(.12, 1 - state.jumpHeight / 220);
    ctx.ellipse(0, 25 + Math.min(state.jumpHeight * .08, 18), 42 + state.jumpHeight * .06, 9 + state.jumpHeight * .018, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (skier.complete && skier.naturalWidth) {
      const imageHeight = state.jumpHeight > 0 ? 122 : 105;
      const imageWidth = imageHeight * skier.naturalWidth / skier.naturalHeight;
      ctx.save();
      ctx.translate(0, -imageHeight * .43);
      if (state.rotation) ctx.rotate(state.rotation);
      ctx.drawImage(skier, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
      ctx.restore();
    } else {
      ctx.fillStyle = "#e33d45";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 38, -.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f3cdb3";
      ctx.beginPath();
      ctx.arc(0, -38, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-29, 21);
    ctx.lineTo(32, 29);
    ctx.moveTo(-22, 25);
    ctx.lineTo(38, 33);
    ctx.stroke();
    ctx.restore();

  }

  function drawParticles() {
    state.particles.forEach((particle) => {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawSnow() {
    ctx.fillStyle = "rgba(255,255,255,.74)";
    state.snow.forEach((flake) => {
      ctx.globalAlpha = .35 + flake.size / 5;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.save();
    ctx.translate(width / 2, height / 2 + state.cameraY);
    ctx.rotate(state.cameraTilt + (state.shake > 0 ? (Math.random() - .5) * .018 * state.shake : 0));
    ctx.translate(-width / 2, -height / 2);
    if (state.shake > 0) ctx.translate((Math.random() - .5) * 15 * state.shake, (Math.random() - .5) * 11 * state.shake);
    drawBackground();
    drawTrail();
    drawResortSkiers();
    drawObjects();
    drawAvalanche();
    drawSkier();
    drawParticles();
    drawSnow();
    const vignette = ctx.createRadialGradient(width / 2, height / 2, height * .32, width / 2, height / 2, height * .8);
    vignette.addColorStop(.55, "rgba(12,25,43,0)");
    vignette.addColorStop(1, "rgba(11,28,47,.1)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function frame(time) {
    const dt = state.lastTime ? Math.min((time - state.lastTime) / 1000, .04) : 0;
    state.lastTime = time;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function action(name) {
    if (name === "pause") {
      if (state.mode === "playing") {
        state.mode = "paused";
        ui.picker.hidden = true;
        ui.storyUi.hidden = true;
        showOverlay("Take a<br><em>breather.</em>", "Your run is paused. The mountain can wait a moment.", "Resume run", () => {
          state.mode = "playing";
          ui.storyUi.hidden = false;
          hideOverlay();
        });
      } else if (state.mode === "paused") {
        state.mode = "playing";
        ui.storyUi.hidden = false;
        hideOverlay();
      }
    } else if (name === "restart") {
      if (state.mode === "menu") startRun(state.selectedLevel);
      else startRun(state.level);
    } else if (name === "mute") {
      state.muted = !state.muted;
      if (!state.muted && state.soundVolume === 0) {
        state.soundVolume = 70;
        ui.soundVolume.value = "70";
      }
      ui.muteLabel.textContent = state.muted ? "Sound off" : "Sound on";
      document.querySelector('[data-action="mute"]').setAttribute("aria-label", state.muted ? "Unmute sound" : "Mute sound");
      document.querySelector('[data-action="mute"]').setAttribute("aria-pressed", String(state.muted));
      try {
        getAudioOutput();
        if (!state.muted) {
          startWind();
          playSound("select");
        }
      } catch (error) {
        audioEnabled = false;
        console.error("ADA Snow Rush audio could not be updated.", error);
      }
    } else if (name === "fullscreen") {
      const cabinet = viewport.closest(".snow-rush__cabinet");
      if (!document.fullscreenElement) {
        void cabinet?.requestFullscreen?.().catch((error) => console.error("Fullscreen could not be enabled.", error));
      } else {
        void document.exitFullscreen?.().catch((error) => console.error("Fullscreen could not be closed.", error));
      }
    }
  }

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => action(button.dataset.action));
  });
  ui.storyPassportToggle.addEventListener("click", () => {
    const expanded = ui.storyPassportToggle.getAttribute("aria-expanded") !== "true";
    ui.storyPassportToggle.setAttribute("aria-expanded", String(expanded));
    ui.storyPassport.hidden = !expanded;
  });
  ui.soundVolume.addEventListener("input", () => {
    state.soundVolume = Number(ui.soundVolume.value);
    state.muted = state.soundVolume === 0;
    ui.muteLabel.textContent = state.muted ? "Sound off" : "Sound on";
    document.querySelector('[data-action="mute"]').setAttribute("aria-label", state.muted ? "Unmute sound" : "Mute sound");
    document.querySelector('[data-action="mute"]').setAttribute("aria-pressed", String(state.muted));
    try {
      getAudioOutput();
      if (!state.muted) startWind();
    } catch (error) {
      audioEnabled = false;
      console.error("ADA Snow Rush volume could not be changed.", error);
    }
  });
  ui.musicVolume.addEventListener("input", () => {
    state.musicVolume = Number(ui.musicVolume.value);
    if (musicGain && audioContext) {
      musicGain.gain.setTargetAtTime(state.musicVolume / 100, audioContext.currentTime, .08);
    }
  });
  document.querySelectorAll("[data-touch]").forEach((button) => {
    const key = { left: "ArrowLeft", right: "ArrowRight", jump: " ", boost: "Shift" }[button.dataset.touch];
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      state.keys.add(key);
      if (key === " ") jump();
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => state.keys.delete(key)));
  });
  window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
    state.keys.add(key);
    if (event.repeat) return;
    if (key === " " || key === "ArrowUp") jump();
    if (key === "q") startTrick("back");
    if (key === "e") startTrick("front");
    if (key === "Escape" || key === "p") action("pause");
  });
  window.addEventListener("keyup", (event) => state.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  window.addEventListener("blur", () => state.keys.clear());
  window.addEventListener("resize", resize);
  document.addEventListener("fullscreenchange", resize);
  resize();
  updateRecordDisplay();
  renderLevelPicker();
  renderStoryPassport();
  createWorld(0);
  showMenuOverlay();
  requestAnimationFrame(frame);
})();
