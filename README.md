# 📂 Smart Google Drive Folder Copier

A standalone, web-based Google Apps Script tool that allows you to copy massive Google Drive folders without running into Google's 6-minute execution limits. It features a modern UI, live visual logging, and an intelligent batching system.

![UI Screenshot](https://via.placeholder.com/800x400.png?text=Smart+Folder+Copier+UI) ## ✨ Features
* **Bypasses 6-Minute Timeout:** Automatically stops and resumes batch jobs using a smart client-server loop.
* **Live Visual Logs:** See exactly which files are being copied, verified, or skipped in real-time.
* **Memory / Resume Function:** Remembers completed folders. If the script crashes or you close the tab, you can restart it, and it will skip already copied files.
* **Zero Server Costs:** Runs entirely inside your personal Google Apps Script environment.

---

## 🚀 How to Install & Use (For Non-Developers)

Since this script uses your personal Google Account to copy files, you must deploy it inside your own Google Drive. 

### Step 1: Create the Script
1. Go to [Google Apps Script Dashboard](https://script.google.com/) and click **"New Project"**.
2. Name the project (e.g., "Smart Folder Copier").
3. You will see a file named `Code.gs`. Delete the default code and **paste the contents of [`src/Code.ts`](src/Code.ts)** into it.
4. Click the **`+`** icon next to "Files", select **HTML**, and name it exactly `index` (it will become `index.html`).
5. **Paste the contents of [`src/index.html`](src/index.html)** into this file.
6. Click the 💾 **Save** icon.

### Step 2: Deploy the Web App (CRITICAL)
For the script to work flawlessly without mixing data with other users, you must deploy it securely:

1. Click the blue **"Deploy"** button at the top right and select **"New deployment"**.
2. Click the gear icon ⚙️ next to "Select type" and choose **"Web app"**.
3. Fill in the following settings exactly:
    * **Description:** Version 1
    * **Execute as:** **`Me (Your Email)`** ⚠️ *(Crucial: Do NOT change this)*
    * **Who has access:** **`Only myself`** ⚠️ *(Crucial: This keeps your copy process secure)*
4. Click **Deploy**.
5. Google will ask for permissions to access your Drive. Click **Authorize access**, choose your account, click **Advanced**, and then click **Go to Smart Folder Copier (unsafe)**.
6. Copy the generated **Web app URL**.

### Step 3: Start Copying!
1. Open the Web app URL you just copied in a new browser tab.
2. Paste your **Source Folder Link** and **Destination Folder Link**.
3. Click **START COPYING** and watch the live logs!

---

## 💻 For Developers (Using Clasp & TypeScript)

If you prefer deploying via command line:

1. Clone this repository.
2. Install clasp globally: `npm install -g @google/clasp`
3. Login to your Google account: `clasp login`
4. Create a new bound script: `clasp create --type webapp`
5. Push the code: `clasp push`
6. Deploy: `clasp deploy`

---

## ⚠️ Important Notes
* **Storage Quotas:** The copied files will consume your personal Google Drive storage space. Ensure your destination Drive has enough space before copying large folders.
* **Do Not Share The Link:** Because it is deployed as "Execute as: Me", anyone with the web app link would be copying files using *your* Drive quota. Keep the deployment access set to **"Only myself"**.
