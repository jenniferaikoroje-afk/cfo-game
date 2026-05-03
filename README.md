# How to Put Your Game Online

Total time: about 20 minutes. No coding required.

You will use two free websites:
1. **GitHub** — stores your game files
2. **Vercel** — turns those files into a live website

---

## BEFORE YOU START

Find `cfo-next-gen.zip` on your computer. Double-click it. A folder appears called `cfo-next-gen`.

Open this folder. You should see exactly these items inside:
- A folder called `app`
- A folder called `components`
- A file called `next.config.js`
- A file called `package.json`
- This README file

---

## PART 1: PUT YOUR FILES ON GITHUB

### Step 1: GitHub account
Go to **github.com**. Sign up if you don't have an account. Verify your email.

### Step 2: New repository
Click the **"+"** in the top right, then **"New repository"**.

- Name: `cfo-next-gen`
- Set to **Public**
- DO NOT check any of the "Initialize" boxes (no README, no .gitignore, no license)
- Click green **"Create repository"** button

### Step 3: Upload files
On the empty repo page, find the link **"uploading an existing file"** and click it.

In Finder, open the unzipped `cfo-next-gen` folder. Press **Cmd+A** to select everything inside. Drag those items into the GitHub upload box.

**CRITICAL:** Drag the *contents* of the folder (`app`, `components`, `package.json`, etc.), NOT the outer `cfo-next-gen` folder itself.

After dragging, scroll down and click green **"Commit changes"** button.

### Step 4: Verify
Your repo should now show these files at the top level:
- `app` (folder)
- `components` (folder)
- `next.config.js`
- `package.json`
- `README.md`

If you see a single folder called `cfo-next-gen` instead, you uploaded wrong. Click into it, delete everything, and redo Step 3.

---

## PART 2: DEPLOY ON VERCEL

### Step 5: Vercel account
Go to **vercel.com**. Click "Sign Up" in top right. Click **"Continue with GitHub"**. Click **"Authorize Vercel"**.

If asked about a plan, choose **Hobby** (free).

### Step 6: Import repo
On Vercel dashboard, click **"Add New..."** then **"Project"**.

Find your `cfo-next-gen` repo in the list. Click **"Import"** next to it.

(If you don't see it, click "Adjust GitHub App Permissions" and grant access.)

### Step 7: Deploy
Configuration page appears. **Don't change anything.**

Just click the **"Deploy"** button at the bottom.

Wait ~2 minutes.

### Step 8: Done
You'll see "Congratulations!" with a preview. Click **"Continue to Dashboard"**, then **"Visit"**.

You now have a live URL like `cfo-next-gen-abc123.vercel.app`.

---

## IF SOMETHING GOES WRONG

**Build failed (red error)**
1. Click on the failed deployment in Vercel
2. Scroll the build logs to find the line starting with `Error:`
3. Send a screenshot

99% of the time it's because file structure is wrong. Verify Step 4 above.

**Site loads but page is blank**
Open in incognito/private window. If still blank, check browser console (right-click > Inspect > Console tab).

---

## UPDATING LATER

Edit any file directly on GitHub:
1. Click the file in your repo
2. Click pencil icon (top right)
3. Edit
4. Click "Commit changes"

Vercel auto-redeploys in 30 seconds.
