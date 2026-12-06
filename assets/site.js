/* HANCUM hub — minimal interactions, no dependencies */
(function () {
  "use strict";

  var root = document.documentElement;
  var doc = document;

  /* 1. Theme toggle ------------------------------------------------------- */
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function theme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(next, persist) {
    root.setAttribute("data-theme", next);
    if (persist) {
      try {
        window.localStorage.setItem("hancum-theme", next);
      } catch (e) {
        /* storage may be blocked; the theme still applies for this page */
      }
    }
    updateToggles();
  }

  function updateToggles() {
    var isDark = theme() === "dark";
    var label = isDark ? "라이트 모드로 전환" : "다크 모드로 전환";
    toggles.forEach(function (btn) {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  }

  var toggles = Array.prototype.slice.call(doc.querySelectorAll("[data-theme-toggle]"));

  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(theme() === "dark" ? "light" : "dark", true);
    });
  });

  if (media) {
    var onSystemChange = function (event) {
      var stored = null;
      try {
        stored = window.localStorage.getItem("hancum-theme");
      } catch (e) {
        stored = null;
      }
      if (stored !== "dark" && stored !== "light") {
        root.setAttribute("data-theme", event.matches ? "dark" : "light");
        updateToggles();
      }
    };
    if (media.addEventListener) {
      media.addEventListener("change", onSystemChange);
    } else if (media.addListener) {
      media.addListener(onSystemChange);
    }
  }

  updateToggles();

  /* 2. Header elevation on scroll ----------------------------------------- */
  var header = doc.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* 3. Reveal on first view ------------------------------------------------ */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      reveals.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* 4. Copy email --------------------------------------------------------- */
  var copyButtons = Array.prototype.slice.call(doc.querySelectorAll("[data-copy]"));

  function fallbackCopy(text) {
    var area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    doc.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = doc.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    doc.body.removeChild(area);
    return ok;
  }

  copyButtons.forEach(function (btn) {
    var note = doc.getElementById(btn.getAttribute("data-copy-note") || "");
    var idleLabel = btn.getAttribute("data-label") || btn.textContent.trim();
    var timer = null;

    function feedback(message, restore) {
      if (note) note.textContent = message;
      if (restore) {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          btn.textContent = idleLabel;
          if (note) note.textContent = "";
        }, 2400);
      }
    }

    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!text) return;

      function done(ok) {
        if (ok) {
          btn.textContent = "복사됨 ✓";
          feedback("주소가 복사되었습니다. 메일 앱에 붙여 넣어 주세요.", true);
        } else {
          feedback("자동 복사가 막힌 브라우저입니다. 주소를 직접 선택해 복사해 주세요.", false);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            done(fallbackCopy(text));
          }
        );
      } else {
        done(fallbackCopy(text));
      }
    });
  });

  /* 5. Current year -------------------------------------------------------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
