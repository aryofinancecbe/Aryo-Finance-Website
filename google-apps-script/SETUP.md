# Google Sheets & Apps Script Setup Guide – Aryo Finance

Follow these steps using the official Aryo Finance Google account to connect the website enquiry forms (Home, `/lap/`, and `/contact/`) directly to Google Sheets with zero custom backend server.

---

## Step 1: Create the Google Sheet
1. Sign in to [Google Sheets](https://sheets.google.com) with the authorized Aryo Finance Google account.
2. Create a new blank spreadsheet and name it: **Aryo Finance – Website Enquiries**.
3. Rename the first tab at the bottom from `Sheet1` to **`Enquiries`**.
4. *(Optional)* Restrict sharing permissions strictly to authorized Aryo Finance staff — never make this sheet public.

## Step 2: Open Apps Script
1. Inside the spreadsheet, click **Extensions → Apps Script** in the top menu.
2. Delete any default `function myFunction() {}` placeholder code in `Code.gs`.

## Step 3: Paste `Code.gs`
1. Open [Code.gs](./Code.gs) from this project.
2. Copy the entire contents and paste it into the Apps Script editor.
3. Click the **Save** icon (or press `Ctrl + S`) and name the project **Aryo Finance Enquiry Handler**.

## Step 4: Deploy as a Web App
1. Click **Deploy → New deployment** (top-right button).
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Fill in the deployment settings:
   - **Description:** `Aryo Finance Enquiry Form v1`
   - **Execute as:** **Me** (the authorized Google account that owns the Sheet)
   - **Who has access:** **Anyone** *(required so visitors on the public website can submit enquiries without signing in to Google — this does NOT make your Sheet public)*
4. Click **Deploy**.

## Step 5: Grant Required Permissions
1. When prompted, click **Authorize access**.
2. Select your Aryo Finance Google account.
3. If Google displays an "App isn't verified" notice for your own internal script, click **Advanced → Go to Aryo Finance Enquiry Handler (unsafe) → Allow**.

## Step 6: Copy the Deployment Web App URL
1. After deployment completes, copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).
2. *(Quick check)* Open that URL in a browser tab — it should display:
   ```json
   {"status":"ok","service":"Aryo Finance Enquiry Web App","message":"Endpoint is active. Submit enquiries via HTTP POST."}
   ```

## Step 7: Add the URL to `js/config.js`
1. Open `js/config.js` in this website repository.
2. Replace `"[GOOGLE APPS SCRIPT WEB APP URL]"` in `SITE_CONFIG.appsScriptUrl` with your copied Web app URL:
   ```js
   appsScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
   ```
3. Redeploy the site to Netlify.

## Step 8: Test a Live Submission
1. Open the deployed website (`/` and `/lap/`) and submit a test enquiry with a valid 10-digit mobile number starting with 6, 7, 8, or 9.
2. Verify:
   - The submit button shows a loading state and prevents double clicks.
   - The browser redirects to `/thank-you/` with an `Enquiry Reference ID`.
   - A new row appears automatically in the **Enquiries** tab with IST timestamp, all 22 columns populated, and `Status` set to **New** (with dropdown options: `New`, `Called`, `Docs received`, `Sanctioned`, `Disbursed`, `Not eligible`).
3. Delete your test row after confirming everything works.

---

## Security Reminder
- Never store Aadhaar numbers, PAN numbers, bank statements, or property deeds in this Google Sheet.
- Keep spreadsheet access restricted to authorized Aryo Finance staff only and enable 2-Step Verification on the Google account.
- **Updating `Code.gs` while keeping the exact same Web App URL:** Open Apps Script → paste the updated `Code.gs` → click **Save** → click **Deploy → Manage deployments** → click the **Edit (pencil)** icon → select **Version: New version** → click **Deploy**. Your existing `/exec` URL in `js/config.js` remains unchanged!
- **Testing Requirement:** Always test live submissions from your deployed **HTTPS** URL (Netlify) or `http://localhost` — never via `file://` (`origin 'null'`).
