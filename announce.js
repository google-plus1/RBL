// Posts a "we're live" message to your Discord channel.
// The webhook URL stays secret here (Netlify environment variable), never in the website.
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };

  const { DISCORD_WEBHOOK_URL, ADMIN_EMAIL, FIREBASE_API_KEY } = process.env;
  if (!DISCORD_WEBHOOK_URL || !ADMIN_EMAIL || !FIREBASE_API_KEY) {
    return { statusCode: 500, body: "Missing environment variables" };
  }

  // Only the admin may announce: check the Firebase login token they sent.
  const token = (event.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) return { statusCode: 401, body: "Not logged in" };
  const who = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token }) }
  );
  const info = await who.json();
  const email = info.users && info.users[0] && info.users[0].email;
  if (!who.ok || !email || email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return { statusCode: 403, body: "Not allowed" };
  }

  let body = {};
  try { body = JSON.parse(event.body || "{}"); } catch (e) {}
  const title = String(body.title || "Live now").slice(0, 200);
  const link = String(body.link || "");
  if (!/^https:\/\//.test(link)) return { statusCode: 400, body: "Bad link" };

  const payload = {
    content: body.ping ? "@everyone" : undefined,
    allowed_mentions: { parse: body.ping ? ["everyone"] : [] },
    embeds: [{
      title: "🔴 We're live: " + title,
      description: "Watch now on our website.",
      url: link,
      color: 0xf4ff1c
    }]
  };
  const res = await fetch(DISCORD_WEBHOOK_URL, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
  return { statusCode: res.ok ? 200 : 502, body: res.ok ? "ok" : "Discord error " + res.status };
};
