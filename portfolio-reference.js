(() => {
  const required = (selector, scope = document) => {
    const element = scope.querySelector(selector);
    if (!element) {
      throw new Error(`Portfolio redesign could not find ${selector}.`);
    }
    return element;
  };

  const headerNav = required("header nav");
  const navLinks = required("header nav > div", headerNav);
  const themeButton = required("#theme", headerNav);
  navLinks.replaceChildren();

  [
    ["Home", "#home"],
    ["About", "#about"],
    ["Skills", "#skills"],
    ["Projects", "#projects"],
    ["Contact", "#contact"],
  ].forEach(([label, href]) => {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    navLinks.append(link);
  });

  const talkLink = document.createElement("a");
  talkLink.className = "header-cta";
  talkLink.href = "#contact";
  talkLink.textContent = "Let's Talk ↗";
  themeButton.before(talkLink);
  themeButton.hidden = true;

  const home = required("#home");
  const heroLinks = Array.from(home.querySelectorAll(".btn"));
  const contactLink = heroLinks.find((link) => link.getAttribute("href") === "Resume.pdf");
  if (!contactLink) {
    throw new Error("Portfolio redesign could not find the hero contact link.");
  }
  contactLink.href = "#contact";
  contactLink.textContent = "Contact Me";
  contactLink.removeAttribute("target");
  contactLink.removeAttribute("rel");
  contactLink.classList.remove("primary");

  const socials = document.createElement("div");
  socials.className = "hero-socials";
  socials.setAttribute("aria-label", "Social links");
  [
    ["GitHub", "GH", "https://github.com/purusothv24"],
    ["LinkedIn", "in", "https://www.linkedin.com/in/purusothv24"],
    ["Email", "@", "mailto:purusothv24@gmail.com"],
    ["Resume", "CV", "Resume.pdf"],
  ].forEach(([label, symbol, href]) => {
    const link = document.createElement("a");
    link.className = "hero-social";
    link.href = href;
    link.setAttribute("aria-label", label);
    if (href.startsWith("https:")) {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = symbol;
    link.append(icon);
    socials.append(link);
  });
  required(".hero > div:first-child", home).append(socials);
  const scrollLink = document.createElement("a");
  scrollLink.className = "hero-scroll";
  scrollLink.href = "#about";
  scrollLink.textContent = "SCROLL TO EXPLORE ↓";
  home.append(scrollLink);
  const heroCounter = document.createElement("div");
  heroCounter.className = "hero-counter";
  heroCounter.setAttribute("aria-label", "Section 1 of 4");
  heroCounter.innerHTML = "<span>01</span><i aria-hidden='true'></i><span>04</span>";
  home.append(heroCounter);

  const about = required("#about");
  about.innerHTML = `
    <span class="eyebrow">01 — WHO AM I?</span>
    <h2>About <span>Me</span></h2>
    <div class="about-layout">
      <div class="about-copy">
        <p>I'm an Artificial Intelligence and Data Science student focused on building practical AI-powered software and intelligent systems that solve real problems.</p>
        <p>Through <strong class="tech-highlight">VOXORA</strong>, an award-winning Android accessibility app, and <strong class="tech-highlight">JARVIS</strong>, a permission-aware Windows AI assistant, I turn ideas into useful tools. I'm strengthening my skills in machine learning, data analysis, and software development.</p>
        <p>I learn best by building: exploring real problems, experimenting with technology, and shaping the results into accessible experiences people can use.</p>
      </div>
    </div>`;
  const aboutContent = document.createElement("div");
  aboutContent.className = "ab";
  Array.from(about.children).slice(2).forEach((child) => aboutContent.append(child));
  about.append(aboutContent);

  const skills = required("#skills");
  const skillsIntro = required(".skills-intro", skills);
  skillsIntro.textContent = "Technologies & Tools I Work With";
  const skillCarousel = required("#skill-carousel", skills);
  const skillsContent = document.createElement("div");
  skillsContent.className = "skills-carousel";
  skillsIntro.before(skillsContent);
  skillsContent.append(skillsIntro, skillCarousel);

  const projects = required("#work");
  const projectCards = Array.from(projects.querySelectorAll(".projects-grid > .project"));
  if (projectCards.length < 2) {
    throw new Error("Portfolio redesign expected the VOXORA and JARVIS project cards.");
  }

  const [featuredProject, ...otherProjects] = projectCards;
  const originalProjectGrid = required(".projects-grid", projects);
  featuredProject.classList.add("featured-project");
  Array.from(featuredProject.querySelectorAll("p")).forEach((paragraph) => {
    if (paragraph.textContent.trim() === "Award-winning project") {
      paragraph.remove();
    }
  });
  const featuredParagraphs = Array.from(featuredProject.children).filter(
    (child) => child.tagName === "P",
  );
  if (featuredParagraphs.length > 1) {
    featuredParagraphs[1].textContent =
      `${featuredParagraphs[0].textContent} — ${featuredParagraphs[1].textContent}`;
    featuredParagraphs[0].remove();
  }
  const featuredSummary = Array.from(featuredProject.children).find(
    (child) => child.tagName === "P",
  );
  const featuredDescription = featuredSummary?.textContent ?? "";
  if (featuredSummary) {
    featuredSummary.textContent =
      "Intelligence for Inclusion — AI accessibility for Android.";
  }
  const otherProjectDescriptions = new Map();
  const featuredTags = featuredProject.querySelector(".tags");
  if (featuredTags) {
    const featuredTagLabels = new Set(["Android", "OCR", "Text-to-Speech", "Machine Translation"]);
    Array.from(featuredTags.children).forEach((tag) => {
      if (!featuredTagLabels.has(tag.textContent.trim())) tag.remove();
    });
  }
  const projectBadge = document.createElement("span");
  projectBadge.className = "project-type";
  projectBadge.textContent = "★ Award-winning project";
  featuredProject.prepend(projectBadge);

  const makeFeatureDisclosure = (project) => {
    const oldDetails = project.querySelector(".project-details");
    if (!oldDetails) return;

    const disclosure = document.createElement("details");
    disclosure.className = "project-details";
    const summary = document.createElement("summary");
    summary.textContent = "Key features";
    disclosure.append(summary);
    Array.from(oldDetails.children).forEach((child) => {
      if (child.tagName !== "H4") disclosure.append(child);
    });
    const descriptionText =
      project === featuredProject
        ? featuredDescription
        : otherProjectDescriptions.get(project);
    if (descriptionText) {
      const descriptionParagraph = document.createElement("p");
      descriptionParagraph.textContent = descriptionText;
      disclosure.append(descriptionParagraph);
    }
    oldDetails.replaceWith(disclosure);
  };
  const showcase = document.createElement("div");
  showcase.className = "project-showcase";
  showcase.append(featuredProject);

  const otherProjectsSection = document.createElement("div");
  otherProjectsSection.className = "other-projects";
  const otherGrid = document.createElement("div");
  otherGrid.className = "projects-grid other-projects-grid";
  otherProjects.forEach((project, index) => {
    project.classList.add("minor-project");
    const visual = project.querySelector(".visual");
    if (visual) visual.remove();
    const category = Array.from(project.querySelectorAll("p")).find((paragraph) =>
      paragraph.textContent.trim() === "Personal AI assistant",
    );
    if (category) category.remove();
    const tagline = Array.from(project.querySelectorAll("p")).find((paragraph) =>
      paragraph.textContent.trim() === "Personal AI Assistant for Windows",
    );
    if (tagline) tagline.remove();
    const description = Array.from(project.children).find(
      (child) => child.tagName === "P",
    );
    if (description) {
      otherProjectDescriptions.set(project, description.textContent);
      description.textContent = "Permission-aware AI assistant for Windows.";
    }
    const number = document.createElement("span");
    number.className = "project-index";
    number.textContent = String(index + 1).padStart(2, "0");
    required("h3", project).before(number);
    otherGrid.append(project);
  });
  projectCards.forEach(makeFeatureDisclosure);
  otherProjectsSection.append(otherGrid);

  const subtitle = required(".section-subtitle", projects);
  subtitle.after(showcase, otherProjectsSection);
  originalProjectGrid.remove();
  required("h2", projects).innerHTML = "My <span>Projects</span>";
  projects.classList.add("section", "projects", "light-section");
  const projectsWrap = document.createElement("div");
  projectsWrap.id = "projects";
  projectsWrap.className = "projects-wrap";
  const projectsRing = document.createElement("div");
  projectsRing.className = "projects-ring";
  projectsRing.setAttribute("aria-hidden", "true");
  projects.replaceWith(projectsWrap);
  projectsWrap.append(projectsRing, projects);

  const updateAssistantVisibility = () => {
    document.body.classList.toggle(
      "after-projects",
      window.scrollY > projectsWrap.offsetTop + projectsWrap.offsetHeight,
    );
  };
  window.addEventListener("scroll", updateAssistantVisibility, { passive: true });
  updateAssistantVisibility();
})();
