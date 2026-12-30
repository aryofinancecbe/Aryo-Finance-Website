/**
 * Aryo Finance – Core UI Interactions
 * ====================================
 * Handles sticky header elevation, accessible mobile navigation drawer,
 * active link highlighting & scrollspy, document checklist tabs,
 * FAQ accordions, LAP landing page ?h=1/2/3 headline variants,
 * and mobile sticky contact bar visibility.
 */

(function initMainUi() {
  "use strict";

  function initStickyHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initMobileDrawer() {
    var toggleBtn = document.querySelector("[data-menu-toggle]");
    var drawer = document.getElementById("mobile-drawer");
    var backdrop = document.getElementById("mobile-drawer-backdrop");
    var closeBtn = document.querySelector("[data-menu-close]");
    if (!toggleBtn || !drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      toggleBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer(restoreFocus) {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggleBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (restoreFocus) toggleBtn.focus();
    }

    toggleBtn.addEventListener("click", openDrawer);
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeDrawer(true);
      });
    }
    backdrop.addEventListener("click", function () {
      closeDrawer(true);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeDrawer(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer(true);
      }
    });
  }

  function initScrollSpy() {
    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll('.primary-nav .nav-link[href^="#"], .mobile-nav-list .mobile-nav-link[href^="#"]')
    );
    if (!navLinks.length) return;

    var sections = [];
    navLinks.forEach(function (link) {
      var hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      var target = document.querySelector(hash);
      if (target && sections.indexOf(target) === -1) {
        sections.push(target);
      }
    });

    if (!sections.length) return;

    function setActiveHash(id) {
      navLinks.forEach(function (link) {
        var match = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", match);
        if (match) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveHash(entry.target.id);
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
      );
      sections.forEach(function (sec) {
        observer.observe(sec);
      });
    }
  }

  function initDocumentTabs() {
    document.querySelectorAll("[data-doc-tabs]").forEach(function (tabsRoot) {
      var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tab"]'));
      var panels = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tabpanel"]'));
      if (!tabs.length) return;

      function activateTab(tab, shouldFocus) {
        var targetId = tab.getAttribute("aria-controls");
        tabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute("aria-selected", active ? "true" : "false");
          t.setAttribute("tabindex", active ? "0" : "-1");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.id !== targetId;
        });
        if (shouldFocus) tab.focus();
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () {
          activateTab(tab, false);
        });
        tab.addEventListener("keydown", function (e) {
          var nextIdx = null;
          if (e.key === "ArrowRight") nextIdx = (index + 1) % tabs.length;
          if (e.key === "ArrowLeft") nextIdx = (index - 1 + tabs.length) % tabs.length;
          if (e.key === "Home") nextIdx = 0;
          if (e.key === "End") nextIdx = tabs.length - 1;
          if (nextIdx !== null) {
            e.preventDefault();
            activateTab(tabs[nextIdx], true);
          }
        });
      });
    });
  }

  function initFaqAccordions() {
    document.querySelectorAll("[data-faq-accordion]").forEach(function (accordion) {
      var triggers = Array.prototype.slice.call(accordion.querySelectorAll(".faq-trigger"));

      triggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          var item = trigger.closest(".faq-item");
          var panelId = trigger.getAttribute("aria-controls");
          var panel = panelId ? document.getElementById(panelId) : null;
          var isExpanded = trigger.getAttribute("aria-expanded") === "true";

          // Collapse other open FAQ items for cleaner reading
          triggers.forEach(function (otherTrigger) {
            if (otherTrigger === trigger) return;
            var otherItem = otherTrigger.closest(".faq-item");
            var otherPanelId = otherTrigger.getAttribute("aria-controls");
            var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
            otherTrigger.setAttribute("aria-expanded", "false");
            if (otherItem) otherItem.classList.remove("is-open");
            if (otherPanel) otherPanel.hidden = true;
          });

          trigger.setAttribute("aria-expanded", isExpanded ? "false" : "true");
          if (item) item.classList.toggle("is-open", !isExpanded);
          if (panel) panel.hidden = isExpanded;
        });
      });
    });
  }

  function initMobileContactBar() {
    var bar = document.querySelector(".mobile-contact-bar");
    if (!bar) return;

    var hasPhone =
      window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.isConfigured(window.SITE_CONFIG.phone);
    var hasWhatsApp =
      window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.isConfigured(window.SITE_CONFIG.whatsapp);

    if (!hasPhone && !hasWhatsApp) {
      document.body.classList.remove("has-mobile-contact-bar");
      return;
    }

    document.body.classList.add("has-mobile-contact-bar");

    var enquirySections = document.querySelectorAll("[data-enquiry-section]");
    if (!enquirySections.length || !("IntersectionObserver" in window)) return;

    var visibleForms = 0;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visibleForms++;
          } else if (visibleForms > 0) {
            visibleForms--;
          }
        });
        bar.classList.toggle("is-hidden-by-form", visibleForms > 0);
      },
      { threshold: 0.12 }
    );

    enquirySections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  function initLapHeadlineVariant() {
    var h1 = document.getElementById("lap-headline");
    if (!h1) return;
    var params = new URLSearchParams(window.location.search);
    var h = params.get("h");
    var variant = h === "2" ? "2" : h === "3" ? "3" : "1";
    h1.setAttribute("data-i18n", "lap.h" + variant + ".title");
    var sub = document.getElementById("lap-subheadline");
    if (sub) {
      sub.setAttribute("data-i18n", "lap.h" + variant + ".sub");
    }
    var badge = document.getElementById("lap-badge");
    if (badge) {
      badge.setAttribute("data-i18n", "lap.h" + variant + ".badge");
    }
    if (window.ARYO_I18N && typeof window.ARYO_I18N.apply === "function") {
      window.ARYO_I18N.apply();
    }
  }

  function initThankYouReference() {
    var refBox = document.getElementById("thank-you-ref-box");
    var refCode = document.getElementById("thank-you-ref-code");
    if (!refBox || !refCode) return;
    try {
      var raw = window.sessionStorage.getItem("aryo_last_submission_v1");
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.eventId) {
        refCode.textContent = parsed.eventId;
        refBox.hidden = false;
      }
    } catch (e) {
      // Ignore storage access errors
    }
  }

  function rewriteHrefForFileProtocol(href) {
    if (!href || /^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return href;
    var hashIdx = href.indexOf("#");
    var pathPart = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
    var hashPart = hashIdx >= 0 ? href.slice(hashIdx) : "";
    var queryIdx = pathPart.indexOf("?");
    var cleanPath = queryIdx >= 0 ? pathPart.slice(0, queryIdx) : pathPart;
    var queryPart = queryIdx >= 0 ? pathPart.slice(queryIdx) : "";

    var basePrefix =
      window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.getBasePrefix
        ? window.ARYO_CONFIG_HELPERS.getBasePrefix()
        : "./";

    if (cleanPath.indexOf("/") === 0) {
      cleanPath = basePrefix + cleanPath.replace(/^\/+/, "");
    }

    if (cleanPath === "" || /\/$/.test(cleanPath)) {
      cleanPath = cleanPath + "index.html";
    }

    return cleanPath + queryPart + hashPart;
  }

  function initLocalFileRoutingFallback() {
    if (window.location.protocol !== "file:") return;

    function updateLinks(root) {
      (root || document).querySelectorAll("a[href]").forEach(function (a) {
        var orig = a.getAttribute("href");
        var next = rewriteHrefForFileProtocol(orig);
        if (next && next !== orig) {
          a.setAttribute("href", next);
        }
      });
    }

    updateLinks(document);

    // Also rewrite dynamically translated links (e.g., after English/Tamil toggle) right before navigation
    document.addEventListener(
      "click",
      function (e) {
        var link = e.target.closest("a[href]");
        if (!link) return;
        var orig = link.getAttribute("href");
        var next = rewriteHrefForFileProtocol(orig);
        if (next && next !== orig) {
          link.setAttribute("href", next);
        }
      },
      true
    );
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function initScrollReveal() {
    var targets = document.querySelectorAll(
      ".section-header, .bento-card, .loan-metric-card, .eligibility-card, .step-card, .benefit-card, .faq-item, .form-card, .enquiry-aside, .map-card, .thank-you-card, .legal-doc, .lap-quick-facts .card"
    );
    if (!targets.length) return;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      return;
    }

    // Apply subtle stagger within sibling groups (skip items already in initial viewport)
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        return;
      }
      el.classList.add("reveal-up");
      var parent = el.parentElement;
      if (parent) {
        var siblings = Array.prototype.slice.call(parent.children).filter(function (c) {
          return c.matches(
            ".bento-card, .loan-metric-card, .eligibility-card, .step-card, .benefit-card, .lap-quick-facts .card"
          );
        });
        var idx = siblings.indexOf(el);
        if (idx > 0) {
          el.style.transitionDelay = Math.min(idx * 65, 300) + "ms";
        }
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 0px 0px" }
    );

    targets.forEach(function (el) {
      if (el.classList.contains("reveal-up")) {
        observer.observe(el);
      }
    });
  }

  function initAnimatedCounters() {
    var counters = document.querySelectorAll("[data-count-to]");
    if (!counters.length || prefersReducedMotion() || !("IntersectionObserver" in window)) {
      return;
    }

    function animateEl(el) {
      var target = parseInt(el.getAttribute("data-count-to"), 10);
      if (isNaN(target)) return;
      var prefix = el.getAttribute("data-count-prefix") || "";
      var suffix = el.getAttribute("data-count-suffix") || "";
      var duration = 850;
      var startTime = null;

      function tick(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(eased * target);
        el.textContent = prefix + current + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      }
      window.requestAnimationFrame(tick);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateEl(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initKineticHeadlines() {
    if (prefersReducedMotion()) return;
    document.querySelectorAll("[data-kinetic]").forEach(function (heading) {
      var text = (heading.textContent || "").trim();
      if (!text) return;
      heading.setAttribute("aria-label", text);
      var words = text.split(/\s+/);
      heading.textContent = "";
      words.forEach(function (word, idx) {
        var span = document.createElement("span");
        span.className = "kinetic-word";
        span.style.setProperty("--kw-delay", Math.min(idx * 45, 420) + "ms");
        span.setAttribute("aria-hidden", "true");
        span.textContent = word;
        heading.appendChild(span);
        if (idx < words.length - 1) {
          heading.appendChild(document.createTextNode(" "));
        }
      });
    });
  }

  function initHeroParallax() {
    if (prefersReducedMotion() || window.innerWidth < 1025) return;
    var heroMedia = document.querySelector(".hero .hero-image-frame");
    var stage = document.querySelector(".hero .hero-3d-stage");
    var heroSection = document.querySelector(".hero");

    if (heroMedia) {
      var ticking = false;
      window.addEventListener(
        "scroll",
        function () {
          if (ticking) return;
          ticking = true;
          window.requestAnimationFrame(function () {
            var y = Math.min(window.scrollY, 500);
            heroMedia.style.transform = "translate3d(0, " + (y * 0.04).toFixed(1) + "px, 0)";
            ticking = false;
          });
        },
        { passive: true }
      );
    }

    if (stage && heroSection) {
      var moveTick = false;
      heroSection.addEventListener("mousemove", function (e) {
        if (moveTick) return;
        moveTick = true;
        window.requestAnimationFrame(function () {
          var rect = heroSection.getBoundingClientRect();
          var nx = (e.clientX - rect.left) / rect.width - 0.5;
          var ny = (e.clientY - rect.top) / rect.height - 0.5;
          var rotY = (-4 + nx * 6).toFixed(2);
          var rotX = (1.5 - ny * 4).toFixed(2);
          stage.style.transform = "rotateY(" + rotY + "deg) rotateX(" + rotX + "deg)";
          moveTick = false;
        });
      });
      heroSection.addEventListener("mouseleave", function () {
        stage.style.transform = "";
      });
    }
  }

  window.ARYO_KINETIC = initKineticHeadlines;

  function initCopyrightYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll("[data-current-year]").forEach(function (el) {
      el.textContent = year;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.ARYO_CONFIG_HELPERS) {
      window.ARYO_CONFIG_HELPERS.applySiteConfig();
    }
    initLocalFileRoutingFallback();
    initStickyHeader();
    initMobileDrawer();
    initScrollSpy();
    initDocumentTabs();
    initFaqAccordions();
    initMobileContactBar();
    initLapHeadlineVariant();
    initThankYouReference();
    initKineticHeadlines();
    initScrollReveal();
    initAnimatedCounters();
    initHeroParallax();
    initCopyrightYear();
  });
})();
