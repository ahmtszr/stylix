// Stylix — JS girişi
// Parça 1: tema modülü.
// Parça 2: dropdown, modal, navbar, alert, tabs, accordion, toast, offcanvas.
// Hepsi document üzerindeki tek click/keydown delegation ile çalışır;
// dinamik eklenen HTML için yeniden init gerekmez.

(function () {
  "use strict";

  if (window.Stylix && window.Stylix.__initialized) {
    return;
  }

  var THEME_STORAGE_KEY = "stylix-theme";
  var ACCENT_STORAGE_KEY = "stylix-accent";
  var ACCENT_NAMES = ["ocean", "forest", "sunset", "rose"]; // _variables.scss $accents ile aynı
  var MOBILE_QUERY = "(max-width: 991.98px)"; // lg breakpoint altı

  // ---------- Yardımcılar ----------

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function getFocusable(container) {
    return $all(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(isVisible);
  }

  function isVisible(el) {
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  // ---------- Tema ----------

  function getStoredTheme() {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      // Depolama kapalıysa tema yine de bu sayfada geçerli olur.
    }
  }

  function systemPrefersDark() {
    return !!(
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $all("[data-theme-toggle]").forEach(function (button) {
      var isDark = theme === "dark";
      button.setAttribute("aria-pressed", String(isDark));
      button.textContent = isDark ? "Aydınlık Moda Geç" : "Karanlık Moda Geç";
    });
  }

  function initTheme() {
    // Kaydedilmiş tercih > sistem tercihi > aydınlık
    var initial = getStoredTheme() || (systemPrefersDark() ? "dark" : "light");
    applyTheme(initial);
  }

  // ---------- Vurgu (accent) teması ----------

  function getStoredAccent() {
    try {
      return window.localStorage.getItem(ACCENT_STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeAccent(accent) {
    try {
      if (accent) window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
      else window.localStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch (error) {
      // Depolama kapalıysa vurgu yine de bu sayfada geçerli olur.
    }
  }

  function setAccent(accent) {
    if (accent && ACCENT_NAMES.indexOf(accent) === -1) return;
    if (accent) document.documentElement.setAttribute("data-accent", accent);
    else document.documentElement.removeAttribute("data-accent");
    storeAccent(accent || null);
    $all("[data-accent]").forEach(function (button) {
      var value = button.getAttribute("data-accent");
      var isActive = (value === accent) || (value === "default" && !accent);
      button.setAttribute("aria-pressed", String(isActive));
      button.classList.toggle("active", isActive);
    });
  }

  function getAccent() {
    return document.documentElement.getAttribute("data-accent") || "default";
  }

  function initAccent() {
    var stored = getStoredAccent();
    if (stored && ACCENT_NAMES.indexOf(stored) !== -1) setAccent(stored);
    else setAccent(null);
  }

  // ---------- Dropdown ----------

  function setDropdownState(dropdown, open) {
    dropdown.classList.toggle("show", open);
    var toggle = $(".dropdown-toggle", dropdown);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
    }
  }

  function closeAllDropdowns(except) {
    $all(".dropdown.show").forEach(function (dropdown) {
      if (dropdown !== except) {
        setDropdownState(dropdown, false);
      }
    });
  }

  function toggleDropdown(toggle) {
    var dropdown = toggle.closest(".dropdown");
    if (!dropdown) return;
    var willOpen = !dropdown.classList.contains("show");
    closeAllDropdowns(dropdown);
    setDropdownState(dropdown, willOpen);
  }

  // ---------- Modal ----------

  var openModalEl = null;
  var openModalBackdrop = null;
  var lastFocusedBeforeModal = null;

  function createBackdrop(className) {
    var backdrop = document.createElement("div");
    backdrop.className = className + " show";
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function openModal(modal) {
    if (!modal || modal === openModalEl) return;
    closeModal();
    lastFocusedBeforeModal = document.activeElement;
    openModalEl = modal;
    openModalBackdrop = createBackdrop("modal-backdrop");
    modal.classList.add("show");
    modal.removeAttribute("aria-hidden");
    document.body.classList.add("modal-open");
    var focusable = getFocusable(modal);
    if (focusable.length) {
      focusable[0].focus();
    }
  }

  function closeModal() {
    if (!openModalEl) return;
    openModalEl.classList.remove("show");
    openModalEl.setAttribute("aria-hidden", "true");
    openModalEl = null;
    if (openModalBackdrop) {
      openModalBackdrop.remove();
      openModalBackdrop = null;
    }
    document.body.classList.remove("modal-open");
    if (lastFocusedBeforeModal && document.contains(lastFocusedBeforeModal)) {
      lastFocusedBeforeModal.focus();
    }
    lastFocusedBeforeModal = null;
  }

  // ---------- Offcanvas ----------

  var openOffcanvasEl = null;
  var openOffcanvasBackdrop = null;
  var lastFocusedBeforeOffcanvas = null;

  function openOffcanvas(panel) {
    if (!panel || panel === openOffcanvasEl) return;
    closeOffcanvas();
    lastFocusedBeforeOffcanvas = document.activeElement;
    openOffcanvasEl = panel;
    openOffcanvasBackdrop = createBackdrop("offcanvas-backdrop");
    panel.classList.add("show");
    panel.removeAttribute("aria-hidden");
    document.body.classList.add("modal-open");
    var focusable = getFocusable(panel);
    if (focusable.length) {
      focusable[0].focus();
    }
  }

  function closeOffcanvas() {
    if (!openOffcanvasEl) return;
    openOffcanvasEl.classList.remove("show");
    openOffcanvasEl.setAttribute("aria-hidden", "true");
    openOffcanvasEl = null;
    if (openOffcanvasBackdrop) {
      openOffcanvasBackdrop.remove();
      openOffcanvasBackdrop = null;
    }
    document.body.classList.remove("modal-open");
    if (lastFocusedBeforeOffcanvas && document.contains(lastFocusedBeforeOffcanvas)) {
      lastFocusedBeforeOffcanvas.focus();
    }
    lastFocusedBeforeOffcanvas = null;
  }

  // ---------- Komut paneli ----------

  var openPaletteEl = null;
  var openPaletteBackdrop = null;

  function paletteItems(palette) {
    return $all(".command-palette-item", palette).filter(function (item) {
      return item.style.display !== "none";
    });
  }

  function setPaletteSelection(palette, index) {
    var items = paletteItems(palette);
    if (!items.length) return;
    index = ((index % items.length) + items.length) % items.length;
    items.forEach(function (item) { item.classList.remove("active"); });
    items[index].classList.add("active");
    items[index].scrollIntoView({ block: "nearest" });
  }

  function filterPalette(palette, query) {
    var needle = (query || "").toLocaleLowerCase("tr-TR");
    $all(".command-palette-item", palette).forEach(function (item) {
      var match = !needle || item.textContent.toLocaleLowerCase("tr-TR").indexOf(needle) !== -1;
      item.style.display = match ? "" : "none";
    });
    setPaletteSelection(palette, 0);
  }

  function openCommandPalette(palette) {
    if (!palette || palette === openPaletteEl) return;
    closeCommandPalette();
    openPaletteEl = palette;
    openPaletteBackdrop = createBackdrop("command-palette-backdrop");
    palette.classList.add("show");
    palette.removeAttribute("aria-hidden");
    document.body.classList.add("modal-open");
    var input = $(".command-palette-input", palette);
    if (input) {
      input.value = "";
      filterPalette(palette, "");
      input.focus();
    }
  }

  function closeCommandPalette() {
    if (!openPaletteEl) return;
    openPaletteEl.classList.remove("show");
    openPaletteEl.setAttribute("aria-hidden", "true");
    openPaletteEl = null;
    if (openPaletteBackdrop) {
      openPaletteBackdrop.remove();
      openPaletteBackdrop = null;
    }
    document.body.classList.remove("modal-open");
  }

  // ---------- Navbar ----------

  function navbarTarget(toggler) {
    var id = toggler.getAttribute("aria-controls");
    if (id && document.getElementById(id)) {
      return document.getElementById(id);
    }
    var navbar = toggler.closest(".navbar");
    if (navbar) {
      return $(".navbar-collapse", navbar);
    }
    return toggler.nextElementSibling;
  }

  function setNavbarState(toggler, target, open) {
    if (!target) return;
    target.classList.toggle("show", open);
    toggler.setAttribute("aria-expanded", String(open));
  }

  function closeNavbarOnMobile(toggler, target) {
    if (window.matchMedia && window.matchMedia(MOBILE_QUERY).matches && target) {
      setNavbarState(toggler, target, false);
    }
  }

  // ---------- Alert ----------

  function dismissAlert(alertEl) {
    if (!alertEl) return;
    if (alertEl.classList.contains("alert-fade")) {
      alertEl.style.opacity = "0";
      window.setTimeout(function () {
        alertEl.remove();
      }, 150);
    } else {
      alertEl.remove();
    }
  }

  // ---------- Tabs ----------

  function activateTab(link) {
    var list = link.closest(".nav-tabs");
    var targetSelector = link.getAttribute("data-tab-target") || link.getAttribute("href");
    if (!list || !targetSelector || targetSelector.charAt(0) !== "#") return;
    var pane = document.getElementById(targetSelector.slice(1));
    if (!pane) return;

    $all(".nav-link", list).forEach(function (item) {
      var isActive = item === link;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    var content = pane.closest(".tab-content") || document;
    $all(".tab-pane", content).forEach(function (item) {
      item.classList.toggle("active", item === pane);
    });
  }

  // ---------- Accordion ----------

  function setAccordionState(button, panel, open) {
    if (!panel) return;
    panel.classList.toggle("show", open);
    button.setAttribute("aria-expanded", String(open));
  }

  function toggleAccordion(button) {
    var targetSelector = button.getAttribute("data-accordion-target") || button.getAttribute("aria-controls");
    if (!targetSelector) return;
    var panel = document.getElementById(targetSelector.replace(/^#/, ""));
    if (!panel) return;
    var willOpen = !panel.classList.contains("show");

    // Aynı accordion içindeki diğerlerini kapat (tek açık panel).
    var accordion = button.closest(".accordion");
    if (accordion && willOpen) {
      $all(".accordion-button", accordion).forEach(function (other) {
        if (other !== button) {
          var otherPanel = document.getElementById(
            (other.getAttribute("data-accordion-target") || other.getAttribute("aria-controls") || "").replace(/^#/, "")
          );
          if (otherPanel && otherPanel.classList.contains("show")) {
            setAccordionState(other, otherPanel, false);
          }
        }
      });
    }
    setAccordionState(button, panel, willOpen);
  }

  // ---------- Toast ----------

  var toastTimers = new WeakMap();

  function hideToast(toast) {
    if (toastTimers.has(toast)) {
      window.clearTimeout(toastTimers.get(toast));
      toastTimers.delete(toast);
    }
    toast.classList.remove("show");
  }

  function showToast(toast, delay) {
    if (!toast) return;
    toast.classList.add("show");
    var ms = typeof delay === "number" ? delay : parseInt(toast.getAttribute("data-toast-delay"), 10);
    if (isNaN(ms)) ms = 5000;
    if (ms > 0) {
      toastTimers.set(
        toast,
        window.setTimeout(function () {
          hideToast(toast);
        }, ms)
      );
    }
  }

  // ---------- Delegation ----------

  function onClick(event) {
    var target = event.target;

    var accentButton = target.closest("[data-accent]");
    if (accentButton) {
      var accentValue = accentButton.getAttribute("data-accent");
      setAccent(accentValue === "default" ? null : accentValue);
      return;
    }

    var paletteOpen = target.closest("[data-command-palette-open]");
    if (paletteOpen) {
      event.preventDefault();
      openCommandPalette(document.querySelector(paletteOpen.getAttribute("data-command-palette-open")));
      return;
    }

    if (target.closest("[data-command-palette-close]")) {
      closeCommandPalette();
      return;
    }

    if (target.closest(".command-palette-item")) {
      closeCommandPalette();
      return;
    }

    if (openPaletteBackdrop && target === openPaletteBackdrop) {
      closeCommandPalette();
      return;
    }

    var themeToggle = target.closest("[data-theme-toggle]");
    if (themeToggle) {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      storeTheme(next);
      applyTheme(next);
      return;
    }

    var dropdownToggle = target.closest(".dropdown-toggle");
    if (dropdownToggle) {
      if (dropdownToggle.tagName === "A" && dropdownToggle.getAttribute("href") === "#") {
        event.preventDefault();
      }
      toggleDropdown(dropdownToggle);
      return;
    }

    // Toast tetikleyicisi dropdown item'ı olabilir — önce onu işle.
    var toastTriggerEarly = target.closest("[data-toast-target]");
    if (toastTriggerEarly) {
      event.preventDefault();
      var earlyDropdown = target.closest(".dropdown");
      if (earlyDropdown) setDropdownState(earlyDropdown, false);
      var earlyDelay = toastTriggerEarly.getAttribute("data-toast-delay");
      showToast(
        document.querySelector(toastTriggerEarly.getAttribute("data-toast-target")),
        earlyDelay ? parseInt(earlyDelay, 10) : undefined
      );
      // Aynı buton modal/offcanvas kapatıyorsa o da kapanır.
      if (target.closest("[data-modal-close]")) closeModal();
      if (target.closest("[data-offcanvas-close]")) closeOffcanvas();
      return;
    }

    if (target.closest(".dropdown-item")) {
      var itemDropdown = target.closest(".dropdown");
      if (itemDropdown) setDropdownState(itemDropdown, false);
      return;
    }

    // Dropdown dışına tıklanınca kapat.
    if (!target.closest(".dropdown")) {
      closeAllDropdowns(null);
    }

    var modalOpen = target.closest("[data-modal-open]");
    if (modalOpen) {
      event.preventDefault();
      openModal(document.querySelector(modalOpen.getAttribute("data-modal-open")));
      return;
    }

    if (target.closest("[data-modal-close]")) {
      closeModal();
      return;
    }

    // Modal'ın boş alanına (dialog dışında) tıklayınca kapat.
    if (openModalEl && target === openModalEl) {
      closeModal();
      return;
    }
    if (openModalBackdrop && target === openModalBackdrop) {
      closeModal();
      return;
    }

    var offcanvasOpen = target.closest("[data-offcanvas-open]");
    if (offcanvasOpen) {
      event.preventDefault();
      openOffcanvas(document.querySelector(offcanvasOpen.getAttribute("data-offcanvas-open")));
      return;
    }

    if (target.closest("[data-offcanvas-close]")) {
      closeOffcanvas();
      return;
    }
    if (openOffcanvasBackdrop && target === openOffcanvasBackdrop) {
      closeOffcanvas();
      return;
    }

    var toggler = target.closest(".navbar-toggler");
    if (toggler) {
      var collapse = navbarTarget(toggler);
      if (collapse) {
        setNavbarState(toggler, collapse, !collapse.classList.contains("show"));
      }
      return;
    }

    // Mobil menüde linke tıklayınca menüyü kapat.
    var navLink = target.closest(".navbar-collapse .nav-link");
    if (navLink) {
      var navbar = navLink.closest(".navbar");
      var navbarToggler = navbar && $(".navbar-toggler", navbar);
      var collapseTarget = navbar && $(".navbar-collapse", navbar);
      if (navbarToggler && collapseTarget) {
        closeNavbarOnMobile(navbarToggler, collapseTarget);
      }
    }

    // .btn-close alert, modal, offcanvas ve toast'ta ortak sınıftır;
    // alert dışı kullanımlarda (örn. toast) aşağıdaki dallara düş.
    var closeButton = target.closest(".btn-close");
    if (closeButton && closeButton.closest(".alert")) {
      dismissAlert(closeButton.closest(".alert"));
      return;
    }
    if (target.closest("[data-alert-dismiss]")) {
      dismissAlert(target.closest(".alert"));
      return;
    }

    var tabLink = target.closest(".nav-tabs .nav-link[data-tab-target], .nav-tabs .nav-link[href^='#']");
    if (tabLink) {
      if (tabLink.tagName === "A") event.preventDefault();
      activateTab(tabLink);
      return;
    }

    var accordionButton = target.closest(".accordion-button");
    if (accordionButton) {
      toggleAccordion(accordionButton);
      return;
    }

    if (target.closest("[data-toast-close]")) {
      var toastEl = target.closest(".toast");
      if (toastEl) hideToast(toastEl);
    }
  }

  function onKeydown(event) {
    // Ctrl/Cmd+K: komut panelini aç/kapat.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      var firstPalette = $(".command-palette");
      if (firstPalette) {
        if (openPaletteEl === firstPalette) closeCommandPalette();
        else openCommandPalette(firstPalette);
      }
      return;
    }

    // Komut paneli açıkken: yazarken filtrele, ok tuşları gezin, Enter seç.
    if (openPaletteEl && event.target.classList && event.target.classList.contains("command-palette-input")) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        var items = paletteItems(openPaletteEl);
        var current = items.findIndex(function (item) { return item.classList.contains("active"); });
        setPaletteSelection(openPaletteEl, current + (event.key === "ArrowDown" ? 1 : -1));
        return;
      }
      if (event.key === "Enter") {
        var active = $(".command-palette-item.active", openPaletteEl);
        if (active) {
          event.preventDefault();
          active.click();
        }
        return;
      }
      if (event.key === "Escape") {
        closeCommandPalette();
        return;
      }
      // Yazı değişikliği input'un "input" olayı yerine burada yakalanmaz;
      // filtreleme aşağıda DOMContentLoaded sonrası dinleyiciyle yapılır.
      return;
    }

    // Sekmeler: ArrowLeft/Right/Home/End ile gezin, odaklanan sekmeyi aktif et.
    var tabLink = event.target.closest && event.target.closest(".nav-tabs .nav-link");
    if (tabLink && ["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(event.key) !== -1) {
      var links = $all(".nav-link", tabLink.closest(".nav-tabs")).filter(function (l) {
        return !l.classList.contains("disabled");
      });
      var index = links.indexOf(tabLink);
      var nextIndex =
        event.key === "ArrowRight" ? (index + 1) % links.length :
        event.key === "ArrowLeft" ? (index - 1 + links.length) % links.length :
        event.key === "Home" ? 0 : links.length - 1;
      event.preventDefault();
      links[nextIndex].focus();
      activateTab(links[nextIndex]);
      return;
    }

    // Dropdown: ArrowDown ilk, ArrowUp son öğeye odaklanır.
    var dropdownToggle = event.target.closest && event.target.closest(".dropdown-toggle");
    if (dropdownToggle && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      var dropdownEl = dropdownToggle.closest(".dropdown");
      if (!dropdownEl) return;
      if (!dropdownEl.classList.contains("show")) setDropdownState(dropdownEl, true);
      var items = $all(".dropdown-item", dropdownEl).filter(function (i) {
        return !i.classList.contains("disabled");
      });
      if (!items.length) return;
      event.preventDefault();
      (event.key === "ArrowDown" ? items[0] : items[items.length - 1]).focus();
      return;
    }

    if (event.key === "Escape") {
      if (openPaletteEl) {
        closeCommandPalette();
        return;
      }
      if (openModalEl) {
        closeModal();
        return;
      }
      if (openOffcanvasEl) {
        closeOffcanvas();
        return;
      }
      var openDropdowns = $all(".dropdown.show");
      if (openDropdowns.length) {
        var lastToggle = $(".dropdown-toggle", openDropdowns[openDropdowns.length - 1]);
        closeAllDropdowns(null);
        if (lastToggle) lastToggle.focus();
      }
      return;
    }

    // Açık modal içinde Tab ile odak hapsi.
    if (event.key === "Tab" && openModalEl) {
      var focusable = getFocusable(openModalEl).filter(isVisible);
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function init() {
    initTheme();
    initAccent();
    $all(".command-palette-input").forEach(function (input) {
      input.addEventListener("input", function () {
        var palette = input.closest(".command-palette");
        if (palette) filterPalette(palette, input.value);
      });
    });
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeydown);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.Stylix = {
    __initialized: true,
    setTheme: function (theme) {
      storeTheme(theme);
      applyTheme(theme);
    },
    getTheme: function () {
      return document.documentElement.getAttribute("data-theme");
    },
    setAccent: setAccent,
    getAccent: getAccent,
    openCommandPalette: openCommandPalette,
    closeCommandPalette: closeCommandPalette,
    openModal: openModal,
    closeModal: closeModal,
    openOffcanvas: openOffcanvas,
    closeOffcanvas: closeOffcanvas,
    showToast: showToast,
    hideToast: hideToast
  };
})();
