/**
 * Aryo Finance – Google Apps Script Web App for Enquiry Submissions
 * ==================================================================
 * Receives standard HTML Form POST (CORS-free, no preflight) or JSON POST
 * requests from the Aryo Finance static website, validates all required
 * fields, applies honeypot spam & formula-injection protection, appends
 * each genuine enquiry to the private "Enquiries" Google Sheet, and
 * returns a verified confirmation (via postMessage for hidden-iframe form
 * submissions, or JSON for direct POST clients).
 *
 * Security:
 * - Never exposes Google Sheet rows or PII in any response.
 * - Keep the Google Sheet private (restricted to authorized staff only).
 *
 * Updating existing deployment while keeping the EXACT same Web App URL:
 * Apps Script -> Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy
 */

var SHEET_NAME = "Enquiries";

var HEADERS = [
  "Timestamp (IST)",
  "Name",
  "Mobile",
  "City",
  "Loan Amount",
  "Property Type",
  "Employment",
  "Monthly Income",
  "Existing EMIs",
  "Consent",
  "Language",
  "Page",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "UTM Content",
  "UTM Term",
  "fbclid",
  "gclid",
  "Event ID",
  "Status",
  "Notes"
];

var STATUS_OPTIONS = [
  "New",
  "Called",
  "Docs received",
  "Sanctioned",
  "Disbursed",
  "Not eligible"
];

var ALLOWED_LOAN_AMOUNTS = [
  "₹2 to 5 lakh",
  "₹5 to 10 lakh",
  "₹10 to 15 lakh",
  "₹15 to 20 lakh"
];

var ALLOWED_PROPERTIES = [
  "House / Flat",
  "Shop / Commercial",
  "Plot"
];

var ALLOWED_EMPLOYMENT = [
  "Salaried",
  "Self-employed / Business owner"
];

var ALLOWED_INCOME = [
  "Below ₹25,000",
  "₹25,000 to ₹50,000",
  "₹50,000 to ₹1 lakh",
  "Above ₹1 lakh"
];

var ALLOWED_EMIS = [
  "None",
  "Below ₹10,000",
  "₹10,000 to ₹25,000",
  "₹25,000 to ₹50,000",
  "Above ₹50,000"
];

/**
 * Health-check endpoint (does NOT expose any spreadsheet data).
 */
function doGet() {
  return buildJsonResponse({
    status: "ok",
    service: "Aryo Finance Enquiry Web App",
    message: "Endpoint is active. Submit enquiries via HTTP POST."
  });
}

/**
 * Main POST handler supporting:
 * 1) Standard HTML Form POST (enctype="application/x-www-form-urlencoded",
 *    payload field + responseMode="postMessage") -> Zero CORS / Zero Preflight
 * 2) Direct JSON POST (e.postData.contents) -> JSON response
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var responseMode = (e && e.parameter && e.parameter.responseMode) || "json";
  var requestEventId = cleanText(e && e.parameter && e.parameter.eventId, 60);
  var requestConfirmToken = cleanText(e && e.parameter && e.parameter.confirmToken, 80);

  try {
    lock.waitLock(10000);

    var data = extractRequestData(e);
    if (!data) {
      return buildResponse(responseMode, {
        status: "error",
        eventId: requestEventId,
        confirmToken: requestConfirmToken,
        message: "Empty or invalid enquiry payload."
      });
    }

    if (data.responseMode && responseMode === "json") {
      responseMode = cleanText(data.responseMode, 30);
    }
    if (data.eventId) requestEventId = cleanText(data.eventId, 60);
    if (data.confirmToken) requestConfirmToken = cleanText(data.confirmToken, 80);

    // 1. Honeypot spam protection
    if (data.website_url && String(data.website_url).trim() !== "") {
      return buildResponse(responseMode, {
        status: "error",
        eventId: requestEventId,
        confirmToken: requestConfirmToken,
        message: "Spam submission rejected."
      });
    }

    // 2. Validate required fields
    var name = cleanText(data.name, 120);
    var mobile = String(data.mobile || "").replace(/\D/g, "");
    var city = cleanText(data.city, 120);
    var loanAmount = cleanText(data.loanAmount, 60);
    var propertyType = cleanText(data.propertyType, 60);
    var employment = cleanText(data.employment, 80);
    var monthlyIncome = cleanText(data.monthlyIncome, 60);
    var existingEmis = cleanText(data.existingEmis, 60);
    var consent = cleanText(data.consent, 10);

    if (!name || name.length < 2) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Valid full name is required." });
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Valid 10-digit Indian mobile number is required." });
    }
    if (!city || city.length < 2) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "City or area is required." });
    }
    if (ALLOWED_LOAN_AMOUNTS.indexOf(loanAmount) === -1) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Invalid loan amount selection." });
    }
    if (ALLOWED_PROPERTIES.indexOf(propertyType) === -1) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Invalid property type selection." });
    }
    if (ALLOWED_EMPLOYMENT.indexOf(employment) === -1) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Invalid employment type selection." });
    }
    if (ALLOWED_INCOME.indexOf(monthlyIncome) === -1) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Invalid monthly income selection." });
    }
    if (ALLOWED_EMIS.indexOf(existingEmis) === -1) {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Invalid existing EMIs selection." });
    }
    if (consent !== "Yes") {
      return buildResponse(responseMode, { status: "error", eventId: requestEventId, confirmToken: requestConfirmToken, message: "Explicit customer consent is required." });
    }

    // 3. Prepare sheet & ensure headers exist
    var sheet = getOrCreateEnquiriesSheet();

    // 4. Server-side duplicate throttle (same mobile within last 2 minutes)
    if (isRecentDuplicate(sheet, mobile)) {
      return buildResponse(responseMode, {
        status: "error",
        eventId: requestEventId,
        confirmToken: requestConfirmToken,
        message: "Duplicate enquiry detected for this mobile number. Please wait before retrying."
      });
    }

    var timestampIst = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    var eventId = requestEventId || ("AF-" + new Date().getTime());

    var row = [
      timestampIst,
      sanitizeCell(name),
      "'" + mobile,
      sanitizeCell(city),
      loanAmount,
      propertyType,
      employment,
      monthlyIncome,
      existingEmis,
      "Yes",
      cleanText(data.language, 20) || "English",
      sanitizeCell(cleanText(data.page, 120) || "/"),
      sanitizeCell(cleanText(data.utmSource, 120)),
      sanitizeCell(cleanText(data.utmMedium, 120)),
      sanitizeCell(cleanText(data.utmCampaign, 120)),
      sanitizeCell(cleanText(data.utmContent, 120)),
      sanitizeCell(cleanText(data.utmTerm, 120)),
      sanitizeCell(cleanText(data.fbclid, 160)),
      sanitizeCell(cleanText(data.gclid, 160)),
      sanitizeCell(eventId),
      "New",
      ""
    ];

    sheet.appendRow(row);
    var newRowIndex = sheet.getLastRow();

    // Apply Status dropdown validation on the newly added row
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(STATUS_OPTIONS, true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(newRowIndex, 21).setDataValidation(statusRule);

    return buildResponse(responseMode, {
      status: "success",
      eventId: eventId,
      confirmToken: requestConfirmToken,
      timestamp: timestampIst
    });
  } catch (err) {
    return buildResponse(responseMode, {
      status: "error",
      eventId: requestEventId,
      confirmToken: requestConfirmToken,
      message: "Internal error saving enquiry."
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (e2) {}
  }
}

/**
 * Extracts enquiry data from either:
 * - Standard HTML form POST (e.parameter.payload JSON or direct e.parameter fields)
 * - Raw JSON POST body (e.postData.contents)
 */
