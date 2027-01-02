(() => {
  const themeKey = "portfolio-theme";
  const isTheme = (theme) => theme === "light" || theme === "dark";

  const syncCredentialLinks = (theme) => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const url = new URL(link.href, window.location.href);
      const isCredentialPage = /-credentials\.html$/i.test(url.pathname);
      const isPortfolioReturn =
        /\/index\.html$/i.test(url.pathname) && url.searchParams.has("return");
      if (!isCredentialPage && !isPortfolioReturn) {
        return;
      }
      url.searchParams.set("theme", theme);
      link.href = url.href;
    });
  };

  const applyTheme = (theme) => {
    document.body.classList.toggle("light", theme === "light");
    syncCredentialLinks(theme);
  };

  const queryTheme = new URLSearchParams(window.location.search).get("theme");
  const savedTheme = window.localStorage.getItem(themeKey);
  const initialTheme = isTheme(queryTheme) ? queryTheme : savedTheme;
  if (isTheme(initialTheme)) {
    applyTheme(initialTheme);
    if (initialTheme !== savedTheme) {
      window.localStorage.setItem(themeKey, initialTheme);
    }
  } else {
    syncCredentialLinks(document.body.classList.contains("light") ? "light" : "dark");
  }

  document.querySelector("#theme")?.addEventListener("click", () => {
    syncCredentialLinks(document.body.classList.contains("light") ? "light" : "dark");
  });

  window.addEventListener("storage", (event) => {
    if (event.key === themeKey && isTheme(event.newValue)) {
      applyTheme(event.newValue);
    }
  });
})();
