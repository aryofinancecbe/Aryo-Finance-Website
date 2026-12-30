/**
 * Aryo Finance – Enquiry Form Validation & CORS-Free Google Sheets Integration
 * =============================================================================
 * Validates all 9 customer enquiry fields (with English & Tamil errors),
 * prevents spam (honeypot) and duplicate submissions, and submits to the
 * configured Google Apps Script Web App using a standard HTML Form POST
 * targeting a hidden iframe with verified postMessage confirmation —
 * completely avoiding cross-origin fetch CORS / preflight errors while
 * NEVER using fetch(mode: "no-cors") and NEVER displaying a false success.
 *
 * Redirects to /thank-you/ ONLY when Google Apps Script confirms
 * { status: "success", eventId } matching the submitted enquiry.
 */

(function initFormHandler() {
  "use strict";

  var DUPLICATE_WINDOW_MS = 120000; // 2 minutes
  var SUBMIT_TIMEOUT_MS = 25000; // 25 seconds max wait for server confirmation
  var POST_LOAD_GRACE_MS = 10000; // Allow Google Apps Script nested HtmlService sandboxFrame to bootstrap
  var LAST_SUBMIT_KEY = "aryo_last_submission_v1";

  var MESSAGES = {
    en: {
      fullNameRequired: "Please enter your full name.",
      fullNameInvalid: "Please enter a valid name (at least 2 letters).",
      mobileRequired: "Please enter your 10-digit mobile number.",
      mobileInvalid: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.",
      cityRequired: "Please enter your city or area in Coimbatore.",
      loanAmountRequired: "Please select the loan amount needed.",
      propertyTypeRequired: "Please select your property type.",
      employmentRequired: "Please select your employment type.",
      monthlyIncomeRequired: "Please select your monthly income range.",
      existingEmisRequired: "Please select your existing monthly EMIs.",
      consentRequired: "Please tick the consent box to proceed.",
      submitting: "Submitting your enquiry...",
      submitDefault: "Submit Enquiry",
      successRedirecting: "Enquiry received! Redirecting to confirmation page...",
      duplicateWarning:
        "We have already received an enquiry with this mobile number a moment ago. Please wait two minutes before submitting again.",
      unconfiguredWarning:
        "Development Notice: Google Sheets form submission is not connected yet. Set SITE_CONFIG.appsScriptUrl in js/config.js with your deployed Google Apps Script Web App URL (see google-apps-script/SETUP.md). No enquiry was saved.",
      fileProtocolWarning:
        "Local File Mode Detected (file://): Browser security blocks origin 'null' from reliably verifying cross-origin Google Apps Script responses. Please test live enquiry submissions using your deployed HTTPS URL (Netlify) or a local HTTP server (http://localhost).",
      unconfirmedError:
        "We could not confirm your enquiry submission from the server. Please make sure the updated google-apps-script/Code.gs is deployed as a New Version ('Execute as: Me', 'Who has access: Anyone') and try again, or call us at 0422 2595772.",
      timeoutError:
        "The request timed out before receiving confirmation. Please check your internet connection and try again, or call us at 0422 2595772.",
      serverError:
        "We could not save your enquiry right now. Please try again in a moment or call us at 0422 2595772."
    },
    ta: {
      fullNameRequired: "தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.",
      fullNameInvalid: "சரியான பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).",
      mobileRequired: "தயவுசெய்து உங்கள் 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
      mobileInvalid: "6, 7, 8 அல்லது 9 இல் தொடங்கும் சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
      cityRequired: "தயவுசெய்து உங்கள் நகரம் அல்லது பகுதியை உள்ளிடவும்.",
      loanAmountRequired: "தயவுசெய்து தேவையான கடன் தொகையைத் தேர்ந்தெடுக்கவும்.",
      propertyTypeRequired: "தயவுசெய்து சொத்து வகையைத் தேர்ந்தெடுக்கவும்.",
      employmentRequired: "தயவுசெய்து தொழில் வகையைத் தேர்ந்தெடுக்கவும்.",
      monthlyIncomeRequired: "தயவுசெய்து உங்கள் மாத வருமானத்தைத் தேர்ந்தெடுக்கவும்.",
      existingEmisRequired: "தயவுசெய்து தற்போதைய மாதத் தவணை (EMI) விவரத்தைத் தேர்ந்தெடுக்கவும்.",
      consentRequired: "தொடர, ஒப்புதல் பெட்டியைத் தேர்ந்தெடுக்கவும்.",
      submitting: "உங்கள் விண்ணப்பம் சமர்ப்பிக்கப்படுகிறது...",
      submitDefault: "விசாரணையைச் சமர்ப்பிக்கவும்",
      successRedirecting: "உங்கள் விசாரணை பெறப்பட்டது! உறுதிப்படுத்தல் பக்கத்திற்குச் செல்கிறது...",
      duplicateWarning:
        "இந்த மொபைல் எண்ணில் இருந்து சற்று முன்பு விசாரணை பெறப்பட்டது. மீண்டும் சமர்ப்பிக்க இரண்டு நிமிடங்கள் காத்திருக்கவும்.",
      unconfiguredWarning:
        "மேம்பாட்டு அறிவிப்பு: Google Sheets இணைப்பு இன்னும் அமைக்கப்படவில்லை. js/config.js கோப்பில் SITE_CONFIG.appsScriptUrl இணைப்பைச் சேர்க்கவும் (google-apps-script/SETUP.md பார்க்கவும்). இந்த விசாரணை சேமிக்கப்படவில்லை.",
      fileProtocolWarning:
        "உள்ளூர் கோப்பு முறை (file://): உலாவி பாதுகாப்பு கட்டுப்பாடு காரணமாக நேரடி கோப்பிலிருந்து Google Sheets உறுதிப்படுத்தலைச் சோதிக்க முடியாது. தயவுசெய்து உங்கள் HTTPS இணையதள முகவரி (Netlify) அல்லது http://localhost வழியாகச் சோதிக்கவும்.",
      unconfirmedError:
        "உங்கள் விசாரணை சேமிக்கப்பட்டதைச் சேவையகத்திலிருந்து உறுதிப்படுத்த முடியவில்லை. புதுப்பிக்கப்பட்ட google-apps-script/Code.gs பதிப்பு வெளியிடப்பட்டுள்ளதா எனச் சரிபார்த்து மீண்டும் முயற்சிக்கவும் அல்லது 0422 2595772 எண்ணில் அழைக்கவும்.",
      timeoutError:
        "உறுதிப்படுத்தல் பெற நேரமாகிறது. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும் அல்லது 0422 2595772 எண்ணில் அழைக்கவும்.",
      serverError:
        "தற்போது உங்கள் விசாரணையைச் சேமிக்க முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும் அல்லது 0422 2595772 எண்ணில் அழைக்கவும்."
    }
  };

  function getLang() {
    return document.documentElement.getAttribute("lang") === "ta" ? "ta" : "en";
  }

  function msg(key) {
    var lang = getLang();
    return (MESSAGES[lang] && MESSAGES[lang][key]) || MESSAGES.en[key] || "";
  }

  function setFieldError(form, fieldName, errorText) {
    var field = form.elements[fieldName];
    var errorEl = form.querySelector('[data-error-for="' + fieldName + '"]');
    if (field) {
      field.classList.toggle("is-invalid", Boolean(errorText));
      field.setAttribute("aria-invalid", errorText ? "true" : "false");
    }
    if (errorEl) {
      errorEl.textContent = errorText || "";
    }
  }

  function clearStatus(form) {
    var statusEl = form.querySelector("[data-form-status]");
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.className = "form-status";
    statusEl.textContent = "";
  }

  function showStatus(form, type, text) {
    var statusEl = form.querySelector("[data-form-status]");
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = "form-status form-status--" + type;
    statusEl.textContent = text;
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function normalizeMobile(raw) {
    return String(raw || "").replace(/[\s\-()]/g, "").replace(/^\+91/, "");
  }

  function validateForm(form) {
    var firstInvalid = null;

    function fail(fieldName, key) {
      setFieldError(form, fieldName, msg(key));
      if (!firstInvalid && form.elements[fieldName]) {
        firstInvalid = form.elements[fieldName];
      }
    }

    function pass(fieldName) {
      setFieldError(form, fieldName, "");
    }

    // 1. Full Name
    var fullName = String((form.elements.fullName && form.elements.fullName.value) || "").trim();
    if (!fullName) {
      fail("fullName", "fullNameRequired");
    } else if (fullName.length < 2) {
      fail("fullName", "fullNameInvalid");
    } else {
      pass("fullName");
    }

    // 2. Mobile Number (exactly 10 digits, starts with 6, 7, 8 or 9)
    var mobile = normalizeMobile(form.elements.mobile && form.elements.mobile.value);
    if (!mobile) {
      fail("mobile", "mobileRequired");
    } else if (!/^[6-9]\d{9}$/.test(mobile)) {
      fail("mobile", "mobileInvalid");
    } else {
      pass("mobile");
    }

    // 3. City / Area
    var city = String((form.elements.city && form.elements.city.value) || "").trim();
    if (!city || city.length < 2) {
      fail("city", "cityRequired");
    } else {
      pass("city");
    }

    // 4. Loan Amount
    var loanAmount = String((form.elements.loanAmount && form.elements.loanAmount.value) || "").trim();
    if (!loanAmount) {
      fail("loanAmount", "loanAmountRequired");
    } else {
      pass("loanAmount");
    }

    // 5. Property Type
    var propertyType = String((form.elements.propertyType && form.elements.propertyType.value) || "").trim();
    if (!propertyType) {
      fail("propertyType", "propertyTypeRequired");
    } else {
      pass("propertyType");
    }

    // 6. Employment Type
    var employmentType = String((form.elements.employmentType && form.elements.employmentType.value) || "").trim();
    if (!employmentType) {
      fail("employmentType", "employmentRequired");
    } else {
      pass("employmentType");
    }

    // 7. Monthly Income
    var monthlyIncome = String((form.elements.monthlyIncome && form.elements.monthlyIncome.value) || "").trim();
    if (!monthlyIncome) {
      fail("monthlyIncome", "monthlyIncomeRequired");
    } else {
      pass("monthlyIncome");
    }

    // 8. Existing EMIs
    var existingEmis = String((form.elements.existingEmis && form.elements.existingEmis.value) || "").trim();
    if (!existingEmis) {
      fail("existingEmis", "existingEmisRequired");
    } else {
      pass("existingEmis");
    }

    // 9. Consent Checkbox
    var consentChecked = Boolean(form.elements.consent && form.elements.consent.checked);
    if (!consentChecked) {
      fail("consent", "consentRequired");
    } else {
      pass("consent");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      fullName: fullName,
      mobile: mobile,
      city: city,
      loanAmount: loanAmount,
      propertyType: propertyType,
      employmentType: employmentType,
      monthlyIncome: monthlyIncome,
      existingEmis: existingEmis,
      consent: "Yes"
    };
  }

  function isDuplicateSubmission(mobile, loanAmount) {
    try {
      var raw = window.sessionStorage.getItem(LAST_SUBMIT_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.timestamp) return false;
      var elapsed = Date.now() - parsed.timestamp;
      return elapsed < DUPLICATE_WINDOW_MS && parsed.mobile === mobile && parsed.loanAmount === loanAmount;
    } catch (e) {
      return false;
    }
  }

  function recordSubmission(mobile, loanAmount, eventId) {
    try {
      window.sessionStorage.setItem(
        LAST_SUBMIT_KEY,
        JSON.stringify({
          mobile: mobile,
          loanAmount: loanAmount,
          eventId: eventId,
          timestamp: Date.now()
        })
      );
    } catch (e) {
      // Ignore storage failures
    }
  }

  function generateConfirmToken() {
    if (window.crypto && window.crypto.getRandomValues) {
      var bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      var out = "";
      for (var i = 0; i < bytes.length; i++) {
        out += bytes[i].toString(16).padStart(2, "0");
      }
      return out;
    }
    return String(Date.now()) + "-" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }

  function isTrustedConfirmationOrigin(origin, scriptUrl, hasValidToken) {
    if (!origin) return false;
    if (/^https:\/\/script\.google\.com$/i.test(origin)) return true;
    if (/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com$/i.test(origin)) return true;
    try {
      var targetOrigin = new URL(scriptUrl, window.location.href).origin;
      if (origin === targetOrigin) return true;
    } catch (e) {}
    // Google Apps Script userHtmlFrame can occasionally emit opaque origin "null";
    // accept ONLY when the 128-bit per-submission cryptographic confirmToken matches.
    if (origin === "null" && hasValidToken) return true;
    return false;
  }

  /**
   * Submits enquiry payload via a standard HTML <form method="POST"> targeting
   * a hidden <iframe> (zero CORS, zero preflight) and waits for verified
   * postMessage confirmation from Google Apps Script (Code.gs).
   */
  function submitViaHiddenFormPost(scriptUrl, payload) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var frameName = "aryo_gas_frame_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
      var loadGraceTimer = null;
      var overallTimer = null;

      var iframe = document.createElement("iframe");
      iframe.name = frameName;
      iframe.id = frameName;
      iframe.title = "Enquiry submission transport";
      iframe.setAttribute("aria-hidden", "true");
      iframe.tabIndex = -1;
      iframe.style.position = "fixed";
      iframe.style.width = "1px";
      iframe.style.height = "1px";
      iframe.style.left = "-9999px";
      iframe.style.opacity = "0";
      iframe.style.border = "0";

      var transportForm = document.createElement("form");
      transportForm.method = "POST";
      transportForm.action = scriptUrl.trim();
      transportForm.target = frameName;
      transportForm.enctype = "application/x-www-form-urlencoded";
      transportForm.acceptCharset = "UTF-8";
      transportForm.style.display = "none";

      function appendHiddenField(name, value) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = String(value == null ? "" : value);
        transportForm.appendChild(input);
      }

      // Send full JSON payload plus top-level confirmation metadata and responseMode="postMessage"
      appendHiddenField("payload", JSON.stringify(payload));
      appendHiddenField("responseMode", "postMessage");
      appendHiddenField("eventId", payload.eventId);
      appendHiddenField("confirmToken", payload.confirmToken);

      function cleanup() {
        window.removeEventListener("message", onMessage);
        if (loadGraceTimer) clearTimeout(loadGraceTimer);
        if (overallTimer) clearTimeout(overallTimer);
        if (transportForm.parentNode) transportForm.parentNode.removeChild(transportForm);
        // Delay iframe removal slightly so browser finishes navigation cleanly
        setTimeout(function () {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 150);
      }

      function finishOk(result) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      }

      function finishErr(err) {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      }

      function onMessage(event) {
        if (!event || !event.data || event.data.source !== "aryo-finance-enquiry") return;

        var result = event.data.result || {};
        if (!result.eventId || result.eventId !== payload.eventId) return;

        var hasValidToken = Boolean(payload.confirmToken && result.confirmToken === payload.confirmToken);
        if (!hasValidToken) return;
        if (!isTrustedConfirmationOrigin(event.origin, scriptUrl, hasValidToken)) return;

        if (result.status === "success") {
          finishOk(result);
        } else {
          var rejected = new Error(result.message || msg("serverError"));
          rejected.code = "SERVER_REJECTED";
          rejected.userMessage = result.message || "";
          finishErr(rejected);
        }
      }

      window.addEventListener("message", onMessage);

      // Once the hidden iframe finishes loading the Apps Script response,
      // if no postMessage confirmation arrives within the grace window,
      // treat as unconfirmed (NEVER fake success!).
      var formSubmitted = false;
      iframe.addEventListener("load", function () {
        if (!formSubmitted || settled) return;
        // Ignore the browser's initial about:blank load before cross-origin navigation completes
        try {
          if (iframe.contentWindow && iframe.contentWindow.location && iframe.contentWindow.location.href === "about:blank") {
            return;
          }
        } catch (crossOriginErr) {
          // Expected SecurityError once iframe has navigated to Google Apps Script
        }
        if (loadGraceTimer) clearTimeout(loadGraceTimer);
        loadGraceTimer = setTimeout(function () {
          if (settled) return;
          var unconfirmed = new Error("Unconfirmed submission response");
          unconfirmed.code = "UNCONFIRMED";
          finishErr(unconfirmed);
        }, POST_LOAD_GRACE_MS);
      });

      overallTimer = setTimeout(function () {
        if (settled) return;
        var timeoutErr = new Error("Submission confirmation timed out");
        timeoutErr.code = "TIMEOUT";
        finishErr(timeoutErr);
      }, SUBMIT_TIMEOUT_MS);

      document.body.appendChild(iframe);
      document.body.appendChild(transportForm);

      formSubmitted = true;
      transportForm.submit();
    });
  }

  function bindEnquiryForm(form) {
    var isSubmitting = false;
    var submitBtn = form.querySelector('button[type="submit"]');

    // Sanitize mobile input to digits as user types
    if (form.elements.mobile) {
      form.elements.mobile.addEventListener("input", function () {
        var cleaned = this.value.replace(/\D/g, "").slice(0, 10);
        if (this.value !== cleaned) {
          this.value = cleaned;
        }
        if (this.classList.contains("is-invalid")) {
          setFieldError(form, "mobile", "");
        }
      });
    }

    // Clear individual field errors on change/input
    ["fullName", "city", "loanAmount", "propertyType", "employmentType", "monthlyIncome", "existingEmis", "consent"].forEach(
      function (name) {
        var el = form.elements[name];
        if (!el) return;
        var evt = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
        el.addEventListener(evt, function () {
          setFieldError(form, name, "");
        });
      }
    );

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSubmitting) return;
      clearStatus(form);

      // Honeypot spam protection
      var honeypot = form.elements.website_url;
      if (honeypot && honeypot.value && honeypot.value.trim() !== "") {
        showStatus(form, "error", msg("serverError"));
        return;
      }

      var validated = validateForm(form);
      if (!validated) return;

      // Duplicate submission guard
      if (isDuplicateSubmission(validated.mobile, validated.loanAmount)) {
        showStatus(form, "warning", msg("duplicateWarning"));
        return;
      }

      // Check Google Apps Script URL configuration
      var scriptUrl = window.SITE_CONFIG && window.SITE_CONFIG.appsScriptUrl;
      var isReady = window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.isConfigured(scriptUrl);

      if (!isReady) {
        showStatus(form, "warning", msg("unconfiguredWarning"));
        return;
      }

      // Warn if opened directly via file:// (origin 'null'); production must be tested via HTTPS/HTTP
      if (window.location.protocol === "file:") {
        showStatus(form, "warning", msg("fileProtocolWarning"));
        return;
      }

      // Prepare payload matching all 22 Google Sheets columns + per-submission confirmToken
      var attribution = window.ARYO_TRACKING ? window.ARYO_TRACKING.getAttribution() : {};
      var eventId = window.ARYO_TRACKING ? window.ARYO_TRACKING.generateEventId() : "AF-" + Date.now();
      var confirmToken = generateConfirmToken();
      var pageIdentifier = form.getAttribute("data-page-name") || window.location.pathname || "/";

      var payload = {
        name: validated.fullName,
        mobile: validated.mobile,
        city: validated.city,
        loanAmount: validated.loanAmount,
        propertyType: validated.propertyType,
        employment: validated.employmentType,
        monthlyIncome: validated.monthlyIncome,
        existingEmis: validated.existingEmis,
        consent: validated.consent,
        language: getLang() === "ta" ? "Tamil" : "English",
        page: pageIdentifier,
        utmSource: attribution.utm_source || "",
        utmMedium: attribution.utm_medium || "",
        utmCampaign: attribution.utm_campaign || "",
        utmContent: attribution.utm_content || "",
        utmTerm: attribution.utm_term || "",
        fbclid: attribution.fbclid || "",
        gclid: attribution.gclid || "",
        eventId: eventId,
        confirmToken: confirmToken,
        website_url: "" // Honeypot field expected blank by Apps Script
      };

      // Loading state
      isSubmitting = true;
      var originalBtnText = submitBtn ? submitBtn.textContent : msg("submitDefault");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("is-loading");
        submitBtn.textContent = msg("submitting");
      }

      submitViaHiddenFormPost(scriptUrl, payload)
        .then(function (result) {
          var confirmedEventId = (result && result.eventId) || eventId;
          recordSubmission(validated.mobile, validated.loanAmount, confirmedEventId);
          if (window.ARYO_TRACKING) {
            window.ARYO_TRACKING.trackLeadEvent(confirmedEventId);
          }
          showStatus(form, "success", msg("successRedirecting"));

          var basePrefix =
            window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.getBasePrefix
              ? window.ARYO_CONFIG_HELPERS.getBasePrefix()
              : "./";
          window.location.assign(basePrefix + "thank-you/");
        })
        .catch(function (err) {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove("is-loading");
            submitBtn.textContent = originalBtnText;
          }
          if (err && err.code === "SERVER_REJECTED") {
            showStatus(form, "error", err.userMessage || msg("serverError"));
          } else if (err && err.code === "TIMEOUT") {
            showStatus(form, "error", msg("timeoutError"));
          } else {
            showStatus(form, "error", msg("unconfirmedError"));
          }
        });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-enquiry-form]").forEach(bindEnquiryForm);
  });
})();
