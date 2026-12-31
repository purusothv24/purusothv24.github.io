(() => {
  const section = document.querySelector("#work");
  if (!section) {
    throw new Error("Project technology filters could not find the Projects section.");
  }

  const projects = Array.from(section.querySelectorAll(".project"));
  const tagLabels = Array.from(section.querySelectorAll(".tags span"));
  if (!projects.length || !tagLabels.length) {
    throw new Error("Project technology filters could not find project cards or tags.");
  }

  const tagButtons = tagLabels.map((label) => {
    const button = document.createElement("button");
    const technology = label.textContent.trim();
    button.className = "tech-filter";
    button.type = "button";
    button.textContent = technology;
    button.dataset.technology = technology.toLocaleLowerCase();
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `Show projects using ${technology}`);
    label.replaceWith(button);
    return button;
  });

  const status = document.createElement("div");
  status.className = "project-filter-status";
  status.hidden = true;
  const statusMessage = document.createElement("p");
  statusMessage.setAttribute("role", "status");
  statusMessage.setAttribute("aria-live", "polite");
  const clearButton = document.createElement("button");
  clearButton.className = "project-filter-clear";
  clearButton.type = "button";
  clearButton.textContent = "Show all projects";
  status.append(statusMessage, clearButton);
  projects[0].parentElement.before(status);

  let activeTechnology = null;

  const clearFilter = () => {
    activeTechnology = null;
    section.classList.remove("technology-filter-active");
    projects.forEach((project) => {
      project.classList.remove("technology-filter-match", "technology-filter-dim");
    });
    tagButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    status.hidden = true;
  };

  const applyFilter = (technology, label) => {
    activeTechnology = technology;
    const matchingProjects = projects.filter((project) =>
      Array.from(project.querySelectorAll(".tech-filter")).some(
        (button) => button.dataset.technology === technology,
      ),
    );

    section.classList.add("technology-filter-active");
    projects.forEach((project) => {
      const matches = matchingProjects.includes(project);
      project.classList.toggle("technology-filter-match", matches);
      project.classList.toggle("technology-filter-dim", !matches);
    });
    tagButtons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.technology === technology)),
    );
    statusMessage.textContent = `Showing ${matchingProjects.length} ${
      matchingProjects.length === 1 ? "project" : "projects"
    } tagged “${label}”.`;
    status.hidden = false;
  };

  tagButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const technology = button.dataset.technology;
      if (activeTechnology === technology) {
        clearFilter();
      } else {
        applyFilter(technology, button.textContent.trim());
      }
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && activeTechnology) {
        clearFilter();
        button.focus();
      }
    });
  });

  clearButton.addEventListener("click", clearFilter);
})();
