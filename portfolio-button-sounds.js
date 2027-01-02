(() => {
  const interactiveSelector =
    'a[href], button:not(:disabled), input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), label[for], summary, audio[controls], video[controls], [contenteditable="true"], [role="button"], [role="link"], [onclick], [tabindex]:not([tabindex="-1"])';
  let lastTouchSoundAt = -Infinity;
  let lastTouchTarget = null;
  let lastPointerDownSoundAt = -Infinity;
  let lastPointerDownTarget = null;
  let lastHoverSoundAt = -Infinity;
  let lastHoverSoundTarget = null;
  const soundPreferenceKey = "portfolio-sounds-muted";
  let isMuted = false;
  let hasUserGesture = window.navigator.userActivation?.hasBeenActive === true;
  const audioClipPools = new Map();
  const decodedAudioClips = new Map();
  const audioLoadPromises = new Map();
  const activeAudioGains = new Map();
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  let audioContext = null;
  const audioClipNames = [
    "click _clip.wav",
    "mute_clip.wav",
    "Project_opening_clip.wav",
    "Skill_card_moving_clip.wav",
  ];

  if (AudioContextConstructor) {
    try {
      audioContext = new AudioContextConstructor();
    } catch (error) {
      console.warn("Web Audio could not be initialized; using HTML audio instead.", error);
    }
  }

  if (hasUserGesture && audioContext && audioContext.state === "suspended") {
    void audioContext.resume().catch((error) => {
      console.warn("Portfolio audio could not be unlocked.", error);
    });
  }

  try {
    isMuted = window.localStorage.getItem(soundPreferenceKey) === "true";
  } catch (error) {
    console.warn("Portfolio sound preference could not be loaded.", error);
  }

  const soundToggle = document.createElement("button");
  soundToggle.type = "button";
  soundToggle.className = "portfolio-sound-toggle";
  soundToggle.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9v6h4l5 4V5L7 9H3z"></path>
      <path class="sound-waves" d="M16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12"></path>
      <path class="sound-muted" d="m16 9 5 6m0-6-5 6"></path>
    </svg>
  `;
  const updateSoundToggle = () => {
    soundToggle.querySelector(".sound-waves").style.display = isMuted ? "none" : "";
    soundToggle.querySelector(".sound-muted").style.display = isMuted ? "" : "none";
    soundToggle.setAttribute("aria-label", isMuted ? "Unmute portfolio sounds" : "Mute portfolio sounds");
    soundToggle.title = `${isMuted ? "Sound muted" : "Sound on"} - drag to move; use Alt+Arrow keys to nudge`;
    soundToggle.setAttribute("aria-pressed", String(isMuted));
  };
  updateSoundToggle();

  const soundToggleStyles = document.createElement("style");
  soundToggleStyles.textContent = `
    .portfolio-sound-toggle {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 31;
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      padding: 0;
      border: 1px solid var(--accent, #55c9ff);
      border-radius: 50%;
      background: var(--panel, #0a1930);
      color: var(--ink, #eef4f8);
    }
    .portfolio-sound-toggle,
    .bot > button {
      box-shadow:
        0 0 0 1px color-mix(in srgb, var(--accent, #55c9ff) 20%, transparent),
        0 0 6px color-mix(in srgb, var(--accent, #55c9ff) 30%, transparent),
        0 0 14px color-mix(in srgb, var(--accent, #55c9ff) 18%, transparent),
        0 6px 20px #0006;
      animation: portfolio-control-float 3.8s ease-in-out infinite;
      transition: box-shadow 180ms ease, filter 180ms ease, scale 180ms ease;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .portfolio-draggable-control.is-dragging {
      animation-play-state: paused;
      cursor: grabbing;
    }
    .portfolio-sound-toggle:hover,
    .bot > button:hover,
    .portfolio-sound-toggle:focus-visible,
    .bot > button:focus-visible {
      box-shadow:
        0 0 0 2px color-mix(in srgb, var(--accent, #55c9ff) 30%, transparent),
        0 0 8px color-mix(in srgb, var(--accent, #55c9ff) 40%, transparent),
        0 0 20px color-mix(in srgb, var(--accent, #55c9ff) 25%, transparent),
        0 6px 20px #0006;
      filter: brightness(1.04);
    }
    .portfolio-sound-toggle--assistant {
      bottom: 82px;
      animation-delay: -1.9s;
    }
    @keyframes portfolio-control-float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }
    .portfolio-sound-toggle svg {
      width: 21px;
      height: 21px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    @media (max-width: 540px) {
      .portfolio-sound-toggle { right: 16px; bottom: 16px; }
      .portfolio-sound-toggle--assistant { bottom: 76px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .portfolio-sound-toggle,
      .bot > button { animation: none; }
    }
  `;
  document.head.append(soundToggleStyles);
  if (document.querySelector(".bot")) {
    soundToggle.classList.add("portfolio-sound-toggle--assistant");
  }
  document.body.append(soundToggle);

  const draggableControlStates = new WeakMap();
  const moveableControls = [soundToggle, document.querySelector(".bot > button")].filter(Boolean);
  const applyControlPosition = (element, left, top) => {
    const rect = element.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
    const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
    const position = {
      left: Math.min(maxLeft, Math.max(8, left)),
      top: Math.min(maxTop, Math.max(8, top)),
    };

    element.style.position = "fixed";
    element.style.left = `${position.left}px`;
    element.style.top = `${position.top}px`;
    element.style.right = "auto";
    element.style.bottom = "auto";
    return position;
  };
  moveableControls.forEach((element, index) => {
    const positionKey = `portfolio-control-position-${index === 0 ? "sound" : "assistant"}`;
    const state = { drag: null, suppressClick: false };
    draggableControlStates.set(element, state);
    element.classList.add("portfolio-draggable-control");
    element.setAttribute(
      "aria-keyshortcuts",
      "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight",
    );
    if (index === 1) {
      element.title = "Drag to move; use Alt+Arrow keys to nudge";
    }

    try {
      const savedPosition = window.localStorage.getItem(positionKey);
      if (savedPosition) {
        const { left, top } = JSON.parse(savedPosition);
        if (Number.isFinite(left) && Number.isFinite(top)) {
          applyControlPosition(element, left, top);
        } else {
          console.warn(`Saved position for ${positionKey} is invalid.`);
        }
      }
    } catch (error) {
      console.warn(`Control position "${positionKey}" could not be restored.`, error);
    }

    const savePosition = () => {
      try {
        window.localStorage.setItem(
          positionKey,
          JSON.stringify({
            left: Number.parseFloat(element.style.left),
            top: Number.parseFloat(element.style.top),
          }),
        );
      } catch (error) {
        console.warn(`Control position "${positionKey}" could not be saved.`, error);
      }
    };

    element.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      const rect = element.getBoundingClientRect();
      state.drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startLeft: rect.left,
        startTop: rect.top,
        moved: false,
      };
      element.setPointerCapture(event.pointerId);
    });

    element.addEventListener("pointermove", (event) => {
      const drag = state.drag;
      if (!drag || event.pointerId !== drag.pointerId) return;

      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(deltaX, deltaY) < 4) return;
      drag.moved = true;
      element.classList.add("is-dragging");
      applyControlPosition(element, drag.startLeft + deltaX, drag.startTop + deltaY);
    });

    const finishDrag = (event) => {
      const drag = state.drag;
      if (!drag || event.pointerId !== drag.pointerId) return;
      state.drag = null;
      element.classList.remove("is-dragging");
      if (!drag.moved) return;

      savePosition();
      if (event.type === "pointerup") {
        state.suppressClick = true;
        window.setTimeout(() => {
          state.suppressClick = false;
        }, 0);
      }
    };
    element.addEventListener("pointerup", finishDrag);
    element.addEventListener("pointercancel", finishDrag);

    element.addEventListener("keydown", (event) => {
      if (!event.altKey) return;
      const offsets = {
        ArrowUp: [0, -10],
        ArrowDown: [0, 10],
        ArrowLeft: [-10, 0],
        ArrowRight: [10, 0],
      };
      const offset = offsets[event.key];
      if (!offset) return;

      const rect = element.getBoundingClientRect();
      applyControlPosition(element, rect.left + offset[0], rect.top + offset[1]);
      savePosition();
      event.preventDefault();
    });
  });

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element
        ? event.target.closest(".portfolio-draggable-control")
        : null;
      const state = target && draggableControlStates.get(target);
      if (!state || !state.suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      state.suppressClick = false;
    },
    true,
  );

  const findInteractive = (target) =>
    target instanceof Element ? target.closest(interactiveSelector) : null;

  const hoverInteractiveSelector = `${interactiveSelector}, .project .tags span`;
  const findHoverInteractive = (target) =>
    target instanceof Element ? target.closest(hoverInteractiveSelector) : null;

  const isEnabled = (element) =>
    element &&
    !element.matches(":disabled, [aria-disabled='true']") &&
    !element.closest("[inert]");

  const createAudioClip = (fileName) => {
    const audio = new Audio(fileName);
    audio.preload = "auto";
    audio.dataset.portfolioVolume = "1";
    audio.addEventListener("error", () => {
      console.warn(`Audio clip "${fileName}" could not be loaded.`, audio.error);
    });
    audio.load();
    return audio;
  };

  const getAudioClipPool = (fileName) => {
    if (!audioClipPools.has(fileName)) {
      const audio = document.querySelector(
        `audio[data-portfolio-sound="${fileName}"]`,
      ) || createAudioClip(fileName);
      audio.dataset.portfolioVolume = "1";
      audioClipPools.set(fileName, [audio]);
    }
    return audioClipPools.get(fileName);
  };

  const loadDecodedAudio = (fileName) => {
    if (!audioContext) return Promise.resolve(null);
    if (decodedAudioClips.has(fileName)) {
      return Promise.resolve(decodedAudioClips.get(fileName));
    }
    if (!audioLoadPromises.has(fileName)) {
      const loadPromise = fetch(new URL(encodeURIComponent(fileName), document.baseURI))
        .then((response) => {
          if (!response.ok && response.status !== 0) {
            throw new Error(`Request failed with status ${response.status}`);
          }
          return response.arrayBuffer();
        })
        .then((data) => audioContext.decodeAudioData(data.slice(0)))
        .then((buffer) => {
          decodedAudioClips.set(fileName, buffer);
          return buffer;
        })
        .catch((error) => {
          console.warn(`Audio clip "${fileName}" could not be loaded or decoded.`, error);
          return null;
        });
      audioLoadPromises.set(fileName, loadPromise);
    }
    return audioLoadPromises.get(fileName);
  };

  const preloadAudioClips = () => {
    for (const fileName of audioClipNames) {
      if (audioContext) {
        void loadDecodedAudio(fileName);
      } else {
        getAudioClipPool(fileName);
      }
    }
  };

  const playHtmlAudioClip = (fileName, volume) => {
    const pool = getAudioClipPool(fileName);
    const audio = pool.find((clip) => clip.paused || clip.ended) || createAudioClip(fileName);
    if (!pool.includes(audio)) pool.push(audio);
    audio.dataset.portfolioVolume = String(volume);
    audio.volume = isMuted ? 0 : volume;
    if (audio.readyState > 0) audio.currentTime = 0;
    const playback = audio.play();
    if (playback) {
      void playback.catch((error) => {
        console.warn(`Audio clip "${fileName}" could not be played.`, error);
      });
    }
  };

  const playAudioClip = (fileName, volume = 1) => {
    if (isMuted) return;
    const clipVolume = Math.min(1, Math.max(0, volume));
    if (!audioContext) {
      playHtmlAudioClip(fileName, clipVolume);
      return;
    }

    void loadDecodedAudio(fileName).then((buffer) => {
      if (!buffer || isMuted) return;
      const startPlayback = () => {
        if (isMuted) return;
        const source = audioContext.createBufferSource();
        const gain = audioContext.createGain();
        source.buffer = buffer;
        gain.gain.value = clipVolume;
        source.connect(gain);
        gain.connect(audioContext.destination);
        activeAudioGains.set(gain, clipVolume);
        source.addEventListener("ended", () => activeAudioGains.delete(gain), { once: true });
        source.start();
      };

      if (audioContext.state === "running") {
        startPlayback();
      } else {
        void audioContext.resume().then(startPlayback).catch((error) => {
          console.warn(`Audio clip "${fileName}" could not be played.`, error);
        });
      }
    });
  };

  const playProjectOpening = () => playAudioClip("Project_opening_clip.wav");
  const playSkillMovement = () => playAudioClip("Skill_card_moving_clip.wav");
  const playUnmute = () => playAudioClip("mute_clip.wav", 2.5);
  const playClick = () => {
    if (isMuted) return;
    return playAudioClip("click _clip.wav");
  };

  const updateAudioVolumes = () => {
    for (const pool of audioClipPools.values()) {
      for (const audio of pool) {
        audio.volume = isMuted ? 0 : Number(audio.dataset.portfolioVolume || 1);
      }
    }
    for (const [gain, volume] of activeAudioGains) {
      gain.gain.value = isMuted ? 0 : volume;
    }
  };

  const unlockAudio = () => {
    hasUserGesture = true;
    if (audioContext && audioContext.state === "suspended") {
      void audioContext.resume().catch((error) => {
        console.warn("Portfolio audio could not be unlocked.", error);
      });
    }
    preloadAudioClips();
  };

  soundToggle.addEventListener("click", () => {
    isMuted = !isMuted;
    updateSoundToggle();
    updateAudioVolumes();
    try {
      window.localStorage.setItem(soundPreferenceKey, String(isMuted));
    } catch (error) {
      console.warn("Portfolio sound preference could not be saved.", error);
    }
    if (!isMuted) {
      void playUnmute();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== soundPreferenceKey) return;
    isMuted = event.newValue === "true";
    updateSoundToggle();
    updateAudioVolumes();
  });

  document.addEventListener("pointerdown", unlockAudio, true);
  document.addEventListener("keydown", unlockAudio, true);

  document.addEventListener("portfolio:interaction-sound", (event) => {
    const { kind } = event.detail || {};
    if (kind === "project-opening") {
      playProjectOpening();
    } else if (kind === "skill-move") {
      playSkillMovement();
    } else if (kind === "click") {
      playClick();
    }
  });

  document.addEventListener(
    "pointerover",
    (event) => {
      if (!hasUserGesture && window.navigator.userActivation?.hasBeenActive === true) {
        unlockAudio();
      }
      if (!hasUserGesture || event.pointerType === "touch") return;
      const current = findHoverInteractive(event.target);
      const previous = findHoverInteractive(event.relatedTarget);
      if (current !== previous && isEnabled(current)) {
        lastHoverSoundAt = performance.now();
        lastHoverSoundTarget = current;
        void playClick();
      }
    },
    true,
  );

  const playTouchTick = (event) => {
    const target = findInteractive(event.target);
    if (!isEnabled(target)) return;
    const now = performance.now();
    if (target === lastTouchTarget && now - lastTouchSoundAt < 100) return;
    lastTouchSoundAt = now;
    lastTouchTarget = target;
    void playClick();
  };

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      if (event.pointerType === "touch") {
        playTouchTick(event);
        return;
      }

      const target = findInteractive(event.target);
      if (!isEnabled(target)) return;
      const followsHover =
        target === lastHoverSoundTarget &&
        performance.now() - lastHoverSoundAt < 300;
      if (followsHover) return;

      lastPointerDownSoundAt = performance.now();
      lastPointerDownTarget = target;
      void playClick();
    },
    true,
  );
  document.addEventListener(
    "touchstart",
    (event) => {
      unlockAudio();
      playTouchTick(event);
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      const target = findInteractive(event.target);
      if (!isEnabled(target)) return;
      const followsTouch =
        event.detail > 0 &&
        target === lastTouchTarget &&
        performance.now() - lastTouchSoundAt < 1000;
      const followsHover =
        target === lastHoverSoundTarget &&
        performance.now() - lastHoverSoundAt < 300;
      const followsPointerDown =
        event.detail > 0 &&
        target === lastPointerDownTarget &&
        performance.now() - lastPointerDownSoundAt < 1000;
      if (!followsTouch && !followsHover && !followsPointerDown) {
        void playClick();
      }
    },
    true,
  );

  preloadAudioClips();
})();
