import React, { useEffect, useState } from "react";
import { ArrowRight, Menu, X, Crown, Sparkles, MapPin, CalendarDays, Users, Heart, ShieldCheck, Star, ChevronDown, Instagram, Mail, Phone, CheckCircle2, Compass, Wine, Music2, Plane, Flower2, Ticket, ArrowUpRight } from "lucide-react";

const photos = {
  hero: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2200&q=85",
  dinner: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85",
  friends: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85",
  travel: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85",
  culture: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=85",
  garden: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85",
  sport: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=85",
  cooking: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=85",
  dance: "https://static.wixstatic.com/media/1a6058_672ddd8038304461a1df320727e10d76~mv2.jpg/v1/fill/w_980%2Ch_980%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/1a6058_672ddd8038304461a1df320727e10d76~mv2.jpg",
  comedy: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1000&q=85",
  cinema: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=85",
  lounge: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",
};

const experiences = [
  { tag: "PICKLEBALL · GOLF · CLUB SPORTS", title: "Play, compete & connect", copy: "Enjoy great sport, friendly competition and the pleasure of playing together.", detail: "CLUB SPORTS & SOCIAL PLAY\nFrom pickleball sessions to golf days and select club-sport gatherings, enjoy active time in excellent company. We will curate welcoming formats for different levels of experience, with suitable venues, thoughtful hosting and time to socialise before or after play. The emphasis is on participation, enjoyment and connection — never pressure or performance.", image: photos.sport },
  { tag: "GOURMET COOKING · COCKTAIL PARTIES", title: "A taste for the good life", copy: "Chef-led cooking, tasting experiences and beautifully hosted social evenings.", detail: "GOURMET COOKING & COCKTAIL PARTIES\nDiscover hands-on gourmet cooking sessions, chef-led demonstrations, curated tasting menus and elegant cocktail-style gatherings. Learn a new technique, explore ingredients and enjoy the pleasure of sharing what has been created. Each occasion is designed around good food, warm hosting and conversation, with non-alcoholic choices included where relevant.", image: photos.cooking },
  { tag: "BALLROOM · SALSA · RETRO", title: "The dance floor is calling", copy: "Ballroom elegance, lively salsa and nostalgic retro dance nights.", detail: "DANCE & MUSIC NIGHTS\nStep into ballroom evenings, beginner-friendly salsa sessions and retro nights filled with much-loved music. Experiences may include a dance instructor, a relaxed social dance floor or a themed evening with a live DJ. Come to learn, dance with a partner or simply enjoy the atmosphere. The aim is to make every guest feel comfortable, included and free to enjoy the music.", image: photos.dance },
  { tag: "COMEDY · THEATRE · JAZZ · CINEMA", title: "Entertainment, laughter & private cinema", copy: "Stand-up and improv, live theatre, jazz and private movie screenings across languages.", detail: "LIVE ENTERTAINMENT & PRIVATE MOVIE SCREENINGS\nEnjoy carefully selected stand-up comedy and improv nights, live theatre, jazz performances, concerts and VIP entertainment. PriveeClub will also curate private screenings of Hindi, English and regional-language movies — from much-loved classics to contemporary releases and special selections. Screenings may be paired with a welcome reception, dinner or an informal conversation after the film. The aim is to enjoy great entertainment and cinema together in a comfortable, considered setting.", image: photos.cinema },
  { tag: "TERRACES · EXOTIC GARDENS", title: "Green spaces, beautifully imagined", copy: "Discover inspiring gardens, terrace living and the art of growing something special.", detail: "LUXURY TERRACES & EXOTIC GARDENING\nExplore exceptional terrace gardens, landscaped homes and inspiring green spaces. Experiences may include guided garden visits, conversations with horticulture experts, exotic plant showcases and practical sessions on creating beautiful balconies or terraces. Whether you are an experienced gardener or simply appreciate beautiful outdoor spaces, these gatherings invite curiosity, creativity and shared inspiration.", image: photos.garden },
  { tag: "COUNTRYSIDE · SCENIC DRIVES", title: "A little further afield", copy: "Unhurried countryside drives, scenic routes and distinctive vineyard-style outings.", detail: "COUNTRYSIDE DRIVES & VINEYARD RIDES\nTake a break from the familiar with carefully planned countryside drives, scenic routes, estate visits and vineyard-inspired experiences where available. Enjoy comfortable transport, beautiful surroundings, interesting stops and unhurried time with fellow members. These outings will be selected for their setting and overall experience, rather than simply covering distance. Specific destinations and availability will depend on local partnerships and permissions.", image: photos.travel },
];;;