function extractRequestData(e) {
  if (!e) return null;

  if (e.parameter && e.parameter.payload) {
    try {
      return JSON.parse(e.parameter.payload);
    } catch (err1) {
      return null;
    }
  }

  if (e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (err2) {
      // Fall through to check URL-encoded individual form parameters
    }
  }

  if (e.parameter && (e.parameter.name || e.parameter.mobile)) {
    return e.parameter;
  }

  return null;
}

/**
 * Gets or initializes the Enquiries sheet with all 22 columns.
 */
function getOrCreateEnquiriesSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0B3C5D");
    headerRange.setFontColor("#FFFFFF");
  }
  return sheet;
}

/**
 * Checks last 20 rows for the same mobile submitted within the past 2 minutes.
 */
function isRecentDuplicate(sheet, mobile) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;
  var startRow = Math.max(2, lastRow - 19);
  var numRows = lastRow - startRow + 1;
  var values = sheet.getRange(startRow, 1, numRows, 3).getValues();
  var nowMs = new Date().getTime();

  for (var i = values.length - 1; i >= 0; i--) {
    var rowMobile = String(values[i][2] || "").replace(/\D/g, "");
    if (rowMobile === mobile) {
      var ts = values[i][0];
      var rowMs = ts instanceof Date ? ts.getTime() : Date.parse(String(ts).replace(" ", "T") + "+05:30");
      if (!isNaN(rowMs) && nowMs - rowMs < 120000) {
        return true;
      }
    }
  }
  return false;
}

function cleanText(val, maxLen) {
  return String(val || "").trim().slice(0, maxLen || 150);
}

/**
 * Prevents spreadsheet formula injection if user input starts with =, +, -, or @.
 */
function sanitizeCell(val) {
  var str = String(val || "");
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function buildResponse(responseMode, obj) {
  if (responseMode === "postMessage") {
    return buildPostMessageResponse(obj);
  }
  return buildJsonResponse(obj);
}

function buildJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Returns a minimal confirmation HTML document for hidden-iframe form POSTs.
 * IMPORTANT: Google Apps Script HtmlService runs user HTML inside TWO nested
 * Google iframes (script.google.com -> sandboxFrame -> userHtmlFrame).
 * Calling only window.parent.postMessage() delivers the message to Google's
 * sandboxFrame and drops it! Walking ancestor frames up to window.top ensures
 * the host website (e.g. Vercel / Netlify) receives the verified confirmation.
 * Never exposes any Google Sheet data.
 */
function buildPostMessageResponse(obj) {
  var safeJson = JSON.stringify({
    source: "aryo-finance-enquiry",
    result: {
      status: obj.status || "error",
      eventId: obj.eventId || "",
      confirmToken: obj.confirmToken || "",
      timestamp: obj.timestamp || "",
      message: obj.message || ""
    }
  })
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\//g, "\\/");

  var html =
    "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"></head><body>" +
    "<script>" +
    "(function(){" +
    "var d=" + safeJson + ";" +
    "function notify(){" +
    "var w=window.parent,hops=0;" +
    "while(w&&w!==window&&hops<8){" +
    "try{w.postMessage(d,\"*\");}catch(e){}" +
    "try{if(w===window.top)break;w=w.parent;}catch(e){break;}" +
    "hops++;" +
    "}" +
    "try{if(window.top&&window.top!==window)window.top.postMessage(d,\"*\");}catch(e){}" +
    "}" +
    "notify();" +
    "setTimeout(notify,150);" +
    "setTimeout(notify,600);" +
    "})();" +
    "</script>" +
    "</body></html>";

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
