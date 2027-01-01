(() => {
  const interactiveSelector =
    'a[href], button:not(:disabled), input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), label[for], summary, audio[controls], video[controls], [contenteditable="true"], [role="button"], [role="link"], [onclick], [tabindex]:not([tabindex="-1"])';
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  let audioContext;
  let masterGain;
  let lastTouchSoundAt = -Infinity;
  let lastTouchTarget = null;
  let lastHoverSoundAt = -Infinity;
  let lastHoverSoundTarget = null;
  const soundPreferenceKey = "portfolio-sounds-muted";
  let isMuted = false;
  const audioClipBufferPromises = new Map();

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

  const isEnabled = (element) =>
    element &&
    !element.matches(":disabled, [aria-disabled='true']") &&
    !element.closest("[inert]");

  const ensureAudioContext = () => {
    if (!audioContext) {
      audioContext = new AudioContextConstructor();
    }
    if (!masterGain) {
      masterGain = audioContext.createGain();
      masterGain.gain.value = isMuted ? 0 : 1;
      masterGain.connect(audioContext.destination);
    }
  };

  const loadAudioClip = (fileName) => {
    if (!audioClipBufferPromises.has(fileName)) {
      const bufferPromise = fetch(fileName)
        .then((response) => {
          if (response.status !== 0 && !response.ok) {
            throw new Error(`Audio request failed with status ${response.status}.`);
          }
          return response.arrayBuffer();
        })
        .then((audioData) => audioContext.decodeAudioData(audioData))
        .catch((error) => {
          audioClipBufferPromises.delete(fileName);
          throw error;
        });
      audioClipBufferPromises.set(fileName, bufferPromise);
    }
    return audioClipBufferPromises.get(fileName);
  };

  const preloadAudioClips = () => {
    if (isMuted || !AudioContextConstructor) return;
    ensureAudioContext();
    const clips = [
      "click _clip.wav",
      "mute_clip.wav",
      "Project_opening_clip.wav",
      "Skill_card_moving_clip.wav",
    ];
    for (const fileName of clips) {
      void loadAudioClip(fileName).catch((error) => {
        console.warn(`Audio clip "${fileName}" could not be preloaded.`, error);
      });
    }
  };

  const playAudioClip = async (fileName, volume = 1) => {
    if (isMuted || !AudioContextConstructor) return;
    try {
      ensureAudioContext();
      if (audioContext.state !== "running") await audioContext.resume();
      if (isMuted || audioContext.state !== "running") return;

      const buffer = await loadAudioClip(fileName);
      if (isMuted || audioContext.state !== "running") return;
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      if (volume === 1) {
        source.connect(masterGain);
      } else {
        const clipGain = audioContext.createGain();
        clipGain.gain.setValueAtTime(volume, audioContext.currentTime);
        source.connect(clipGain);
        clipGain.connect(masterGain);
      }
      source.start();
    } catch (error) {
      console.warn(`Audio clip "${fileName}" could not be played.`, error);
    }
  };

  const playProjectOpening = () => playAudioClip("Project_opening_clip.wav");
  const playSkillMovement = () => playAudioClip("Skill_card_moving_clip.wav");
  const playUnmute = () => playAudioClip("mute_clip.wav", 2.5);
  const playClick = () => {
    if (isMuted) return;
    return playAudioClip("click _clip.wav");
  };

  const updateMasterGain = () => {
    if (masterGain && audioContext) {
      masterGain.gain.setValueAtTime(isMuted ? 0 : 1, audioContext.currentTime);
    }
  };

  const unlockAudio = () => {
    if (isMuted || !AudioContextConstructor) return;
    try {
      ensureAudioContext();

      if (audioContext.state !== "running") {
        void audioContext.resume()
          .then(preloadAudioClips)
          .catch((error) => {
            console.warn("Portfolio interaction sound could not be unlocked.", error);
          });
      } else {
        preloadAudioClips();
      }
    } catch (error) {
      console.warn("Portfolio interaction sound could not be unlocked.", error);
    }
  };

  soundToggle.addEventListener("click", () => {
    isMuted = !isMuted;
    updateSoundToggle();
    updateMasterGain();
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
    updateMasterGain();
  });

  document.addEventListener("pointerdown", unlockAudio, true);
  document.addEventListener("keydown", unlockAudio, true);
  document.addEventListener("wheel", unlockAudio, { capture: true, passive: true });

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
      if (event.pointerType === "touch") return;
      const current = findInteractive(event.target);
      const previous = findInteractive(event.relatedTarget);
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
      if (event.pointerType === "touch") playTouchTick(event);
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
      if (!followsTouch && !followsHover) {
        void playClick();
      }
    },
    true,
  );

  if (!isMuted && AudioContextConstructor) {
    try {
      preloadAudioClips();
    } catch (error) {
      console.warn("Portfolio interaction sounds could not be preloaded.", error);
    }
  }
})();
