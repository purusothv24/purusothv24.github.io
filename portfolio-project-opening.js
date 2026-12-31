(() => {
  const projects = document.querySelector("#work");
  const header = document.querySelector("header");

  if (!projects || !header) {
    throw new Error("Project opening animation could not find the Projects section or header.");
  }

  if (["journey", "credentials"].includes(window.location.hash.slice(1))) {
    return;
  }

  projects.classList.add("project-opening-pending");
  let hasOpened = false;

  const maybeOpenProjects = () => {
    const bounds = projects.getBoundingClientRect();
    if (
      hasOpened ||
      bounds.top > window.innerHeight * 0.65 ||
      bounds.bottom <= 0
    ) {
      return;
    }

    hasOpened = true;
    window.removeEventListener("scroll", maybeOpenProjects);
    window.removeEventListener("resize", maybeOpenProjects);

    const headerStyle = window.getComputedStyle(header);
    const headerOffset = ["fixed", "sticky"].includes(headerStyle.position)
      ? header.getBoundingClientRect().height
      : 0;
    const targetTop = Math.max(
      0,
      window.scrollY + projects.getBoundingClientRect().top - headerOffset,
    );
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";
    window.scrollTo({ top: targetTop, behavior: "auto" });
    window.requestAnimationFrame(() => {
      root.style.scrollBehavior = previousScrollBehavior;
      projects.classList.remove("project-opening-pending");
      projects.classList.add("project-opening-active");
      document.dispatchEvent(
        new CustomEvent("portfolio:interaction-sound", {
          detail: { kind: "project-opening" },
        }),
      );
    });
  };

  window.addEventListener("scroll", maybeOpenProjects, { passive: true });
  window.addEventListener("resize", maybeOpenProjects, { passive: true });
  maybeOpenProjects();
})();
