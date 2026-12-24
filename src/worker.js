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
 const expired=await env.DB.prepare("UPDATE bookings SET status='cancelled' WHERE status='pending' AND created_at<? RETURNING event_id,seats").bind(cutoff).all();
 for(const b of (expired.results||[])){
  await env.DB.prepare("UPDATE events SET seats_left=MIN(capacity,seats_left+?) WHERE id=?").bind(b.seats,b.event_id).run();
 }
}
