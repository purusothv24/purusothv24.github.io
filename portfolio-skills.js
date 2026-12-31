(() => {
  const carousel = document.getElementById("skill-carousel");
  const stage = carousel && carousel.querySelector(".skill-stage");
  const cards = stage ? Array.from(stage.querySelectorAll(".skill-card")) : [];
  const dots = carousel ? Array.from(carousel.querySelectorAll(".skill-dot")) : [];
  const activeName = carousel && carousel.querySelector("#active-skill-name");
  const activeCount = carousel && carousel.querySelector("#active-skill-count");
  const previous = carousel && carousel.querySelector('[aria-label="Previous skill"]');
  const next = carousel && carousel.querySelector('[aria-label="Next skill"]');

  if (!carousel || !stage || !cards.length || cards.length !== dots.length || !activeName || !activeCount || !previous || !next) {
    throw new Error("Skills carousel markup is incomplete.");
  }

  let activeIndex = 0;

  const render = () => {
    cards.forEach((card, index) => {
      let offset = index - activeIndex;
      if (offset > cards.length / 2) offset -= cards.length;
      if (offset < -cards.length / 2) offset += cards.length;

      const position = Math.abs(offset) > 2 ? "hidden" : String(offset);
      card.dataset.position = position;
      card.setAttribute("aria-hidden", String(position === "hidden"));
      card.setAttribute("aria-pressed", String(index === activeIndex));
      card.tabIndex = position === "hidden" ? -1 : 0;

      dots[index].setAttribute("aria-current", String(index === activeIndex));
    });

    activeName.textContent = cards[activeIndex].dataset.skill;
    activeCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
  };

  const select = (index) => {
    activeIndex = (index + cards.length) % cards.length;
    render();
  };

  cards.forEach((card, index) => {
    card.addEventListener("click", () => select(index));
  });
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => select(index));
  });
  previous.addEventListener("click", () => select(activeIndex - 1));
  next.addEventListener("click", () => select(activeIndex + 1));

  stage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      select(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
      cards[activeIndex].focus();
    }
  });

  render();
})();
