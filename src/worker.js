const SESSION_DAYS = 30;
const OTP_MINUTES = 10;
const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extraHeaders },
  });

const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
const digest = async value => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const randomToken = (size = 32) => {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return hex(bytes);
};
const cookie = (value, maxAge) => `pc_session=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const clearCookie = () => cookie("", 0);

async function readBody(request) {
  try { return await request.json(); } catch { return {}; }
}
function originAllowed(request, env) {
  const origin = request.headers.get("Origin");
  return !origin || origin === (env.APP_ORIGIN || new URL(request.url).origin);
}
function emailValid(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}
function razorpayAuth(env) {
  return "Basic " + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
}
async function sendEmail(to, subject, html, env, replyTo = null) {
  if (!env.BREVO_API_KEY || !env.EMAIL_FROM) throw new Error("Email service is not configured.");
  const fromEmail = env.EMAIL_FROM;
  const fromName = env.EMAIL_FROM_NAME || "PriveeClub";
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: to }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      htmlContent: html,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Brevo email error", response.status, detail);
    throw new Error("Email delivery failed. Please try again later.");
  }
}
async function memberFor(request, env) {
  const raw = (request.headers.get("Cookie") || "").split(";").map(x => x.trim())
    .find(x => x.startsWith("pc_session="))?.slice("pc_session=".length);
  if (!raw) return null;
  const tokenHash = await digest(raw);
  return await env.DB.prepare(
    "SELECT m.email, m.full_name, m.status, s.expires_at FROM sessions s JOIN members m ON m.email=s.email WHERE s.token_hash=? AND s.expires_at>? AND m.status='approved'"
  ).bind(tokenHash, Date.now()).first();
}
async function releaseExpiredPending(env) {
  const cutoff = Date.now() - 15 * 60 * 1000;
  const expired = await env.DB.prepare(
    "UPDATE bookings SET status='cancelled' WHERE status='pending' AND created_at<? RETURNING event_id,seats"
  ).bind(cutoff).all();
  for (const booking of expired.results || []) {
    await env.DB.prepare("UPDATE events SET seats_left=MIN(capacity,seats_left+?) WHERE id=?")
      .bind(booking.seats, booking.event_id).run();
  }
}
async function requestOtp(request, env) {
  const { email: rawEmail } = await readBody(request);
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!emailValid(email)) return json({ error: "Enter a valid email address." }, 400);
  const member = await env.DB.prepare("SELECT email,status FROM members WHERE email=?").bind(email).first();
  if (!member || member.status !== "approved") {
    return json({ error: "This email is not approved for PriveeClub member access. Please contact the membership team." }, 403);
  }
  const now = Date.now();
  const recent = await env.DB.prepare("SELECT COUNT(*) AS total FROM otp_codes WHERE email=? AND created_at>?")
    .bind(email, now - 15 * 60 * 1000).first();
  if ((recent?.total || 0) >= 3) return json({ error: "Too many codes requested. Please try again in 15 minutes." }, 429);
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
  const pepper = env.OTP_PEPPER;
  if (!pepper) return json({ error: "Member sign-in is not configured yet. Please contact the administrator." }, 503);
  const codeHash = await digest(`${email}:${code}:${pepper}`);
  await env.DB.prepare("DELETE FROM otp_codes WHERE email=?").bind(email).run();
  await env.DB.prepare("INSERT INTO otp_codes(email,code_hash,expires_at,created_at,attempts) VALUES(?,?,?,?,0)")
    .bind(email, codeHash, now + OTP_MINUTES * 60 * 1000, now).run();
  try {
    await sendEmail(email, "Your PriveeClub sign-in code",
      `<div style="font-family:Arial,sans-serif;color:#252720;max-width:520px;margin:auto;padding:28px"><p style="letter-spacing:3px;color:#a1844f">PRIVEE CLUB</p><h2>Your sign-in code</h2><p>Use this one-time code to access member bookings:</p><p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`, env);
  } catch (error) {
    await env.DB.prepare("DELETE FROM otp_codes WHERE email=?").bind(email).run();
    throw error;
  }
  return json({ message: "A sign-in code has been sent to your email address." });
}
async function verifyOtp(request, env) {
  const { email: rawEmail, code: rawCode } = await readBody(request);
  const email = String(rawEmail || "").trim().toLowerCase();
  const code = String(rawCode || "").trim();
  if (!emailValid(email) || !/^\d{6}$/.test(code)) return json({ error: "Enter your email and six-digit code." }, 400);
  const row = await env.DB.prepare("SELECT * FROM otp_codes WHERE email=? ORDER BY created_at DESC LIMIT 1").bind(email).first();
  if (!row || row.expires_at < Date.now() || row.attempts >= 5) return json({ error: "Your code has expired. Please request a new one." }, 400);
  const codeHash = await digest(`${email}:${code}:${env.OTP_PEPPER || ""}`);
  if (codeHash !== row.code_hash) {
    await env.DB.prepare("UPDATE otp_codes SET attempts=attempts+1 WHERE id=?").bind(row.id).run();
    return json({ error: "The code is incorrect. Please check and try again." }, 400);
  }
  const member = await env.DB.prepare("SELECT email,full_name,status FROM members WHERE email=?").bind(email).first();
  if (!member || member.status !== "approved") return json({ error: "Member access is not approved." }, 403);
  const token = randomToken();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM otp_codes WHERE email=?").bind(email),
    env.DB.prepare("INSERT INTO sessions(token_hash,email,expires_at,created_at) VALUES(?,?,?,?)")
      .bind(await digest(token), email, now + SESSION_DAYS * 86400000, now),
  ]);
  return json({ member: { name: member.full_name, email: member.email } }, 200, {
    "set-cookie": cookie(token, SESSION_DAYS * 86400),
  });
}
async function createBooking(request, env, member) {
  const { event_id: eventId, seats: rawSeats } = await readBody(request);
  const seats = Number(rawSeats);
  if (!eventId || !Number.isInteger(seats) || seats < 1 || seats > 4) return json({ error: "Choose between one and four places." }, 400);
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return json({ error: "Online payments are not configured yet." }, 503);
  await releaseExpiredPending(env);
  const event = await env.DB.prepare("SELECT * FROM events WHERE id=? AND status='published'").bind(eventId).first();
  if (!event) return json({ error: "This event is not available for booking." }, 404);
  if (event.seats_left < seats) return json({ error: "There are not enough places remaining." }, 409);
  const amount = event.member_price_paise * seats;
  if (!Number.isSafeInteger(amount) || amount <= 0) return json({ error: "This event cannot currently be booked online." }, 400);
  const bookingId = crypto.randomUUID();
  const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { authorization: razorpayAuth(env), "content-type": "application/json" },
    body: JSON.stringify({ amount, currency: "INR", receipt: bookingId, notes: { booking_id: bookingId, event_id: eventId } }),
  });
  if (!orderResponse.ok) {
    console.error("Razorpay order error", orderResponse.status, await orderResponse.text());
    return json({ error: "We could not start the payment. Please try again." }, 502);
  }
  const order = await orderResponse.json();
  const now = Date.now();
  const reservation = await env.DB.prepare(
    "UPDATE events SET seats_left=seats_left-? WHERE id=? AND status='published' AND seats_left>=?"
  ).bind(seats, eventId, seats).run();
  if (!(reservation?.meta?.changes > 0)) {
    return json({ error: "Those places have just been taken. Please refresh the events list." }, 409);
  }
  try {
    await env.DB.prepare(
      "INSERT INTO bookings(id,event_id,email,seats,amount_paise,status,razorpay_order_id,created_at) VALUES(?,?,?,?,?,'pending',?,?)"
    ).bind(bookingId, eventId, member.email, seats, amount, order.id, now).run();
  } catch (error) {
    await env.DB.prepare("UPDATE events SET seats_left=MIN(capacity,seats_left+?) WHERE id=?")
      .bind(seats, eventId).run();
    throw error;
  }
  return json({
    booking_id: bookingId, order_id: order.id, amount, currency: "INR",
    key_id: env.RAZORPAY_KEY_ID, event_title: event.title, member_email: member.email,
  });
}
async function verifyBooking(request, env, member) {
  const body = await readBody(request);
  const { booking_id: bookingId, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
  if (!bookingId || !orderId || !paymentId || !signature) return json({ error: "Payment verification details are incomplete." }, 400);
  const booking = await env.DB.prepare("SELECT * FROM bookings WHERE id=? AND email=?").bind(bookingId, member.email).first();
  if (!booking || booking.razorpay_order_id !== orderId) return json({ error: "Booking could not be found." }, 404);
  if (booking.status === "confirmed") return json({ success: true });
  const expected = await crypto.subtle.sign("HMAC", await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(env.RAZORPAY_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  ), new TextEncoder().encode(`${orderId}|${paymentId}`));
  if (hex(expected) !== signature) return json({ error: "Payment signature verification failed." }, 400);
  const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
    headers: { authorization: razorpayAuth(env) },
  });
  if (!paymentResponse.ok) return json({ error: "We could not confirm the payment status. Please contact the membership team before retrying." }, 502);
  const payment = await paymentResponse.json();
  if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== booking.amount_paise || payment.currency !== "INR") {
    return json({ error: "Payment is not yet captured. Your booking is not confirmed." }, 409);
  }
  await env.DB.prepare("UPDATE bookings SET status='confirmed',razorpay_payment_id=?,paid_at=? WHERE id=? AND email=? AND status='pending'")
    .bind(paymentId, Date.now(), bookingId, member.email).run();
  try {
    const event = await env.DB.prepare("SELECT title,event_date,venue,city FROM events WHERE id=?").bind(booking.event_id).first();
    await sendEmail(member.email, "Your PriveeClub booking is confirmed",
      `<div style="font-family:Arial,sans-serif;color:#252720;padding:24px"><h2>Your place is confirmed</h2><p>${event?.title || "PriveeClub event"}</p><p>${event?.venue || ""}, ${event?.city || ""}</p><p>Places: ${booking.seats}</p><p>Amount paid: ₹${(booking.amount_paise / 100).toLocaleString("en-IN")}</p><p>Thank you for being part of PriveeClub.</p></div>`, env);
  } catch (error) { console.error("Booking confirmation email failed", error); }
  return json({ success: true });
}
async function submitEnquiry(request, env) {
  const body = await readBody(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const city = String(body.city || "").trim();
  const membership = String(body.membership || "").trim();
  const note = String(body.note || "").trim();
  if (name.length < 2 || name.length > 100) return json({ error: "Please enter your full name." }, 400);
  if (!emailValid(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (phone.length > 30 || note.length > 2000 || !["Hyderabad","Mumbai","Delhi NCR","Bengaluru","Chennai"].includes(city) || !["Individual","Couple","Corporate"].includes(membership)) {
    return json({ error: "Please check your enquiry details and try again." }, 400);
  }
  const recent = await env.DB.prepare("SELECT COUNT(*) AS total FROM contact_enquiries WHERE email=? AND created_at>?")
    .bind(email, Date.now() - 15 * 60 * 1000).first();
  if ((recent?.total || 0) >= 3) return json({ error: "Too many enquiries have been sent from this email. Please try again later." }, 429);
  const id = crypto.randomUUID();
  const now = Date.now();
  await env.DB.prepare("INSERT INTO contact_enquiries(id,name,email,phone,city,membership,note,status,created_at) VALUES(?,?,?,?,?,?,?,'pending',?)")
    .bind(id,name,email,phone,city,membership,note,now).run();
  const safe = value => value.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const subject = membership === "Corporate" ? "New PriveeClub corporate partnership enquiry" : "New PriveeClub membership enquiry";
  const html = `<div style="font-family:Arial,sans-serif;color:#252720;max-width:620px;margin:auto;padding:24px"><h2>New PriveeClub enquiry</h2><p><b>Enquiry type:</b> ${safe(membership)}</p><p><b>Name:</b> ${safe(name)}</p><p><b>Email:</b> ${safe(email)}</p><p><b>Phone:</b> ${safe(phone || "Not provided")}</p><p><b>City:</b> ${safe(city)}</p><p><b>Interests / message:</b><br/>${safe(note || "Not provided").replace(/\n/g,"<br/>")}</p><p style="color:#777;font-size:12px">Submitted through the PriveeClub website.</p></div>`;
  try {
    await sendEmail("priveeclub@zohomail.in", subject, html, env, email);
    await env.DB.prepare("UPDATE contact_enquiries SET status='sent',sent_at=? WHERE id=?").bind(Date.now(),id).run();
  } catch (error) {
    await env.DB.prepare("UPDATE contact_enquiries SET status='failed' WHERE id=?").bind(id).run();
    console.error("Membership enquiry email failed", error);
    return json({ error: "We could not deliver your enquiry right now. Please try again later or email priveeclub@zohomail.in." }, 503);
  }
  return json({ success: true, message: "Your enquiry has been sent to the PriveeClub team." });
}
async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!originAllowed(request, env)) return json({ error: "Request origin not allowed." }, 403);
  if (request.method === "POST" && path === "/api/enquiries") return submitEnquiry(request, env);
  if (request.method === "GET" && path === "/api/events") {
    await releaseExpiredPending(env);
    const result = await env.DB.prepare("SELECT id,title,description,event_date,venue,city,member_price_paise,guest_price_paise,capacity,seats_left,status FROM events WHERE status='published' AND event_date>=? ORDER BY event_date")
      .bind(new Date().toISOString()).all();
    return json({ events: result.results || [] });
  }
  if (request.method === "POST" && path === "/api/auth/request-otp") return requestOtp(request, env);
  if (request.method === "POST" && path === "/api/auth/verify-otp") return verifyOtp(request, env);
  if (request.method === "GET" && path === "/api/auth/me") {
    const member = await memberFor(request, env);
    return member ? json({ member: { name: member.full_name, email: member.email } }) : json({ member: null }, 401);
  }
  if (request.method === "POST" && path === "/api/auth/logout") {
    const member = await memberFor(request, env);
    if (member) {
      const raw = (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith("pc_session="))?.slice("pc_session=".length);
      if (raw) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(raw)).run();
    }
    return json({ success: true }, 200, { "set-cookie": clearCookie() });
  }
  if (request.method === "POST" && path === "/api/bookings/create") {
    const member = await memberFor(request, env);
    return member ? createBooking(request, env, member) : json({ error: "Please sign in to continue." }, 401);
  }
  if (request.method === "POST" && path === "/api/bookings/verify") {
    const member = await memberFor(request, env);
    return member ? verifyBooking(request, env, member) : json({ error: "Please sign in to continue." }, 401);
  }
  if (request.method === "GET" && path === "/api/bookings/mine") {
    const member = await memberFor(request, env);
    if (!member) return json({ error: "Please sign in to continue." }, 401);
    await releaseExpiredPending(env);
    const result = await env.DB.prepare(
      "SELECT b.id,b.seats,b.amount_paise,b.status,b.created_at,b.paid_at,e.title,e.event_date,e.venue,e.city FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.email=? ORDER BY b.created_at DESC"
    ).bind(member.email).all();
    return json({ bookings: result.results || [] });
  }
  return json({ error: "API endpoint not found." }, 404);
}
export default {
  async fetch(request, env) {
    try {
      if (new URL(request.url).pathname.startsWith("/api/")) return await handleApi(request, env);
      return env.ASSETS.fetch(request);
    } catch (error) {
      console.error("PriveeClub Worker error", error);
      return json({ error: error?.message || "An unexpected server error occurred." }, 500);
    }
  },
};
