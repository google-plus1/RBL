# RBL Live – Discord Activity

A small app that runs **inside a Discord voice channel** and plays your live stream for everyone in the call.
It reads the live status (on/off, title, link) from your website, so **Go live / End stream** in your admin page controls it.

## What you need

1. A **Discord application** (free): https://discord.com/developers/applications > New Application.
2. A **direct HLS stream** (a link ending in `.m3u8`) from a streaming server you control, such as Owncast or MediaMTX.
   YouTube and Twitch links will not play inside Discord. Inside an Activity all traffic goes through Discord's proxy, and WebRTC is not supported.
3. A second Netlify site (free) to host this app.

## Setup

1. **Developer Portal > your app > Activities**: enable Activities.
2. **Activities > URL Mappings** (prefix > target, without `https://`):

   | Prefix | Target |
   |---|---|
   | `/` | your Activity site, for example `rbl-live.netlify.app` |
   | `/fs` | `firestore.googleapis.com` |
   | `/hls` | your stream host, for example `stream.example.com` |

3. **Netlify**: add a new site from your GitHub repository, set **Base directory** to `activity`, and add environment variables:
   - `VITE_DISCORD_CLIENT_ID` = your Application ID
   - `VITE_HLS_HOST` = your stream host, for example `stream.example.com` (no `https://`)
4. Add the app to your server (Developer Portal > Installation), join a voice channel, and open the **App Launcher** (rocket icon). Pick **RBL Live**.
5. In your website's admin page, paste the `.m3u8` link and click **Go live**. The Activity shows the stream within about 10 seconds. If the sound is off, tap **Tap to unmute**.

## Notes

- Your Firestore rules already allow public reads of `live/main`, so nothing else is needed on the Firebase side.
- The stream link on the site must be on the same host you set in `VITE_HLS_HOST`.
- Whether Activities can be launched in **Stage** channels is not confirmed. Test it in your own server first. Voice channels are the documented place.
- While your app is only in your own server it works for testing. Making it available to other servers is a separate Discord review step.

## Local build check

```
cp .env.example .env   # fill in the two values
npm install
npm run build
```