const sampleEvents = [
  { day: "10", month: "JAN", title: "An evening of jazz & conversation", type: "Music · Social evening", place: "Hyderabad" },
  { day: "17", month: "JAN", title: "Pickleball, brunch & new friends", type: "Club sports · Brunch", place: "Hyderabad" },
  { day: "24", month: "JAN", title: "A chef's table experience", type: "Dining · Masterclass", place: "Hyderabad" },
];

function Brand({ inverse = false }) {
  return <a href="#home" className="pc-brand" aria-label="PriveeClub home">
    <span className="pc-brand-mark"><Crown size={19} strokeWidth={1.55}/></span>
    <span className="pc-brand-copy"><strong className={inverse ? "light" : ""}>PRIVEE CLUB</strong><small>PRIVATE SOCIAL CLUB · FOR THE 50+</small></span>
  </a>;
}

function JoinModal({ onClose, defaultMembership = "Individual" }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "Hyderabad", membership: defaultMembership, note: "" });
  const [submitted, setSubmitted] = useState(false);
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  return <div className="pc-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="pc-modal" role="dialog" aria-modal="true" aria-labelledby="join-title">
      <button className="pc-modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
      {!submitted ? <>
        <span className="pc-eyebrow">YOUR NEXT CHAPTER</span>
        <h2 id="join-title">Begin a conversation.</h2>
        <p className="pc-muted">Share a few details and our membership team can help you learn more about PriveeClub.</p>
        <form className="pc-form" onSubmit={e => {
          e.preventDefault();
          if (form.membership === "Corporate") {
            const subject = "Corporate PriveeClub Enquiry";
            const body = [
              "Hello PriveeClub team,",
              "",
              "I would like to discuss a corporate partnership.",
              "",
              `Name: ${form.name}`,
              `Email: ${form.email}`,
              `Phone: ${form.phone || "Not provided"}`,
              `City: ${form.city}`,
              `Enquiry: ${form.note || "Please contact me to discuss sponsored PriveeClub access for employees aged 50+ and/or employees' parents aged 50+."}`
            ].join("\\n");
            window.location.href = `mailto:priveeclub@zohomail.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            return;
          }
          setSubmitted(true);
        }}>
          <label>Full name<input name="name" required value={form.name} onChange={update} placeholder="Your name"/></label>
          <div className="pc-form-row"><label>Email address<input name="email" type="email" required value={form.email} onChange={update} placeholder="you@example.com"/></label><label>Phone number<input name="phone" type="tel" value={form.phone} onChange={update} placeholder="+91"/></label></div>
          <div className="pc-form-row"><label>City<select name="city" value={form.city} onChange={update}><option>Hyderabad</option><option>Mumbai</option><option>Delhi NCR</option><option>Bengaluru</option><option>Chennai</option></select></label><label>Membership<select name="membership" value={form.membership} onChange={update}><option>Individual</option><option>Couple</option><option>Corporate</option></select></label></div>
          <label>What would you most enjoy? <span className="pc-optional">(optional)</span><textarea name="note" value={form.note} onChange={update} rows="3" placeholder="Dining, culture, travel, meeting new people…"/></label>
          <button className="pc-button pc-button-gold pc-button-full" type="submit">{form.membership === "Corporate" ? "Discuss a corporate partnership" : "Continue"} <ArrowRight size={17}/></button>
          <p className="pc-form-note">{form.membership === "Corporate" ? "Your email app will open with your corporate enquiry addressed to PriveeClub." : "This preview form is not yet connected to membership application processing. No information is transmitted or stored."}</p>
        </form>
      </> : <div className="pc-success"><CheckCircle2 size={42}/><h2>Thank you, {form.name.split(" ")[0]}.</h2><p>Your details have been entered in this preview. Secure membership enquiries will be enabled when the application service is connected.</p><button className="pc-button pc-button-dark" onClick={onClose}>Close</button></div>}
    </div>
  </div>;
}


function BookingModal({ onClose }) {
  const [email,setEmail]=useState("");
  const [code,setCode]=useState("");
  const [stage,setStage]=useState("email");
  const [member,setMember]=useState(null);
  const [events,setEvents]=useState([]);
  const [bookings,setBookings]=useState([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [seats,setSeats]=useState({});
  const [tab,setTab]=useState("events");
  const api=async(path,options={})=>{const res=await fetch("/api"+path,{credentials:"include",headers:{"content-type":"application/json",...(options.headers||{})},...options});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||"Please try again.");return data;};
  const refresh=async()=>{try{const [me,ev,bk]=await Promise.all([api("/auth/me"),api("/events"),api("/bookings/mine")]);setMember(me.member);setEvents(ev.events||[]);setBookings(bk.bookings||[]);setStage("member");}catch{setMember(null);}};
  useEffect(()=>{refresh();},[]);
  const requestCode=async e=>{e.preventDefault();setBusy(true);setMessage("");try{const r=await api("/auth/request-otp",{method:"POST",body:JSON.stringify({email})});setStage("code");setMessage(r.message);}catch(e){setMessage(e.message);}finally{setBusy(false);}};
  const verifyCode=async e=>{e.preventDefault();setBusy(true);setMessage("");try{await api("/auth/verify-otp",{method:"POST",body:JSON.stringify({email,code})});await refresh();}catch(e){setMessage(e.message);}finally{setBusy(false);}};
  const logout=async()=>{await api("/auth/logout",{method:"POST",body:"{}"});setMember(null);setStage("email");setMessage("You have signed out.");};
  const book=async event=>{setBusy(true);setMessage("");try{
    const qty=Number(seats[event.id]||1);
    const order=await api("/bookings/create",{method:"POST",body:JSON.stringify({event_id:event.id,seats:qty})});
    if(!window.Razorpay){await new Promise((resolve,reject)=>{const sc=document.createElement("script");sc.src="https://checkout.razorpay.com/v1/checkout.js";sc.onload=resolve;sc.onerror=reject;document.body.appendChild(sc);});}
    const checkout=new window.Razorpay({key:order.key_id,amount:order.amount,currency:order.currency,name:"PriveeClub",description:order.event_title,order_id:order.order_id,prefill:{email:order.member_email},theme:{color:"#b99a60"},handler:async response=>{try{await api("/bookings/verify",{method:"POST",body:JSON.stringify({...response,booking_id:order.booking_id})});setMessage("Your place is confirmed. A booking record is available under My bookings.");const [ev,bk]=await Promise.all([api("/events"),api("/bookings/mine")]);setEvents(ev.events||[]);setBookings(bk.bookings||[]);setTab("bookings");}catch(e){setMessage(e.message);}}});
    checkout.on("payment.failed",()=>setMessage("Payment was not completed. Your booking remains unconfirmed; please try again."));
    checkout.open();
  }catch(e){setMessage(e.message);}finally{setBusy(false);}};
  const money=paise=>"₹"+(Number(paise||0)/100).toLocaleString("en-IN",{maximumFractionDigits:0});
  return <div className="pc-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="pc-modal pc-booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <button className="pc-modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
      <span className="pc-eyebrow">THE PRIVEE MEMBERS' AREA</span>
      <h2 id="booking-title">{member?"Welcome to the club.":"Member access."}</h2>
      {!member && stage==="email" && <><p className="pc-muted">Sign in with the email address registered with your approved PriveeClub membership. We will send you a one-time code.</p><form className="pc-form" onSubmit={requestCode}><label>Member email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><button className="pc-button pc-button-dark pc-button-full" disabled={busy}>{busy?"Sending…":"Send sign-in code"} <ArrowRight size={16}/></button></form></>}
      {!member && stage==="code" && <form className="pc-form" onSubmit={verifyCode}><p className="pc-muted">Enter the six-digit code sent to {email}.</p><label>One-time code<input inputMode="numeric" maxLength="6" required value={code} onChange={e=>setCode(e.target.value)} placeholder="000000"/></label><button className="pc-button pc-button-dark pc-button-full" disabled={busy}>{busy?"Verifying…":"Verify and continue"}</button><button type="button" className="pc-text-link" onClick={()=>{setStage("email");setMessage("");}}>Use a different email</button></form>}
      {member && <><div className="pc-member-bar"><span>Signed in as <strong>{member.name||member.email}</strong></span><button className="pc-text-link" onClick={logout}>Sign out</button></div><div className="pc-member-tabs"><button className={tab==="events"?"active":""} onClick={()=>setTab("events")}>Available events</button><button className={tab==="bookings"?"active":""} onClick={()=>setTab("bookings")}>My bookings</button></div>
      {tab==="events" && <div className="pc-member-events">{events.length===0?<p className="pc-muted">There are no confirmed events open for booking at the moment. Please check again soon.</p>:events.map(ev=><article className="pc-member-event" key={ev.id}><div><span className="pc-eyebrow">{new Date(ev.event_date).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"})}</span><h3>{ev.title}</h3><p>{ev.venue}, {ev.city} · {ev.seats_left} places remaining</p><strong>{money(ev.member_price_paise)} <small>per member</small></strong></div><div className="pc-member-book-actions"><label>Places<select value={seats[ev.id]||1} onChange={e=>setSeats({...seats,[ev.id]:e.target.value})}>{[1,2,3,4].filter(n=>n<=ev.seats_left).map(n=><option key={n} value={n}>{n}</option>)}</select></label><button className="pc-button pc-button-gold" disabled={busy||ev.seats_left<1} onClick={()=>book(ev)}>Book & pay <ArrowRight size={15}/></button></div></article>)}</div>}
      {tab==="bookings" && <div className="pc-member-events">{bookings.length===0?<p className="pc-muted">You have no bookings yet.</p>:bookings.map(b=><article className="pc-member-event" key={b.id}><div><span className="pc-eyebrow">{b.status.toUpperCase()}</span><h3>{b.title}</h3><p>{b.venue}, {b.city} · {b.seats} place(s)</p><strong>{money(b.amount_paise)}</strong></div><span className={b.status==="confirmed"?"pc-booking-confirmed":"pc-booking-pending"}>{b.status==="confirmed"?"Confirmed":"Pending"}</span></article>)}</div>}
      </>}
      {message&&<p className="pc-booking-message" role="status">{message}</p>}
      <p className="pc-form-note">Member access is restricted to email addresses approved by the PriveeClub membership team. Payments are processed securely by Razorpay in INR.</p>
    </div>
  </div>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinMembership, setJoinMembership] = useState("Individual");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);
  const [activeExperience, setActiveExperience] = useState(-1);
  const nav = [["The Club", "#club"], ["Experiences", "#experiences"], ["Events", "#calendar"], ["Membership", "#membership"], ["For Corporates", "#corporate"], ["Companionship", "#companionship"]];
  const faqs = [
    ["Who is PriveeClub for?", "PriveeClub is being created for independent, curious adults aged 50+ who enjoy good company, thoughtful experiences and discovering new interests."],
    ["Can I join on my own?", "Absolutely. Individual membership is designed to make it easy to arrive solo and feel part of the group. Couple membership is also planned."],
    ["Which cities will you serve?", "Our initial city focus is Hyderabad, Mumbai, Delhi NCR, Bengaluru and Chennai. Experience availability will vary by city as the club develops."],
    ["Are the events shown on this page confirmed?", "No. The events shown are illustrative examples of the kinds of experiences PriveeClub aims to curate. They are not live bookings or confirmed events."],
    ["Can an employer provide PriveeClub access to employees or their parents?", "Yes. Employers can enquire about sponsored access for employees aged 50+ or as a benefit for employees’ parents aged 50+. We can discuss suitable membership and group arrangements."] ,
  ];

  return <div className="pc-site">
    <div className="pc-topline"><span>AN INVITATION TO LIVE WELL, TOGETHER</span><span>AN EXCLUSIVE COMMUNITY FOR THE 50+ GENERATION</span></div>
    <header className="pc-header">
      <div className="pc-header-inner"><Brand/>
        <nav className={menuOpen ? "pc-nav open" : "pc-nav"}>{nav.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<a href="#faq" onClick={() => setMenuOpen(false)}>FAQs</a></nav>
        <div className="pc-header-actions"><button className="pc-text-link" onClick={() => setBookingOpen(true)}>Member access <ArrowUpRight size={14}/></button><button className="pc-button pc-button-dark pc-header-cta" onClick={() => setJoinOpen(true)}>Join Privee Club <ArrowRight size={15}/></button></div>
        <button className="pc-menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="pc-hero" id="home">
        <div className="pc-hero-image" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,22,20,.76) 0%, rgba(20,22,20,.48) 47%, rgba(20,22,20,.08) 100%), url("${photos.hero}")` }}/>
        <div className="pc-hero-content">
          <span className="pc-eyebrow">A PRIVATE SOCIAL CLUB FOR ADULTS 50+</span>
          <h1>A new chapter.<br/><em>A richer social life.</em></h1>
          <p>Discover extraordinary experiences, meaningful friendships and a world of possibilities — thoughtfully brought together for people who believe the best years are still ahead.</p>
          <div className="pc-hero-buttons"><button className="pc-button pc-button-gold" onClick={() => setJoinOpen(true)}>Explore membership <ArrowRight size={17}/></button><a className="pc-button pc-button-outline" href="#experiences">Discover the experiences</a></div>
          <div className="pc-hero-foot"><span><ShieldCheck size={16}/> Thoughtfully curated</span><span><Users size={16}/> Connection without compromise</span></div>
        </div>
        
      </section>

      <section className="pc-intro pc-section" id="club">
        <div className="pc-intro-label"><span className="pc-eyebrow">A DIFFERENT KIND OF CLUB</span><span className="pc-rule"/></div>
        <div className="pc-intro-main"><h2>Not just a calendar.<br/><em>A community.</em></h2><div><p className="pc-intro-lead">The best chapters are never lived on the sidelines.</p><p className="pc-muted">PriveeClub brings together people who believe life should stay expansive at every age. A place to share interests, enjoy exceptional experiences and build genuine friendships — at your own pace, in your own way.</p><a className="pc-underlink" href="#experiences">Discover the Privee approach <ArrowRight size={16}/></a></div></div>
      </section>

      <section className="pc-membership pc-section" id="membership">
        <div className="pc-section-heading"><div><span className="pc-eyebrow">MORE THAN MEMBERSHIP</span><h2>Belong to a life<br/><em>well shared.</em></h2></div><p>PriveeClub is being shaped around the things that make a social life genuinely rewarding: shared interests, thoughtful introductions, special invitations and the ease of having someone bring the details together.</p></div>
        <div className="pc-membership-grid">
          <article><span className="pc-membership-number">01</span><h3>The Privee Circle</h3><p>Build familiar connections through small gatherings and interest-led groups. Come on your own or with a partner; feel welcome from the first hello.</p></article>
          <article><span className="pc-membership-number">02</span><h3>The Privee Invitation</h3><p>Look forward to carefully selected experiences, intimate occasions and limited-group gatherings as the programme develops.</p></article>
          <article><span className="pc-membership-number">03</span><h3>Bring Someone Along</h3><p>Introduce a friend or guest to selected experiences and let them discover the warmth of the PriveeClub community.</p></article>
          <article><span className="pc-membership-number">04</span><h3>Considered Assistance</h3><p>Our ambition is to make joining an experience feel effortless, with clear information and helpful coordination as services become available.</p></article>
        </div>
        <div className="pc-founding">
          <div><span className="pc-eyebrow">AN INVITATION TO HELP SHAPE WHAT'S NEXT</span><h2>Become part of<br/><em>The Founding Circle.</em></h2><p>We're welcoming expressions of interest from people who would like to help shape the first chapter of PriveeClub in Hyderabad. Founding members will be recognised as part of the club's beginning and invited to share what they would love the community to become.</p></div>
          <div className="pc-founding-aside"><span className="pc-founding-mark"><Crown size={25}/></span><strong>A considered beginning.</strong><p>Connect with the founding team, share your interests and hear about the membership programme as it takes shape.</p><button className="pc-button pc-button-gold" onClick={() => setJoinOpen(true)}>Express your interest <ArrowRight size={16}/></button></div>
        </div>
      </section>

      <section className="pc-experiences pc-section" id="experiences">
        <div className="pc-section-heading"><div><span className="pc-eyebrow">SIX SIGNATURE EXPERIENCE COLLECTIONS</span><h2>Find your kind of <em>extraordinary.</em></h2></div><p>From club sports and gourmet socials to dance, cinema and countryside escapes, every experience is thoughtfully selected to be enjoyed together.</p></div>
        <div className="pc-experience-grid">{experiences.map((item, i) => <article className={`pc-experience-card ${activeExperience === i ? "is-open" : ""}`} key={item.title}><div className="pc-experience-image"><img src={item.image} alt={item.title} loading="lazy"/><span className="pc-image-number">0{i + 1}</span><div className="pc-experience-reveal"><span className="pc-eyebrow">A CLOSER LOOK</span><p>{item.detail}</p><span className="pc-reveal-signoff">THOUGHTFULLY CURATED FOR MEMBERS</span></div></div><div className="pc-experience-copy"><span className="pc-eyebrow">{item.tag}</span><h3>{item.title}</h3><p>{item.copy}</p><button type="button" className="pc-experience-toggle" aria-expanded={activeExperience === i} onClick={() => setActiveExperience(activeExperience === i ? -1 : i)}>{activeExperience === i ? "Close details" : "Discover more"} <ArrowUpRight size={17}/></button></div></article>)}</div>
      </section>

      <section className="pc-events pc-section" id="calendar">
        <div className="pc-section-heading"><div><span className="pc-eyebrow">A PREVIEW OF THE PROGRAMME</span><h2>Something to look <em>forward to.</em></h2></div><p>A preview of the kinds of intimate gatherings and shared discoveries we hope to curate. Confirmed events will be published for members when arrangements are in place.</p></div>
        <div className="pc-event-list">{sampleEvents.map((event, i) => <article className="pc-event-row" key={event.title}><div className="pc-event-date"><strong>{event.day}</strong><span>{event.month}</span></div><div className="pc-event-detail"><h3>{event.title}</h3><p>{event.type} <span>·</span> {event.place}</p></div><span className="pc-event-status">ILLUSTRATIVE PROGRAMME</span><ArrowUpRight className="pc-event-arrow" size={20}/></article>)}</div>
        <p className="pc-disclaimer">The programme above is illustrative only. Dates, venues and availability are not confirmed; no reservations are being accepted.</p>
      </section>

      <section className="pc-corporate pc-section" id="corporate">
        <div className="pc-corporate-intro">
          <span className="pc-eyebrow">A THOUGHTFUL BENEFIT FOR EVERY GENERATION</span>
          <h2>Give the gift of<br/><em>a life well shared.</em></h2>
          <p>Recognise the people who have shaped your employees' lives. PriveeClub partners with employers to make enriching social experiences and meaningful connections accessible to adults aged 50+.</p>
        </div>
        <div className="pc-corporate-options">
          <article>
            <span className="pc-corporate-number">01</span>
            <h3>For employees aged 50+</h3>
            <p>Offer PriveeClub access as a lifestyle and wellbeing benefit for experienced employees entering or enjoying their next chapter.</p>
          </article>
          <article>
            <span className="pc-corporate-number">02</span>
            <h3>For employees' parents aged 50+</h3>
            <p>Extend the benefit to parents of your employees. Give them opportunities to meet people, explore interests and enjoy thoughtfully curated experiences.</p>
          </article>
        </div>
        <div className="pc-corporate-bottom">
          <p>Employer-sponsored memberships, gifted access and tailored group arrangements can be discussed with our team.</p>
          <button className="pc-button pc-button-dark" onClick={() => { setJoinMembership("Corporate"); setJoinOpen(true); }}>Discuss a corporate partnership <ArrowRight size={16}/></button>
        </div>
      </section>

      <section className="pc-companionship" id="companionship">
        <div className="pc-companion-icon"><Heart size={27}/></div><div className="pc-companion-copy"><span className="pc-eyebrow">A COMMUNITY THAT CARES</span><h2>Sometimes, the best plan<br/><em>is simply good company.</em></h2><p>We are exploring a voluntary Companion Programme — connecting members who would enjoy sharing conversation, a walk, a cup of tea or a day together. Always by mutual choice, with thoughtful safeguards and clear boundaries.</p><span className="pc-coming-soon">A FUTURE COMMUNITY INITIATIVE · NOT YET OPEN</span></div><div className="pc-companion-aside"><Users size={22}/><p>Friendship, freely given.<br/>Connection, thoughtfully made.</p></div>
      </section>

      <section className="pc-values pc-section">
        <div className="pc-values-heading"><span className="pc-eyebrow">THE DETAILS MATTER</span><h2>Good experiences.<br/><em>Good people. Good sense.</em></h2></div>
        <div className="pc-value-grid"><div><ShieldCheck/><h3>Thoughtful by design</h3><p>Clear expectations, respect for privacy and a considered approach to member wellbeing.</p></div><div><Star/><h3>Quality over quantity</h3><p>Smaller, well-considered experiences rather than an endless list of events.</p></div><div><Heart/><h3>Connection, naturally</h3><p>Come as you are. Join in as much or as little as feels right to you.</p></div></div>
      </section>

      <section className="pc-faq pc-section" id="faq"><div><span className="pc-eyebrow">A FEW GOOD QUESTIONS</span><h2>Before we <em>meet.</em></h2><p className="pc-muted">A little more about how the club is taking shape.</p></div><div className="pc-faq-list">{faqs.map(([q, a], i) => <div className="pc-faq-item" key={q}><button onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}><span>{q}</span><ChevronDown className={faqOpen === i ? "rotated" : ""}/></button>{faqOpen === i && <p>{a}</p>}</div>)}</div></section>

      <section className="pc-final-cta"><span className="pc-eyebrow">THE NEXT CHAPTER IS YOURS</span><h2>Make room for <em>more.</em></h2><p>More experiences. More connections. More life in every day.</p><button className="pc-button pc-button-gold" onClick={() => setJoinOpen(true)}>Start a membership conversation <ArrowRight size={17}/></button></section>
    </main>

    <footer className="pc-footer"><div className="pc-footer-main"><div><Brand inverse/><p className="pc-footer-tagline">Curated experiences. Meaningful connections. Exceptional living.</p></div><div className="pc-footer-links"><div><span>EXPLORE</span><a href="#club">The Club</a><a href="#experiences">Experiences</a><a href="#calendar">Events</a><a href="#membership">Membership</a><a href="#corporate">For Corporates</a><a href="#companionship">Companionship</a></div><div><span>CONNECT</span><button onClick={() => setJoinOpen(true)}>Membership enquiries</button><a href="mailto:priveeclub@zohomail.in">priveeclub@zohomail.in</a><a href="#faq">Frequently asked questions</a></div></div></div><div className="pc-footer-bottom"><span>© {new Date().getFullYear()} PriveeClub. All rights reserved.</span><span>A LIFE WELL LIVED. BETTER SHARED.</span></div></footer>
    {joinOpen && <JoinModal onClose={() => setJoinOpen(false)}/>}{bookingOpen && <BookingModal onClose={() => setBookingOpen(false)}/>}
  </div>;
}
