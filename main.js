import { DiscordSDK } from "@discord/embedded-app-sdk";
import Hls from "hls.js";

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID;
const HLS_HOST = (import.meta.env.VITE_HLS_HOST || "").trim();
const $ = (s) => document.querySelector(s);
const stage = $("#stage"), video = $("#v");
let current = "", hls = null;

// Inside Discord every request goes through Discord's proxy. Your URL mappings decide where it ends up:
//   /fs  -> firestore.googleapis.com   (reads the live status from your website's database)
//   /hls -> your HLS stream host       (the video itself)
const LIVE_DOC = "/fs/v1/projects/rbls-d81b5/databases/(default)/documents/live/main";

function show(live, text) {
  stage.classList.toggle("live", live);
  if (text) $("#msg").textContent = text;
}

// Turn the stream link saved on the website into a proxied path, if it is on the mapped host.
function toProxy(link) {
  try {
    const u = new URL(link);
    if (HLS_HOST && u.host === HLS_HOST && /\.m3u8$/i.test(u.pathname)) return "/hls" + u.pathname + u.search;
  } catch (e) {}
  return null;
}

async function getLive() {
  const r = await fetch(LIVE_DOC);
  if (r.status === 404) return { on: false };
  if (!r.ok) throw new Error("HTTP " + r.status);
  const f = (await r.json()).fields || {};
  return { on: !!(f.on && f.on.booleanValue), title: (f.title && f.title.stringValue) || "", url: (f.url && f.url.stringValue) || "" };
}

function stop() {
  if (hls) { hls.destroy(); hls = null; }
  video.removeAttribute("src");
  video.load();
  current = "";
}

function play(src) {
  if (hls) { hls.destroy(); hls = null; }
  if (Hls.isSupported()) {
    hls = new Hls({ lowLatencyMode: true });
    hls.loadSource(src);
    hls.attachMedia(video);
    hls.on(Hls.Events.ERROR, (_e, d) => {
      if (d.fatal) { show(false, "Stream problem. Retrying..."); stop(); }
    });
  } else {
    video.src = src;
  }
  video.play().catch(() => {});
}

async function tick() {
  try {
    const live = await getLive();
    $("#title").textContent = live.on ? live.title : "";
    if (!live.on || !live.url) { stop(); show(false, "We are not live right now. This page updates by itself."); return; }
    const src = toProxy(live.url);
    if (!src) { stop(); show(false, "This stream link cannot be played inside Discord. It needs to be a direct .m3u8 link on your mapped stream host."); return; }
    if (src !== current) { current = src; play(src); }
    stage.classList.toggle("muted", video.muted);
    show(true);
  } catch (e) {
    show(false, "Cannot reach the site right now. Retrying...");
  }
}

$("#un").onclick = () => { video.muted = false; stage.classList.remove("muted"); video.play().catch(() => {}); };

(async () => {
  // Outside Discord (for example a local preview) the SDK cannot connect, so do not block on it.
  try { await new DiscordSDK(CLIENT_ID).ready(); } catch (e) {}
  tick();
  setInterval(tick, 10000);
})();
