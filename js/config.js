/**
 * Aryo Finance – Central Site Configuration
 * ==========================================
 * Replace placeholder values (wrapped in square brackets like [PHONE])
 * when the client supplies the official business details.
 *
 * IMPORTANT:
 * - Do NOT hardcode phone numbers, emails, licence numbers, social URLs,
 *   or Apps Script URLs in HTML files. Update them ONLY in this file.
 * - While a value remains in [PLACEHOLDER] format, public contact buttons
 *   and social icons that depend on it stay hidden automatically so no
 *   broken or fake links appear on the live website.
 */

const SITE_CONFIG = {
  companyName: "Aryo Finance",

  phone: "0422 2595772",

  whatsapp: "7418 833 224",

  email: "aryofinancecbe@gmail.com",

  licenceNumber: "[LICENCE NO]",

  domain: "[DOMAIN]",

  managingPartner: "[PARTNER NAME]",

  grievanceOfficer: "[GRO NAME]",

  grievancePhone: "[GRO PHONE]",

  grievanceEmail: "[GRO EMAIL]",

  officeHours: "[OFFICE HOURS]",

  effectiveDate: "[EFFECTIVE DATE]",

  instagram: "https://www.instagram.com/financearyo/",
  instagramHandle: "@financearyo",

  facebook: "[FACEBOOK URL]",

  googleBusinessProfile: "[GOOGLE BUSINESS PROFILE URL]",

  googleMapsEmbed: "https://maps.google.com/maps?q=16%2C+Chennimalai+Nagar%2C+Gandhipudhur%2C+Uppilipalayam%2C+Coimbatore+-+641015&t=&z=16&ie=UTF8&iwloc=&output=embed",

  appsScriptUrl: "https://script.google.com/macros/s/AKfycbxVn-XEGyltQKbnG_qtrcw2YifBmuvNuK5KukPL0uNwzr3pYiX5bwFpNMDCYg1C0b3hWw/exec",

  /* Configurable policy & operational fields (client confirmation required) */
  documentReturnDays: "[X]",

  /* Optional official logo overrides (supports transparent PNG or SVG)
   * Leave empty to use the built-in SVG brand mark in /assets/logo/ */
  logoLightBg: "",
  logoDarkBg: "",

  /* Optional analytics / ad tracking IDs.
   * Cookie consent notice is shown automatically ONLY when one or more IDs are configured. */
  ga4Id: "",
  metaPixelId: "",
  googleAdsId: "",

  /* Static approved business facts (do not alter without client approval) */
  addressLine1: "16, Chennimalai Nagar, Gandhipudhur,",
  addressLine2: "Uppilipalayam, Coimbatore - 641015",
  fullAddress: "16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015",
  mapsSearchQuery: "16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015",

  /* Configurable eligibility benchmarks (pending client confirmation) */
  eligibility: {
    salariedAge: "21 to 60",
    salariedJobYears: "1",
    selfEmployedAge: "21 to 65",
    selfEmployedBusinessYears: "2"
  }
};

/**
 * Helper utilities to inspect and apply SITE_CONFIG safely across all pages.
 */
