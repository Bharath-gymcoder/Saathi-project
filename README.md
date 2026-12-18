# Saathi: Elderly Companion & Wellness Check-In App

Project 48. A web app that lets family members and volunteers schedule, log and follow
wellness check-ins for elderly people who live alone.

## Run it in VS Code

1. Unzip the folder and open it in VS Code (File > Open Folder).
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` and choose **Open with Live Server**.

You can also just double-click `index.html`. No install or build step is needed.
An internet connection is only used to load the Google Fonts.

## Set up Google sign-in

Saathi uses "Sign in with Google" (Google Identity Services). You need your own free
Client ID. Until you add one, the login screen offers **demo mode** instead.

1. Go to https://console.cloud.google.com and create a project (any name).
2. Open **APIs & Services > OAuth consent screen**. Choose **External**, fill in the app
   name (Saathi) and your email, and save.
3. While the app is in **Testing**, only Gmail accounts you list under **Test users** can
   sign in. Add your own Gmail and your HOD's Gmail here.
4. Open **APIs & Services > Credentials > Create credentials > OAuth client ID**.
   Choose **Web application**.
5. Under **Authorized JavaScript origins** add both:
   - `http://localhost:5500`
   - `http://127.0.0.1:5500`

   (5500 is the Live Server default. If VS Code shows a different port, add that one.)
   You do not need a redirect URI or the client secret.
6. Copy the **Client ID** and paste it into `js/config.js`:
   ```js
   GOOGLE_CLIENT_ID: '1234567890-abcdef.apps.googleusercontent.com',
   ```
7. Reload the page from Live Server. The Google button appears on the login screen.

Google sign-in does not work when you double-click `index.html` (a `file://` page has no
origin). Always open it through Live Server or another local web server.

Optional: put Gmail addresses in `ALLOWED_EMAILS` in `js/config.js` to let only those
accounts in.

### What sign-in does here

- Shows the signed-in name and photo in the top bar, with a Sign out button.
- Gives every Google account its own workspace (sample data and changes are kept per
  account, in this browser).
- Keeps you signed in for 7 days on the same browser.

This is a front-end prototype. The app checks the token's audience, issuer and expiry,
but a browser alone cannot prove a token is genuine. A production version sends the token
to a server that verifies it (for example with Google's `google-auth-library` in Node.js)
and keeps the data in a database.

## Folder structure

```
Saathi-project/
  index.html     page shell
  css/styles.css all styling, light and dark themes
  js/config.js   Google Client ID and optional allowed emails
  js/app.js      sign-in, data, logic, views and charts
  README.md      this file
```

## Features

- Sign in with Google (Gmail), with demo mode until a Client ID is added
- Landing page with problem statement, system diagram, alert rules and future scope
- Caregiver dashboard: status per elder, wellness score, alerts, 7-day chart
- Schedule check-ins (once, daily, weekly) and assign them to a volunteer
- Log a check-in: mood, pain, medicines, meals, sleep, follow-up flag, note
- Elder profiles with 14-day mood and pain charts and history
- Volunteer list, weekly report and CSV export
- Senior view: large buttons, text size control, medicine ticks, confirmed SOS button

## How it works

- Pages are switched with the URL hash (`#dashboard`, `#schedule`, `#elder-e1`, ...).
- Data is kept in the browser's `localStorage` under the key `saathi.v1`.
  The "Reset demo data" button in the footer restores the sample data.
- Charts are drawn as SVG from the data. No libraries are used.

### Alert rules

| Rule | Triggers when | Severity |
| --- | --- | --- |
| Missed check-in | A scheduled check-in is 30 minutes late with no log | High |
| Low mood | Mood of 1 or 2 out of 5 in the latest check-in | High |
| High pain | Pain of 7 or more out of 10 | High |
| Medicines missed | Latest check-in says medicines were not taken | Medium |
| Follow-up flag | Caregiver ticks "needs follow-up" | Medium |
| SOS | Elder presses and confirms "I need help now" | Critical |

### Wellness score

Mood 40 points, pain 20, medicines 15, meals 15, sleep 10. Skipped answers are left out
and the score is worked out from the points that were answered.
Green is 75 and above, amber 55 to 74, red below 55.

## Where to improve next

- Replace `localStorage` with a database (Node.js + Express + MongoDB or PostgreSQL)
- Send SMS or WhatsApp alerts through a messaging API
- Add login with separate family and volunteer accounts
- Voice check-ins in Kannada, Hindi and Tamil

## Notes

All people, phone numbers and figures in the demo are sample data.
Population statistics on the landing page: UNFPA, India Ageing Report 2023.
