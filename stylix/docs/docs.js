// Dokümantasyon sayfası etkileşimleri — kütüphanenin JS'i (stylix.js) değil.
// Arama filtresi, kod kopyalama ve canlı breakpoint göstergesi.

(function () {
  "use strict";

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  // --- Kod kopyalama ---
  $all(".docs-copy").forEach(function (button) {
    button.addEventListener("click", function () {
      var code = $("pre code", button.closest(".docs-code-wrap"));
      if (!code) return;
      var text = code.textContent;
      var done = function () {
        var original = button.textContent;
        button.textContent = "Kopyalandı!";
        window.setTimeout(function () {
          button.textContent = original;
        }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
        } catch (error) {
          /* kopyalama desteklenmiyor */
        }
        area.remove();
        done();
      }
    });
  });

  // --- Bölüm arama filtresi ---
  var search = $("#docsSearch");
  var emptyNotice = $(".docs-empty");
  if (search) {
    search.addEventListener("input", function () {
      var query = search.value.trim().toLocaleLowerCase("tr");
      var visible = 0;
      $all(".docs-section").forEach(function (section) {
        var haystack = (section.dataset.search || "") + " " + section.textContent;
        var show = !query || haystack.toLocaleLowerCase("tr").includes(query);
        section.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (emptyNotice) emptyNotice.style.display = visible ? "none" : "block";
    });
  }

  // --- Canlı breakpoint göstergesi ---
  var indicator = $("#breakpointIndicator");
  if (indicator) {
    var breakpoints = [
      ["xxl", 1400],
      ["xl", 1200],
      ["lg", 992],
      ["md", 768],
      ["sm", 576]
    ];
    function updateBreakpoint() {
      var name = "xs";
      for (var i = breakpoints.length - 1; i >= 0; i--) {
        if (window.innerWidth >= breakpoints[i][1]) {
          name = breakpoints[i][0];
          break;
        }
      }
      indicator.textContent = name + " · " + window.innerWidth + "px";
    }
    window.addEventListener("resize", updateBreakpoint);
    updateBreakpoint();
  }

  // --- Kaydırdıkça aktif menü öğesi ---
  var navLinks = $all(".docs-nav a");
  function updateActiveNav() {
    var current = null;
    $all(".docs-section").forEach(function (section) {
      if (section.getBoundingClientRect().top <= 120) current = section.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();
})();
