(() => {
  const intro = document.getElementById("portfolio-intro");
  const skip = intro && intro.querySelector(".intro-skip");
  const themeToggle = document.querySelector("#theme");
  const assistantLogo = document.querySelector("#bottoggle img");

  if (!intro || !skip) {
    throw new Error("Portfolio intro markup is missing.");
  }
  if (!themeToggle || !assistantLogo) {
    throw new Error("Theme-aware portfolio logos are missing required elements.");
  }

  const home = document.querySelector("#home");
  const header = document.querySelector("header");
  const portrait = home && home.querySelector(".subject img");
  const identity = home && home.querySelector(".identity");
  const bio = home && home.querySelector(".bio");
  const introWord = intro.querySelector(".intro-word");
  const introPortrait = intro.querySelector(".intro-portrait");
  const returnSection = new URLSearchParams(window.location.search).get("return");
  const isCredentialReturn = ["credentials", "journey"].includes(returnSection);

  if (!home || !header || !portrait || !identity || !bio || !introWord || !introPortrait) {
    throw new Error("Portfolio intro is missing required profile content.");
  }

  const word = introWord.dataset.word || introWord.textContent.trim();
  const letterStepMs = 150;
  const wordFinishMs = (word.length + 1) * letterStepMs + 420;
  const shineDurationMs = 2400;
  introWord.style.setProperty("--shine-delay", `${wordFinishMs}ms`);
  introWord.style.setProperty("--shine-duration", `${shineDurationMs}ms`);
  introWord.style.setProperty(
    "--word-dim-delay",
    `${wordFinishMs + shineDurationMs + 300}ms`,
  );
  introPortrait.style.setProperty("--portrait-delay", "1050ms");
  const letters = Array.from(word, (character, index) => {
    const letter = document.createElement("span");
    letter.className = "intro-letter";
    letter.style.setProperty("--letter-print-delay", `${index * letterStepMs}ms`);
    letter.style.setProperty("--letter-fill-delay", `${(index + 2) * letterStepMs}ms`);

    const outline = document.createElement("span");
    outline.className = "intro-letter-outline";
    outline.textContent = character;

    const fill = document.createElement("span");
    fill.className = "intro-letter-fill";
    fill.textContent = character;

    letter.append(outline, fill);
    return letter;
  });
  const wordShine = document.createElement("span");
  wordShine.className = "intro-word-shine";
  wordShine.setAttribute("aria-hidden", "true");
  wordShine.textContent = word;
  introWord.replaceChildren(
    ...letters,
    wordShine,
  );

  const brand = header.querySelector('nav > a[href="#home"]');
  if (!brand) {
    throw new Error("Portfolio intro could not find the home brand link.");
  }

  brand.classList.add("site-brand");
  brand.setAttribute("aria-label", "Purusothaman V home");
  brand.innerHTML = `
    <span class="site-brand-mark" aria-hidden="true">
      <img class="site-brand-art" src="futuristic-white-speed-p-emblem.png?v=5" alt="">
    </span>
    <span class="site-brand-name">
      <span class="site-brand-title"></span>
    </span>`;
  brand.querySelector(".site-brand-title").textContent =
    identity.querySelector("h1").textContent;

  const headerLogo = "futuristic-neon-blue-p-emblem.png?v=1";
  const brandLogo = brand.querySelector(".site-brand-art");
  let lastAppliedLightTheme = null;
  const updateThemeLogos = () => {
    const isLightTheme = document.body.classList.contains("light");
    if (isLightTheme === lastAppliedLightTheme) return;
    lastAppliedLightTheme = isLightTheme;
    const logo = isLightTheme
      ? "futuristic-neon-blue-p-emblem.png?v=1"
      : "futuristic-white-speed-p-emblem.png?v=5";
    if (brandLogo.getAttribute("src") !== headerLogo) {
      brandLogo.src = headerLogo;
    }
    if (assistantLogo.getAttribute("src") !== logo) {
      assistantLogo.src = logo;
    }
  };
  updateThemeLogos();
  const themeObserver = new MutationObserver(updateThemeLogos);
  themeObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  themeToggle.addEventListener("click", updateThemeLogos);

  introPortrait.src = portrait.currentSrc || portrait.src;
  intro.querySelector(".intro-name").textContent =
    identity.querySelector("h1").textContent;
  intro.querySelector(".intro-role").textContent =
    identity.querySelector("strong").textContent;
  skip.textContent = "SKIP INTRO ↗";

  const updateHeroState = () => {
    document.body.classList.toggle(
      "hero-visible",
      home.getBoundingClientRect().bottom > header.getBoundingClientRect().height,
    );
  };
  updateHeroState();
  window.addEventListener("scroll", updateHeroState, { passive: true });
  window.addEventListener("resize", updateHeroState, { passive: true });

  if (isCredentialReturn) {
    intro.hidden = true;
    const params = new URLSearchParams(window.location.search);
    params.delete("return");
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const destination = document.getElementById(returnSection);
        if (destination) {
          const root = document.documentElement;
          const previousScrollBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          destination.scrollIntoView({ block: "start" });
          window.requestAnimationFrame(() => {
            root.style.scrollBehavior = previousScrollBehavior;
          });
        }
        document.body.classList.add("intro-ready");
      });
    });
    return;
  }

  document.body.classList.add("intro-ready");
  document.body.classList.add("intro-active");
  skip.focus({ preventScroll: true });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const exitDuration = prefersReducedMotion ? 0 : 800;
  let isClosing = false;
  const closeIntro = () => {
    if (isClosing) return;
    isClosing = true;
    intro.classList.add("is-leaving");
    window.setTimeout(() => {
      intro.hidden = true;
      document.body.classList.remove("intro-active");
    }, exitDuration);
  };

  intro.addEventListener("pointerdown", closeIntro, { once: true });

  const navigateFromIntro = (event) => {
    event.preventDefault();
    const destination = document.querySelector(event.currentTarget.getAttribute("href"));
    closeIntro();
    window.setTimeout(() => {
      destination?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }, exitDuration);
  };
  skip.addEventListener("click", navigateFromIntro);
  header.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!document.body.classList.contains("intro-active")) return;

      event.preventDefault();
      const destination = document.querySelector(link.getAttribute("href"));
      closeIntro();
      window.setTimeout(() => {
        if (destination) {
          destination.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        }
      }, exitDuration);
    });
  });
  intro.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeIntro();
    } else if (event.key === "Tab") {
      event.preventDefault();
      skip.focus();
    }
  });

  const duration = prefersReducedMotion ? 1400 : 5000;
  window.setTimeout(closeIntro, duration);
})();
