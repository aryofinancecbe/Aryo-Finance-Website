/**
 * Aryo Finance – Attribution Tracking & Optional Cookie Consent
 * ==============================================================
 * Captures UTM parameters, fbclid, gclid and generates a unique Event ID
 * for Google Sheets enquiry logging.
 *
 * Analytics / ad cookies are NOT loaded unless configured in SITE_CONFIG.
 * When analytics or advertising IDs are configured, a cookie notice is shown.
 */

(function initTracking() {
  "use strict";

  var STORAGE_KEY = "aryo_attribution_v1";
  var CONSENT_KEY = "aryo_cookie_consent_v1";
  var TRACKED_PARAMS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "fbclid",
    "gclid"
  ];

  function safeStorageGet(store, key) {
    try {
      return store.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(store, key, val) {
    try {
      store.setItem(key, val);
    } catch (e) {
      // Storage unavailable (private browsing / restricted mode)
    }
  }

  function captureAttributionFromUrl() {
    var existing = {};
    var raw = safeStorageGet(window.sessionStorage, STORAGE_KEY);
    if (raw) {
      try {
        existing = JSON.parse(raw) || {};
      } catch (e) {
        existing = {};
      }
    }

    var params = new URLSearchParams(window.location.search);
    var updated = false;

    TRACKED_PARAMS.forEach(function (param) {
      var value = params.get(param);
      if (value && value.trim()) {
        existing[param] = value.trim().slice(0, 200);
        updated = true;
      } else if (typeof existing[param] !== "string") {
        existing[param] = "";
      }
    });

    if (updated || !raw) {
      safeStorageSet(window.sessionStorage, STORAGE_KEY, JSON.stringify(existing));
    }

    return existing;
  }

  function getAttribution() {
    var data = captureAttributionFromUrl();
    return {
      utm_source: data.utm_source || "",
      utm_medium: data.utm_medium || "",
      utm_campaign: data.utm_campaign || "",
      utm_content: data.utm_content || "",
      utm_term: data.utm_term || "",
      fbclid: data.fbclid || "",
      gclid: data.gclid || ""
    };
  }

  function generateEventId() {
    var now = new Date();
    var datePart =
      String(now.getFullYear()) +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    var rand = "";
    if (window.crypto && window.crypto.getRandomValues) {
      var bytes = new Uint8Array(6);
      window.crypto.getRandomValues(bytes);
      for (var i = 0; i < bytes.length; i++) {
        rand += bytes[i].toString(16).padStart(2, "0");
      }
    } else {
      rand = Math.random().toString(16).slice(2, 14).padEnd(12, "0");
    }
    return "AF-" + datePart + "-" + rand.toUpperCase();
  }

  function loadConfiguredScripts() {
    if (!window.SITE_CONFIG || !window.ARYO_CONFIG_HELPERS) return;
    var helpers = window.ARYO_CONFIG_HELPERS;

    // Optional Google Analytics 4 (only loaded if configured & consented)
    if (helpers.isConfigured(window.SITE_CONFIG.ga4Id) && !window.__aryoGa4Loaded) {
      window.__aryoGa4Loaded = true;
      var gaId = window.SITE_CONFIG.ga4Id.trim();
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", gaId, { anonymize_ip: true });
    }
  }

  function renderCookieNoticeIfNeeded() {
    if (!window.ARYO_CONFIG_HELPERS || !window.ARYO_CONFIG_HELPERS.hasAnyAnalyticsConfigured()) {
      return;
    }

    var savedConsent = safeStorageGet(window.localStorage, CONSENT_KEY);
    if (savedConsent === "accepted") {
      loadConfiguredScripts();
      return;
    }
    if (savedConsent === "declined") {
      return;
    }

    if (document.getElementById("aryo-cookie-banner")) return;

    var lang = document.documentElement.getAttribute("lang") === "ta" ? "ta" : "en";
    var banner = document.createElement("div");
    banner.id = "aryo-cookie-banner";
    banner.className = "cookie-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", lang === "ta" ? "குக்கீ அறிவிப்பு" : "Cookie Notice");

    var basePrefix =
      window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.getBasePrefix
        ? window.ARYO_CONFIG_HELPERS.getBasePrefix()
        : "./";
    var privacyHref = basePrefix + "privacy-policy/";
    var copy =
      lang === "ta"
        ? 'இணையதள செயல்திறன் மற்றும் விளம்பர அளவீட்டிற்காக நாங்கள் குக்கீகளைப் பயன்படுத்துகிறோம். விவரங்களுக்கு <a href="' + privacyHref + '">தனியுரிமைக் கொள்கையை</a> பார்க்கவும்.'
        : 'We use analytics and advertising cookies to measure website performance. See our <a href="' + privacyHref + '">Privacy Policy</a> for details.';
    var acceptLabel = lang === "ta" ? "ஏற்கிறேன்" : "Accept";
    var declineLabel = lang === "ta" ? "நிராகரி" : "Decline";

    banner.innerHTML =
      "<p>" +
      copy +
      "</p>" +
      '<div class="cookie-actions">' +
      '<button type="button" class="btn btn--outline-light" data-cookie-action="decline">' +
      declineLabel +
      "</button>" +
      '<button type="button" class="btn btn--primary" data-cookie-action="accept">' +
      acceptLabel +
      "</button>" +
      "</div>";

    banner.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cookie-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-cookie-action");
      if (action === "accept") {
        safeStorageSet(window.localStorage, CONSENT_KEY, "accepted");
        loadConfiguredScripts();
      } else {
        safeStorageSet(window.localStorage, CONSENT_KEY, "declined");
      }
      banner.remove();
    });

    document.body.appendChild(banner);
  }

  function trackLeadEvent(eventId) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", {
          event_id: eventId,
          currency: "INR"
        });
      }
      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {}, { eventID: eventId });
      }
    } catch (e) {
      // Never block redirect on optional analytics
    }
  }

  captureAttributionFromUrl();
  document.addEventListener("DOMContentLoaded", renderCookieNoticeIfNeeded);

  window.ARYO_TRACKING = {
    getAttribution: getAttribution,
    generateEventId: generateEventId,
    trackLeadEvent: trackLeadEvent
  };
})();
