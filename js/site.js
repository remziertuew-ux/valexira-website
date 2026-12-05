(() => {
  const themeStorageKey = "valexira-theme";
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  const isDarkTheme = savedTheme === "dark";
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (isDark) => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeColor) themeColor.content = isDark ? "#000000" : "#f5f6ef";
  };

  applyTheme(isDarkTheme);

  const navigation = document.querySelector(".nav");
  if (navigation) {
    const themeButton = document.createElement("button");
    const themeIcon = document.createElement("span");
    themeButton.type = "button";
    themeButton.className = "theme-toggle";
    themeButton.setAttribute("aria-pressed", String(isDarkTheme));
    themeIcon.setAttribute("aria-hidden", "true");
    themeButton.append(themeIcon);

    const updateThemeButton = (isDark) => {
      themeIcon.textContent = isDark ? "☀" : "☾";
      themeButton.setAttribute("aria-label", isDark ? "Açık temaya geç" : "Koyu temaya geç");
      themeButton.title = isDark ? "Açık temaya geç" : "Koyu temaya geç";
      themeButton.setAttribute("aria-pressed", String(isDark));
    };

    updateThemeButton(isDarkTheme);
    themeButton.addEventListener("click", () => {
      const nextIsDark = document.documentElement.dataset.theme !== "dark";
      applyTheme(nextIsDark);
      window.localStorage.setItem(themeStorageKey, nextIsDark ? "dark" : "light");
      updateThemeButton(nextIsDark);
    });

    const menuButton = navigation.querySelector(".nav-toggle");
    if (menuButton) menuButton.after(themeButton);
    else navigation.append(themeButton);
  }

  const menuButton = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");

  if (menuButton && menu) {
    const closeMenu = () => {
      menu.dataset.open = "false";
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Menüyü aç");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menu.dataset.open === "true";
      menu.dataset.open = String(!isOpen);
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Menüyü aç" : "Menüyü kapat");
    });

    menu.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.dataset.open === "true") {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  const normalizePath = (pathname) => pathname.replace(/\/index\.html$/i, "").replace(/\/+$/, "") || "/";
  const currentPath = normalizePath(window.location.pathname);
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPath = normalizePath(new URL(link.href, window.location.href).pathname);
    if (linkPath === currentPath) link.setAttribute("aria-current", "page");
  });

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const backToTop = document.querySelector(".float-top");
  if (backToTop) {
    let updateScheduled = false;
    let isVisible = false;
    const updateBackToTop = () => {
      if (updateScheduled) return;
      updateScheduled = true;
      window.requestAnimationFrame(() => {
        updateScheduled = false;
        const shouldBeVisible = window.scrollY > 420;
        if (shouldBeVisible === isVisible) return;
        backToTop.classList.toggle("is-visible", shouldBeVisible);
        isVisible = shouldBeVisible;
      });
    };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
  }

  const widthInput = document.querySelector("#width");
  const heightInput = document.querySelector("#height");
  const quantityInput = document.querySelector("#quantity");
  const result = document.querySelector("#area-result");

  if (widthInput && heightInput && quantityInput && result) {
    const updateArea = () => {
      const width = Number(widthInput.value);
      const height = Number(heightInput.value);
      const quantity = Number(quantityInput.value);
      if (width <= 0 || height <= 0 || quantity <= 0) {
        result.textContent = "Lütfen sıfırdan büyük ölçüler girin.";
        return;
      }
      result.textContent = `Toplam alan: ${((width * height * quantity) / 10000).toLocaleString("tr-TR", {
        maximumFractionDigits: 2,
      })} m²`;
    };
    [widthInput, heightInput, quantityInput].forEach((input) => input.addEventListener("input", updateArea));
    updateArea();
  }

  const printWidthInput = document.querySelector("#print-calc-width");
  const printHeightInput = document.querySelector("#print-calc-height");
  const printMaterialInput = document.querySelector("#print-calc-material");
  const printDpi = document.querySelector("#print-calc-dpi");
  const printPixels = document.querySelector("#print-calc-pixels");
  const printArea = document.querySelector("#print-calc-area");
  const printType = document.querySelector("#print-calc-type");
  const printError = document.querySelector("#print-calc-error");

  if (printWidthInput && printHeightInput && printMaterialInput && printDpi && printPixels && printArea && printType && printError) {
    const printMaterials = {
      folyo: { dpi: 100, type: "Eko-Solvent Dijital Baskı" },
      branda: { dpi: 72, type: "Solvent Büyük Format Baskı" },
      oneway: { dpi: 100, type: "Eko-Solvent Dijital Baskı" },
    };
    const printNumberFormat = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
    const updatePrintCalculation = () => {
      const width = Number(printWidthInput.value);
      const height = Number(printHeightInput.value);
      const material = printMaterials[printMaterialInput.value];

      if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1 || width > 5000 || height > 5000) {
        printDpi.textContent = "—";
        printPixels.textContent = "—";
        printArea.textContent = "—";
        printType.textContent = "—";
        printError.textContent = "Ölçüleri 1 ile 5.000 cm arasında girin.";
        return;
      }

      if (!material) {
        printDpi.textContent = "—";
        printPixels.textContent = "—";
        printArea.textContent = "—";
        printType.textContent = "—";
        printError.textContent = "Lütfen bir malzeme türü seçin.";
        return;
      }

      printDpi.textContent = `${material.dpi} DPI`;
      printPixels.textContent = `${printNumberFormat.format(Math.round((width / 2.54) * material.dpi))} x ${printNumberFormat.format(Math.round((height / 2.54) * material.dpi))} px`;
      printArea.textContent = `${printNumberFormat.format((width * height) / 10000)} m²`;
      printType.textContent = material.type;
      printError.textContent = "";
    };

    [printWidthInput, printHeightInput].forEach((input) => input.addEventListener("input", updatePrintCalculation));
    printMaterialInput.addEventListener("change", updatePrintCalculation);
    updatePrintCalculation();
  }

  const serviceCarousel = document.querySelector("[data-service-carousel]");
  if (serviceCarousel) {
    const serviceRing = serviceCarousel.querySelector("[data-service-ring]");
    const serviceSlides = Array.from(serviceCarousel.querySelectorAll("[data-service-card]"));
    const serviceIndicators = Array.from(serviceCarousel.querySelectorAll("[data-service-indicator]"));
    const serviceTitle = serviceCarousel.querySelector("[data-service-title]");
    const serviceDescription = serviceCarousel.querySelector("[data-service-description]");
    const serviceLink = serviceCarousel.querySelector("[data-service-link]");
    const serviceCount = serviceCarousel.querySelector("[data-service-count]");
    let activeService = 0;

    if (serviceRing && serviceSlides.length && serviceTitle && serviceDescription && serviceLink && serviceCount) {
      serviceSlides.forEach((slide, index) => {
        slide.style.setProperty("--card-angle", `${(index * 360) / serviceSlides.length}deg`);
      });

      const showService = (index) => {
        activeService = (index + serviceSlides.length) % serviceSlides.length;
        serviceRing.style.setProperty("--active-angle", `${(-activeService * 360) / serviceSlides.length}deg`);

        serviceSlides.forEach((slide, slideIndex) => {
          const offset = (slideIndex - activeService + serviceSlides.length) % serviceSlides.length;
          const isActive = offset === 0;
          const isFar = offset === 2 || offset === serviceSlides.length - 2;
          const isHidden = offset === Math.floor(serviceSlides.length / 2);
          slide.classList.toggle("is-active", isActive);
          slide.classList.toggle("is-far", isFar);
          slide.classList.toggle("is-hidden", isHidden);
          slide.setAttribute("aria-hidden", String(isHidden));
          slide.tabIndex = isHidden ? -1 : 0;
        });

        serviceIndicators.forEach((indicator, indicatorIndex) => {
          const isActive = indicatorIndex === activeService;
          indicator.classList.toggle("is-active", isActive);
          indicator.setAttribute("aria-pressed", String(isActive));
        });

        const selectedSlide = serviceSlides[activeService];
        serviceTitle.textContent = selectedSlide.dataset.title;
        serviceDescription.textContent = selectedSlide.dataset.description;
        serviceLink.href = selectedSlide.getAttribute("href");
        serviceCount.textContent = String(activeService + 1).padStart(2, "0");
      };

      serviceIndicators.forEach((indicator, index) => indicator.addEventListener("click", () => showService(index)));

      const previousButton = serviceCarousel.querySelector("[data-service-prev]");
      const nextButton = serviceCarousel.querySelector("[data-service-next]");
      if (previousButton) previousButton.addEventListener("click", () => showService(activeService - 1));
      if (nextButton) nextButton.addEventListener("click", () => showService(activeService + 1));

      serviceCarousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showService(activeService - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          showService(activeService + 1);
        }
      });

      showService(0);
    }
  }

})();
