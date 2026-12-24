const SESSION_DAYS = 30;
const OTP_MINUTES = 10;
const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const emailKey = async value => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const randomToken = (n=32) => { const b=new Uint8Array(n); crypto.getRandomValues(b); return [...b].map(x=>x.toString(16).padStart(2,"0")).join(""); };
const cookie = (name,value,maxAge) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const clearCookie = () => cookie("pc_session","",0);
const getEmail = req => (req.headers.get("content-type")||"").includes("application/json");
async function body(req){try{return await req.json()}catch{return {}}}
function originOk(req,env){const origin=req.headers.get("origin");return !origin || origin===(env.APP_ORIGIN||new URL(req.url).origin);}
async function memberFor(req,env){
 const raw=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("pc_session="))?.slice(11);
 if(!raw)return null;
 const tokenHash=await emailKey(raw);
 const row=await env.DB.prepare("SELECT m.email,m.full_name,m.status,s.expires_at FROM sessions s JOIN members m ON m.email=s.email WHERE s.token_hash=? AND s.expires_at>? AND m.status='approved'").bind(tokenHash,Date.now()).first();
 return row||null;
}
async function sendOtp(email,code,env){
 const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"authorization":`Bearer ${env.RESEND_API_KEY}`,"content-type":"application/json"},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject:"Your PriveeClub sign-in code",html:`<div style="font-family:Arial,sans-serif;color:#252720;max-width:520px;margin:auto;padding:28px"><p style="letter-spacing:3px;color:#a1844f">PRIVEE CLUB</p><h2>Your sign-in code</h2><p>Use this one-time code to access member bookings:</p><p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`})});
 if(!res.ok) throw new Error("Email delivery failed");
}
async function releaseExpiredPending(env){
 const cutoff=Date.now()-15*60*1000;
 const old=await env.DB.prepare("SELECT id,event_id,seats FROM bookings WHERE status='pending' AND created_at<?").bind(cutoff).all();
 for(const b of (old.results||[])){
  await env.DB.prepare("UPDATE bookings SET status='cancelled' WHERE id=? AND status='pending'").bind(b.id).run();
  await env.DB.prepare("UPDATE events SET seats_left=MIN(capacity,seats_left+?) WHERE id=?").bind(b.seats,b.event_id).run();
 }
}
async function handle(req,env){
 const url=new URL(req.url), path=url.pathname;
 if(path.startsWith("/api/") && req.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-origin":env.APP_ORIGIN||url.origin,"access-control-allow-credentials":"true","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"content-type"}});
 if(!path.startsWith("/api/")) return env.ASSETS.fetch(req);
 if(!env.DB)return json({error:"Booking database is not configured yet."},503);
 if(!originOk(req,env))return json({error:"Request origin not allowed."},403);
 try{
  if(path==="/api/events" && req.method==="GET"){
   const rows=await env.DB.prepare("SELECT id,title,description,event_date,venue,city,member_price_paise,guest_price_paise,capacity,seats_left FROM event_public WHERE status='published' AND event_date>? ORDER BY event_date ASC").bind(new Date().toISOString()).all();
   return json({events:rows.results||[]});
  }
  if(path==="/api/auth/request-otp" && req.method==="POST"){
   const data=await body(req),email=String(data.email||"").trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:"Enter a valid email address."},400);
   if(!env.RESEND_API_KEY||!env.EMAIL_FROM)return json({error:"Email verification is not configured."},503);
   const member=await env.DB.prepare("SELECT email FROM members WHERE email=? AND status='approved'").bind(email).first();
   if(!member)return json({error:"This email is not on the approved PriveeClub member list. Please contact the membership team."},403);
   const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM otp_codes WHERE email=? AND created_at>?").bind(email,Date.now()-15*60*1000).first();
   if((recent?.n||0)>=3)return json({error:"Too many codes requested. Please try again in 15 minutes."},429);
   const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0");
   const hash=await emailKey(email+":"+code+":"+env.OTP_PEPPER);
   await env.DB.prepare("INSERT INTO otp_codes(email,code_hash,expires_at,created_at,attempts) VALUES(?,?,?,?,0)").bind(email,hash,Date.now()+OTP_MINUTES*60*1000,Date.now()).run();
   await sendOtp(email,code,env);
   return json({message:"A sign-in code has been sent to your email."});
  }
  if(path==="/api/auth/verify-otp" && req.method==="POST"){
   const data=await body(req),email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"").trim();
   if(!email||!/^\d{6}$/.test(code))return json({error:"Enter your email and six-digit code."},400);
   const otp=await env.DB.prepare("SELECT id,code_hash,expires_at,attempts FROM otp_codes WHERE email=? ORDER BY created_at DESC LIMIT 1").bind(email).first();
   if(!otp||otp.expires_at<Date.now()||otp.attempts>=5)return json({error:"That code has expired. Request a new one."},400);
   const expected=await emailKey(email+":"+code+":"+env.OTP_PEPPER);
   if(expected!==otp.code_hash){await env.DB.prepare("UPDATE otp_codes SET attempts=attempts+1 WHERE id=?").bind(otp.id).run();return json({error:"Incorrect code. Please try again."},400);}
   const member=await env.DB.prepare("SELECT email,full_name FROM members WHERE email=? AND status='approved'").bind(email).first();
   if(!member)return json({error:"Member access is not active."},403);
   await env.DB.prepare("DELETE FROM otp_codes WHERE email=?").bind(email).run();
   const token=randomToken(),expires=Date.now()+SESSION_DAYS*86400000;
   await env.DB.prepare("INSERT INTO sessions(token_hash,email,expires_at,created_at) VALUES(?,?,?,?)").bind(await emailKey(token),email,expires,Date.now()).run();
   return new Response(JSON.stringify({member:{email:member.email,name:member.full_name}}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie("pc_session",token,SESSION_DAYS*86400)}});
  }
  if(path==="/api/auth/me" && req.method==="GET"){const m=await memberFor(req,env);return m?json({member:{email:m.email,name:m.full_name}}):json({member:null},401);}
  if(path==="/api/auth/logout" && req.method==="POST"){const m=await memberFor(req,env);if(m){const raw=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("pc_session="))?.slice(11);if(raw)await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await emailKey(raw)).run();}return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","set-cookie":clearCookie()}});}
  if(path==="/api/bookings/create" && req.method==="POST"){
   const member=await memberFor(req,env);if(!member)return json({error:"Please sign in with your member email first."},401);
   if(!env.RAZORPAY_KEY_ID||!env.RAZORPAY_KEY_SECRET)return json({error:"Online payment is not configured yet."},503);
   await releaseExpiredPending(env);\n   const data=await body(req),eventId=String(data.event_id||""),seats=Math.max(1,Math.min(4,Number(data.seats)||1));
   const event=await env.DB.prepare("SELECT id,title,member_price_paise,capacity,seats_left,status FROM events WHERE id=? AND status='published'").bind(eventId).first();
   if(!event)return json({error:"This event is not open for booking."},404);
   if(event.seats_left<seats)return json({error:"Not enough seats are available."},409);
   const amount=event.member_price_paise*seats,bookingId=crypto.randomUUID();\n   if(amount<=0)return json({error:"This event is not configured for online payment."},400);
   const reserve=await env.DB.prepare("UPDATE events SET seats_left=seats_left-? WHERE id=? AND status='published' AND seats_left>=?").bind(seats,eventId,seats).run();
   if(!reserve.meta?.changes)return json({error:"Those seats are no longer available. Please refresh and try again."},409);
   try{
    const auth=btoa(env.RAZORPAY_KEY_ID+":"+env.RAZORPAY_KEY_SECRET);
    const orderRes=await fetch("https://api.razorpay.com/v1/orders",{method:"POST",headers:{"authorization":"Basic "+auth,"content-type":"application/json"},body:JSON.stringify({amount,currency:"INR",receipt:bookingId,notes:{event_id:eventId,member_email:member.email}})});
    const order=await orderRes.json();if(!orderRes.ok)throw new Error("Could not create payment order");
    await env.DB.prepare("INSERT INTO bookings(id,event_id,email,seats,amount_paise,status,razorpay_order_id,created_at) VALUES(?,?,?,?,?,'pending',?,?)").bind(bookingId,eventId,member.email,seats,amount,order.id,Date.now()).run();
    return json({booking_id:bookingId,order_id:order.id,amount,currency:"INR",key_id:env.RAZORPAY_KEY_ID,event_title:event.title,member_email:member.email});
   }catch(e){await env.DB.prepare("UPDATE events SET seats_left=seats_left+? WHERE id=?").bind(seats,eventId).run();throw e;}
  }
  if(path==="/api/bookings/verify" && req.method==="POST"){
   const member=await memberFor(req,env);if(!member)return json({error:"Please sign in first."},401);
   const data=await body(req),{booking_id,razorpay_order_id,razorpay_payment_id,razorpay_signature}=data;
   const booking=await env.DB.prepare("SELECT * FROM bookings WHERE id=? AND email=? AND status='pending'").bind(booking_id,member.email).first();
   if(!booking||booking.razorpay_order_id!==razorpay_order_id)return json({error:"Booking could not be verified."},400);
   const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.RAZORPAY_KEY_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
   const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(razorpay_order_id+"|"+razorpay_payment_id));
   const expected=[...new Uint8Array(sig)].map(x=>x.toString(16).padStart(2,"0")).join("");
   if(expected!==razorpay_signature)return json({error:"Payment signature verification failed."},400);
   const auth=btoa(env.RAZORPAY_KEY_ID+":"+env.RAZORPAY_KEY_SECRET);
   const payRes=await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(razorpay_payment_id),{headers:{"authorization":"Basic "+auth}});
   const payment=await payRes.json();
   if(!payRes.ok||payment.order_id!==razorpay_order_id||payment.amount!==booking.amount_paise||payment.currency!=="INR"||payment.status!=="captured")return json({error:"Payment has not been confirmed by the payment provider yet."},409);
   await env.DB.prepare("UPDATE bookings SET status='confirmed',razorpay_payment_id=?,paid_at=? WHERE id=? AND status='pending'").bind(razorpay_payment_id,Date.now(),booking_id).run();
   return json({confirmed:true,booking_id});
  }
  if(path==="/api/bookings/mine" && req.method==="GET"){
   const member=await memberFor(req,env);if(!member)return json({error:"Please sign in first."},401);
   const rows=await env.DB.prepare("SELECT b.id,b.seats,b.amount_paise,b.status,b.created_at,e.title,e.event_date,e.venue,e.city FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.email=? ORDER BY b.created_at DESC").bind(member.email).all();
   return json({bookings:rows.results||[]});
  }
  return json({error:"Not found"},404);
 }catch(e){return json({error:"Something went wrong. Please try again."},500);}
}
export default {async fetch(req,env){return handle(req,env);}};