(function initConfigHelpers() {
  "use strict";

  function isConfigured(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    if (!trimmed) return false;
    if (/^\[.*\]$/.test(trimmed)) return false;
    return true;
  }

  function cleanDigits(value) {
    return String(value || "").replace(/[^\d+]/g, "");
  }

  function buildTelHref(phoneValue) {
    var digits = cleanDigits(phoneValue);
    if (!digits) return "";
    if (digits.indexOf("+") === 0) return "tel:" + digits;
    if (digits.indexOf("0") === 0 && digits.length >= 10 && digits.length <= 12) {
      return "tel:+91" + digits.slice(1);
    }
    if (digits.length === 10) return "tel:+91" + digits;
    return "tel:+" + digits;
  }

  function buildWhatsAppHref(waValue) {
    var digits = String(waValue || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 10) digits = "91" + digits;
    return "https://wa.me/" + digits;
  }

  function buildMapsDirectionsHref() {
    if (isConfigured(SITE_CONFIG.googleBusinessProfile)) {
      return SITE_CONFIG.googleBusinessProfile;
    }
    return (
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent(SITE_CONFIG.mapsSearchQuery)
    );
  }

  function hasAnyAnalyticsConfigured() {
    return (
      isConfigured(SITE_CONFIG.ga4Id) ||
      isConfigured(SITE_CONFIG.metaPixelId) ||
      isConfigured(SITE_CONFIG.googleAdsId)
    );
  }

  function applySiteConfig(lang) {
    var activeLang = lang || (document.documentElement.getAttribute("lang") === "ta" ? "ta" : "en");

    // 1. Optional logo overrides
    if (isConfigured(SITE_CONFIG.logoLightBg)) {
      document.querySelectorAll('img[data-brand-logo="light"]').forEach(function (img) {
        img.setAttribute("src", SITE_CONFIG.logoLightBg);
      });
    }
    if (isConfigured(SITE_CONFIG.logoDarkBg)) {
      document.querySelectorAll('img[data-brand-logo="dark"]').forEach(function (img) {
        img.setAttribute("src", SITE_CONFIG.logoDarkBg);
      });
    }

    // 2. Show/hide elements that strictly require a configured key (e.g., social links, WhatsApp, phone)
    document.querySelectorAll("[data-requires-config]").forEach(function (el) {
      var keys = el
        .getAttribute("data-requires-config")
        .split(",")
        .map(function (k) {
          return k.trim();
        })
        .filter(Boolean);

      var mode = el.getAttribute("data-requires-mode") || "all";
      var ok =
        mode === "any"
          ? keys.some(function (k) {
              return isConfigured(SITE_CONFIG[k]);
            })
          : keys.every(function (k) {
              return isConfigured(SITE_CONFIG[k]);
            });

      if (ok) {
        el.hidden = false;
        el.classList.remove("is-unconfigured-hidden");
        el.removeAttribute("aria-hidden");
      } else {
        el.hidden = true;
        el.classList.add("is-unconfigured-hidden");
        el.setAttribute("aria-hidden", "true");
      }
    });

    // 3. Fallback notices shown ONLY when a config key is missing
    document.querySelectorAll("[data-config-fallback]").forEach(function (el) {
      var key = el.getAttribute("data-config-fallback");
      var configured = isConfigured(SITE_CONFIG[key]);
      el.hidden = configured;
      el.classList.toggle("is-unconfigured-hidden", configured);
    });

    // 4. Bind text values for configured keys (public pages hide raw placeholders)
    document.querySelectorAll("[data-config-text]").forEach(function (el) {
      var key = el.getAttribute("data-config-text");
      var val = SITE_CONFIG[key];
      if (isConfigured(val)) {
        el.textContent = val;
        el.classList.remove("config-placeholder-token");
      } else if (el.hasAttribute("data-allow-placeholder")) {
        el.textContent = val || "[" + key.toUpperCase() + "]";
        el.classList.add("config-placeholder-token");
      }
    });

    // 5. Bind hrefs safely (never create fake links)
    document.querySelectorAll("[data-config-href]").forEach(function (el) {
      var key = el.getAttribute("data-config-href");
      var val = SITE_CONFIG[key];
      if (!isConfigured(val)) {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        return;
      }
      el.removeAttribute("aria-disabled");
      if (key === "phone" || key === "grievancePhone") {
        el.setAttribute("href", buildTelHref(val));
      } else if (key === "whatsapp") {
        el.setAttribute("href", buildWhatsAppHref(val, activeLang));
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else if (key === "email" || key === "grievanceEmail") {
        el.setAttribute("href", "mailto:" + val.trim());
      } else if (key === "domain") {
        var href = /^https?:\/\//i.test(val) ? val : "https://" + val;
        el.setAttribute("href", href);
      } else {
        el.setAttribute("href", val.trim());
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });

    // 6. Directions button always links to the verified Coimbatore office address
    document.querySelectorAll("[data-directions-link]").forEach(function (el) {
      el.setAttribute("href", buildMapsDirectionsHref());
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });

    // 7. Google Maps embed container
    document.querySelectorAll("[data-maps-embed]").forEach(function (container) {
      if (isConfigured(SITE_CONFIG.googleMapsEmbed)) {
        var existingIframe = container.querySelector("iframe");
        if (existingIframe) {
          if (existingIframe.getAttribute("src") !== SITE_CONFIG.googleMapsEmbed) {
            existingIframe.setAttribute("src", SITE_CONFIG.googleMapsEmbed);
          }
        } else {
          var iframe = document.createElement("iframe");
          iframe.src = SITE_CONFIG.googleMapsEmbed;
          iframe.title = "Aryo Finance Office Location - 16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015";
          iframe.loading = "lazy";
          iframe.referrerPolicy = "no-referrer-when-downgrade";
          iframe.setAttribute("allowfullscreen", "");
          container.innerHTML = "";
          container.appendChild(iframe);
        }
      }
    });

    // 8. Canonical & OG URL update when domain is configured
    if (isConfigured(SITE_CONFIG.domain)) {
      var origin = /^https?:\/\//i.test(SITE_CONFIG.domain)
        ? SITE_CONFIG.domain.replace(/\/$/, "")
        : "https://" + SITE_CONFIG.domain.replace(/\/$/, "");
      var pathname = window.location.pathname || "/";
      var canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute("href", origin + pathname);
      }
      var ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) {
        ogUrl.setAttribute("content", origin + pathname);
      }
    }
  }

  function getBasePrefix() {
    var link = document.querySelector('link[rel="stylesheet"][href*="css/style.css"]');
    if (link) {
      var href = link.getAttribute("href") || "";
      var idx = href.indexOf("css/style.css");
      if (idx >= 0) return href.slice(0, idx);
    }
    return "./";
  }

  window.SITE_CONFIG = SITE_CONFIG;
  window.ARYO_CONFIG_HELPERS = {
    isConfigured: isConfigured,
    getBasePrefix: getBasePrefix,
    buildTelHref: buildTelHref,
    buildWhatsAppHref: buildWhatsAppHref,
    buildMapsDirectionsHref: buildMapsDirectionsHref,
    hasAnyAnalyticsConfigured: hasAnyAnalyticsConfigured,
    applySiteConfig: applySiteConfig
  };
})();
