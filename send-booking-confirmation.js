const AIRPORTS = new Set([
  "Heathrow", "Gatwick", "Manchester", "Stansted", "Luton", "Birmingham", "Edinburgh", "Bristol"
]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const RATE_LIMIT = new Map();
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_PER_WINDOW = 5;

function respond(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function isValidDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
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

module.exports = async function sendBookingRequestEmail(req, res) {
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
  const { airport, email, from, fromTime, ref, to, toTime } = body;
  const validEmail = typeof email === "string" && email.length <= 254 && EMAIL_PATTERN.test(email);
  const today = new Date().toISOString().slice(0, 10);
  const validTrip = AIRPORTS.has(airport)
    && isValidDate(from)
    && isValidDate(to)
    && from >= today
    && TIME_PATTERN.test(fromTime || "")
    && TIME_PATTERN.test(toTime || "")
    && (to > from || (to === from && toTime > fromTime));

  if (!validEmail || !validTrip || typeof ref !== "string" || !/^PW-\d{6}$/.test(ref)) {
    return respond(res, 400, { error: "Booking details or email address are invalid." });
  }

  const forwardedFor = req.headers && req.headers["x-forwarded-for"];
  const ip = (typeof forwardedFor === "string" ? forwardedFor.split(",")[0] : "")
    || (req.socket && req.socket.remoteAddress)
    || "unknown";
  if (!takeRateLimit(ip.trim(), Date.now())) {
    return respond(res, 429, { error: "Too many request emails. Please try again later." });
  }

  const safe = {
    airport: escapeHtml(airport),
    from: escapeHtml(from),
    fromTime: escapeHtml(fromTime),
    ref: escapeHtml(ref),
    to: escapeHtml(to),
    toTime: escapeHtml(toTime)
  };
  const text = [
    "Your ParkWings booking request has been received.",
    "",
    "Booking reference: " + safe.ref,
    "Airport: " + safe.airport,
    "Drop-off: " + safe.from + " at " + safe.fromTime,
    "Return: " + safe.to + " at " + safe.toTime
  ].join("\n");
  const html = [
    "<div style=\"font-family:Arial,sans-serif;color:#14245b;line-height:1.6\">",
    "<h1 style=\"font-size:24px\">Your ParkWings booking request has been received</h1>",
    "<p>Keep this email as a record of the request. It does not confirm a parking space reservation.</p>",
    "<table role=\"presentation\" style=\"border-collapse:collapse\">",
    "<tr><td style=\"padding:6px 16px 6px 0\"><strong>Booking reference</strong></td><td>" + safe.ref + "</td></tr>",
    "<tr><td style=\"padding:6px 16px 6px 0\"><strong>Airport</strong></td><td>" + safe.airport + "</td></tr>",
    "<tr><td style=\"padding:6px 16px 6px 0\"><strong>Drop-off</strong></td><td>" + safe.from + " at " + safe.fromTime + "</td></tr>",
    "<tr><td style=\"padding:6px 16px 6px 0\"><strong>Return</strong></td><td>" + safe.to + " at " + safe.toTime + "</td></tr>",
    "</table><p>Thank you for submitting your request to ParkWings.</p></div>"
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
        to: [email],
        subject: "ParkWings booking request received " + ref,
        text,
        html
      })
    });
    if (!response.ok) {
      console.error("Resend rejected a booking request email with status", response.status);
      return respond(res, 502, { error: "The request email could not be sent. Please try again." });
    }
    return respond(res, 200, { sent: true });
  } catch (error) {
    console.error("Resend booking request email failed:", error instanceof Error ? error.message : "Unknown error");
    return respond(res, 502, { error: "The request email could not be sent. Please try again." });
  }
};
