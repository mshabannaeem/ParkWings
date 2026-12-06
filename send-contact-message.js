const CONTACT_INBOX = "info@parkwings.co.uk";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT = new Map();
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_PER_WINDOW = 5;

function respond(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function takeRateLimit(ip, now) {
  const record = RATE_LIMIT.get(ip);
  if (!record || now - record.startedAt >= RATE_WINDOW_MS) {
    RATE_LIMIT.set(ip, { startedAt: now, count: 1 });
    if (RATE_LIMIT.size > 5000) {
      RATE_LIMIT.delete(RATE_LIMIT.keys().next().value);
    }
    return true;
  }
  if (record.count >= RATE_LIMIT_PER_WINDOW) return false;
  record.count += 1;
  return true;
}

module.exports = async function sendParkWingsContactMessage(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Method not allowed." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !sender) {
    return respond(res, 503, { error: "Email delivery is not configured yet." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim().replace(/[\r\n]+/g, " ") : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const valid = name.length > 0 && name.length <= 120
    && email.length <= 254 && EMAIL_PATTERN.test(email)
    && subject.length > 0 && subject.length <= 180
    && message.length > 0 && message.length <= 5000;
  if (!valid) {
    return respond(res, 400, { error: "Enter a valid email address and complete all contact fields." });
  }

  const forwardedFor = req.headers && req.headers["x-forwarded-for"];
  const ip = (typeof forwardedFor === "string" ? forwardedFor.split(",")[0] : "")
    || (req.socket && req.socket.remoteAddress)
    || "unknown";
  if (!takeRateLimit(ip.trim(), Date.now())) {
    return respond(res, 429, { error: "Too many messages. Please try again later." });
  }

  const safe = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    subject: escapeHtml(subject),
    message: escapeHtml(message)
  };
  const text = [
    "New message from the ParkWings contact form.",
    "",
    "Name: " + name,
    "Email: " + email,
    "Subject: " + subject,
    "",
    message
  ].join("\n");
  const html = [
    "<div style=\"font-family:Arial,sans-serif;color:#14245b;line-height:1.6\">",
    "<h1 style=\"font-size:24px\">New ParkWings contact message</h1>",
    "<p><strong>Name:</strong> " + safe.name + "</p>",
    "<p><strong>Email:</strong> " + safe.email + "</p>",
    "<p><strong>Subject:</strong> " + safe.subject + "</p>",
    "<h2 style=\"font-size:18px\">Message</h2>",
    "<pre style=\"font-family:Arial,sans-serif;white-space:pre-wrap\">" + safe.message + "</pre>",
    "</div>"
  ].join("");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: sender,
        to: [CONTACT_INBOX],
        reply_to: email,
        subject: "[ParkWings Contact] " + subject,
        text,
        html
      })
    });
    if (!response.ok) {
      console.error("Resend rejected a contact message with status", response.status);
      return respond(res, 502, { error: "Your message could not be sent. Please try again." });
    }
    return respond(res, 200, { sent: true });
  } catch (error) {
    console.error("Resend contact message request failed:", error instanceof Error ? error.message : "Unknown error");
    return respond(res, 502, { error: "Your message could not be sent. Please try again." });
  }
};
