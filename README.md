# Ragdoll Baller League

A static website (one `index.html`) using Firebase Firestore and Authentication.
Everything you add in the admin page is saved to Firebase, so every visitor sees it.

## Files

- `index.html` – the whole website
- `firestore.rules` – Firestore security rules (copy into the Firebase console)
- `netlify.toml` – tells Netlify to publish the repo root
- `README.md` – this file

## Setup

1. **Firebase console** → project `rbls-d81b5`
   - Authentication → Sign-in method → enable **Email/Password**
   - Authentication → Users → **Add user** (this is your admin login)
   - Authentication → Settings → Authorized domains → add your Netlify domain
   - Firestore Database → **Create database**
   - Firestore → Rules → paste `firestore.rules`, replace `YOUR_ADMIN_EMAIL@example.com` with your admin email, **Publish**
2. **GitHub** → create a repository and upload these files.
3. **Netlify** → Add new site → Import from Git → pick the repository. No build command is needed.
4. Open the site, click **Log in** (top right), and sign in with your admin account.

## Using the admin page

- **Site:** name, season, table note, rules text
- **Posts:** title, text, optional image
- **Teams:** add, rename, extra points (EP), logo upload, remove
- **Players:** add players and enter goals, assists, shots on target, shots saved
- **Fixtures:** "Generate fixtures" makes every team play every other team, or add single matches by hand
- **Results:** type the scores and the table updates itself

## Notes

- Do not open `index.html` straight from your computer. Firebase needs an https address, so use your Netlify link.
- The Firebase config in `index.html` is meant to be public. The security rules are what protect your data, so keep your admin email in them.

## Moderators

- In the admin page, open **Moderator accounts**, enter an email and password, and click **Create**.
- Give the moderator the site link, their email and password. On the first login they choose a username; every later login shows "Hey, (username)" and a Continue button.
- Moderators can add and edit posts, and manage teams, players, fixtures, results, logos and extra points. They cannot delete posts, change site text, rules or page titles, or manage moderators. `firestore.rules` enforces this, so republish the rules after updating them.
- Before creating the first moderator, make at least one change as admin (for example add a team) so the league document exists.
- Removing a moderator in the admin page ends their access. You can also delete their account under Authentication > Users.

## Moderators without email, partners, likes and views

- Moderators log in with a **username and password** (no real email). The site turns the username into a hidden address ending in `@rbl.local`. Admins still log in with their email.
- Moderators can publish a new post only once every 5 minutes. The Firebase rules enforce this, not just the page.
- Likes and views need no login. Each browser counts once per post, but this is not tamper-proof, since anyone can send requests to your public Firebase project. The rules only allow +1 view or +1/-1 like per request.
- Partners are managed by the admin under **Partners** in the admin page and shown on the Partners page.
- Put your icon in the repository root as `favicon.ico`. If it has another file name, change the `<link rel="icon">` line in `index.html`.
- Republish `firestore.rules` after every update.

## Live page

The site has a **Live** page. In the admin page, open **Live stream**, paste your stream link and a title, and click **Go live**. The Live page shows the player, the home page shows a red "Live now" bar, and the Live menu link gets a blinking red dot. **End stream** turns it all off.

**Supported stream links**
- A YouTube live link (`youtube.com/watch?v=...`, `youtube.com/live/...` or `youtu.be/...`)
- A Twitch channel link (`twitch.tv/yourchannel`)
- A direct HLS link ending in `.m3u8` from your own streaming server (Owncast, MediaMTX, Cloudflare Stream, Mux and similar)

Netlify cannot receive an OBS stream itself. In OBS, stream to YouTube or Twitch (free), or to your own streaming server, and paste the matching viewer link into the admin page.

**Discord announcements**
1. In Discord: channel settings > Integrations > Webhooks > New Webhook > copy the webhook URL.
2. In the admin page, paste it into the webhook box under **Live stream** and click **Save webhook**. You only do this once.
3. Keep **Announce on Discord** ticked and click **Go live**. A "We're live" message with a link to your site is posted. **Announce again** reposts it. **Ping @everyone** is off by default.

The webhook link is stored in Firestore under `secrets`, which only the admin account can read, so visitors and moderators cannot see it. No Netlify function is needed, so drag and drop on Netlify works.

Republish `firestore.rules` so the `live` and `secrets` collections are allowed.

## Team draw

Open **Draw** in the menu. Logged in as admin, you get the draw controls on that page:
- Choose **Matchups** (teams are paired against each other) or **Groups**, then click **Start draw**.
- Click **Draw next team** for each card, or **Auto draw** to run the whole draw by itself. Each card shuffles, flips to show the team name, and flies into its slot.
- **Add matchups as fixtures** puts the paired matches into the league fixtures for the matchday number you set.
- **Voice** reads each result aloud using your browser's built-in text-to-speech. It must be switched on with a click first. **Read results** reads out everything drawn so far.

Everyone who opens the Draw page sees the draw happen live. For streaming, add a browser source in OBS with the link `https://your-site/#stage` (the draw only, with no menus), and control it from the Draw page in another browser tab. The voice runs in the browser where it is switched on, so use your own browser's voice and capture your computer's audio in OBS.

Republish `firestore.rules` so the `draw` collection is allowed.

## Spin the wheel

Open **Wheel** in the menu. Logged in as admin, the controls are on that page:
- Set the number of minutes and click **Schedule spin**, or click **Start in 10 seconds**. The page then shows a big countdown, and the home page shows a "Wheel spin in ..." bar for everyone.
- When the countdown reaches zero the wheel spins by itself, one team at a time: the first spin picks a home team, the next picks its opponent, and so on until everyone is matched. If the number of teams is odd, the last team gets a bye. Everyone who has the page open sees the same spins.
- **Add matchups as fixtures** (after the draw is complete) adds the pairings to the league fixtures for the matchday you set.
- **Voice** reads out each result. Switch it on with a click first.
- For OBS use `https://your-site/#wheelstage` as a browser source, and control it from the Wheel page in another browser tab.

Things to know: the result is decided when you schedule the spin, and the spins are timed from the clocks on each device, so very wrong device clocks can be a few seconds off. Anyone who knows how to read your Firebase database could see the result before the spin.

Republish `firestore.rules` so the `wheel` collection is allowed.
