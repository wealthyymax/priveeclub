import React, { useMemo, useState } from "react";
import {
  ArrowRight, Check, ChevronDown, Crown, MapPin, CalendarDays, Clock3,
  Ticket, Sparkles, Users, Heart, X, SlidersHorizontal, QrCode,
  Music2, Utensils, Trophy, Drama, Flower2, Car, Martini, PartyPopper
} from "lucide-react";

const INTERESTS = [
  "Pickleball, Golf & Club Sports",
  "Gourmet Cooking & Cocktail Parties",
  "Ballroom, Salsa & Retro Dance Nights",
  "Stand-Up Comedy & Improv Nights",
  "Luxury Terrace & Exotic Gardening",
  "Live Theatre, Jazz & VIP Entertainment",
  "Countryside Drives & Vineyard Rides",
];

const CITIES = ["Hyderabad", "Mumbai", "Delhi NCR", "Bengaluru", "Chennai"];

const EVENTS = [
  { id: 1, interest: INTERESTS[5], category: "Jazz & entertainment", title: "Single Malt & Live Jazz Evening", date: "Sat, 10 Jan 2027", time: "7:30 PM – 10:30 PM", venue: "The Leela, Jubilee Hills", city: "Hyderabad", price: "₹2,499", icon: Music2, note: "A candlelit set, curated pours and a relaxed late-evening salon." },
  { id: 2, interest: INTERESTS[6], category: "Country escapes", title: "Sunday Morning Vineyard Breakfast Drive", date: "Sun, 11 Jan 2027", time: "6:30 AM – 12:30 PM", venue: "Countryside estate, Shamirpet", city: "Hyderabad", price: "₹3,200", icon: Car, note: "A scenic convoy, garden breakfast and a private estate tour." },
  { id: 3, interest: INTERESTS[0], category: "Club sports", title: "Doubles Pickleball & Brunch Mixer", date: "Sat, 17 Jan 2027", time: "8:00 AM – 11:30 AM", venue: "The Quorum, Hitech City", city: "Hyderabad", price: "₹1,499", icon: Trophy, note: "Friendly doubles, coaching tips and a chef-led brunch." },
  { id: 4, interest: INTERESTS[3], category: "Comedy & improv", title: "VIP Front-Row Stand-Up & Supper", date: "Fri, 23 Jan 2027", time: "7:00 PM – 10:00 PM", venue: "The Comedy Theatre, Banjara Hills", city: "Hyderabad", price: "₹1,899", icon: Drama, note: "An intimate comedy set followed by supper with fellow members." },
  { id: 5, interest: INTERESTS[1], category: "Food & cocktail", title: "Chef-Led Cocktail & Tapas Masterclass", date: "Sat, 24 Jan 2027", time: "6:00 PM – 9:00 PM", venue: "Olive Bistro, Durgam Cheruvu", city: "Hyderabad", price: "₹2,750", icon: Martini, note: "Learn signature pours and pair them with inventive small plates." },
  { id: 6, interest: INTERESTS[4], category: "Gardens & design", title: "Bonsai & Rare Orchid Terrace Workshop", date: "Sun, 25 Jan 2027", time: "10:00 AM – 12:30 PM", venue: "Private terrace studio, Film Nagar", city: "Hyderabad", price: "₹1,250", icon: Flower2, note: "A horticulturist-led session with a take-home miniature arrangement." },
  { id: 7, interest: INTERESTS[2], category: "Dance socials", title: "Retro Bollywood & Salsa Social", date: "Sat, 31 Jan 2027", time: "7:00 PM – 10:30 PM", venue: "Park Hyatt, Banjara Hills", city: "Hyderabad", price: "₹1,999", icon: PartyPopper, note: "A live DJ, beginner-friendly salsa floor and nostalgic favourites." },
  { id: 8, interest: INTERESTS[5], category: "Theatre & culture", title: "Opening Night: The Private Balcony", date: "Thu, 5 Feb 2027", time: "6:30 PM – 9:30 PM", venue: "Ravindra Bharathi, Lakdikapul", city: "Hyderabad", price: "Complimentary with Pass", icon: Drama, note: "Preferred seating and a hosted post-show conversation." },
  { id: 9, interest: INTERESTS[0], category: "Golf & club sports", title: "Nine Holes & a Long Lunch", date: "Sun, 8 Feb 2027", time: "7:00 AM – 1:00 PM", venue: "Hyderabad Golf Club, Golconda", city: "Hyderabad", price: "₹3,500", icon: Trophy, note: "A relaxed morning round followed by a members’ table." },
  { id: 10, interest: INTERESTS[1], category: "Gourmet socials", title: "The Art of the Sunday Table", date: "Sun, 15 Feb 2027", time: "12:30 PM – 3:30 PM", venue: "ITC Kohenur, Madhapur", city: "Hyderabad", price: "₹2,250", icon: Utensils, note: "A seasonal tasting menu and conversation with the executive chef." },
  { id: 11, interest: INTERESTS[6], category: "Scenic escapes", title: "Heritage Roads & Estate Lunch", date: "Sat, 21 Feb 2027", time: "8:00 AM – 2:00 PM", venue: "Ananthagiri Hills, Vikarabad", city: "Hyderabad", price: "₹2,950", icon: Car, note: "A thoughtfully paced drive with a private countryside lunch." },
  { id: 12, interest: INTERESTS[3], category: "Improv & conversation", title: "The Improvised Supper Club", date: "Fri, 27 Feb 2027", time: "7:30 PM – 10:00 PM", venue: "A private dining room, Banjara Hills", city: "Hyderabad", price: "₹1,650", icon: Drama, note: "A playful improv performance over a three-course dinner." },
];

const gold = "#C6A15B";

function Brand({ small = false }) {
  return <div className="flex items-center gap-3">
    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#1E1E1E] text-[#E6C77E] shadow-sm"><Crown size={21}/></div>
    <div><div className={`font-serif font-semibold tracking-[.13em] text-[#1E1E1E] ${small ? "text-lg sm:text-xl" : "text-2xl sm:text-[28px]"}`}>PRIVEE CLUB</div>{!small && <div className="text-[10px] uppercase tracking-[.19em] text-[#8C7A55]">A Life Well Lived. Better Shared.</div>}</div>
  </div>;
}

function InterestGrid({ selected, setSelected }) {
  const icons = [Trophy, Martini, PartyPopper, Drama, Flower2, Music2, Car];
  return <div className="grid gap-3 sm:grid-cols-2">
    {INTERESTS.map((name, i) => {
      const active = selected.includes(name), Icon = icons[i];
      return <button type="button" key={name} onClick={() => setSelected(active ? selected.filter(x => x !== name) : [...selected, name])}
        className={`group flex min-h-[76px] items-center gap-3 rounded-2xl border px-4 py-4 text-left text-[15px] font-medium transition-all ${active ? "border-[#C6A15B] bg-[#F7F1E3] text-[#624B20] shadow-sm" : "border-[#E8DEC8] bg-white text-[#35322D] hover:border-[#C6A15B]"}`}>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${active ? "bg-white text-[#9E7B36]" : "bg-[#FAF8F3] text-[#8A7751]"}`}><Icon size={20}/></span>
        <span className="flex-1">{name}</span>
        {active && <Check size={19} className="shrink-0 text-[#9E7B36]"/>}
      </button>;
    })}
  </div>;
}

function MemberPass({ member, onClose }) {
  const corporate = Boolean(member.code.trim());
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" onClick={onClose}>
    <div className="relative w-full max-w-xl" onClick={e => e.stopPropagation()}>
      <button onClick={onClose} className="absolute -right-2 -top-12 rounded-full bg-white/15 p-2 text-white hover:bg-white/25" aria-label="Close"><X size={22}/></button>
      <div className="overflow-hidden rounded-[28px] border border-[#D9C28F] bg-[#FAF8F3] shadow-2xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#FBF6E9] via-[#F4E8CC] to-[#E7D3A7] p-7 sm:p-9">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-[#C6A15B]/30"/><div className="absolute -right-1 -top-10 h-48 w-48 rounded-full border border-[#C6A15B]/30"/>
          <div className="relative flex items-start justify-between"><Brand/><div className="rounded-full border border-[#B18B43] px-3 py-1 text-[10px] font-semibold uppercase tracking-[.17em] text-[#765A24]">Private access</div></div>
          <div className="relative mt-12"><div className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#8B6C30]">{corporate ? "Corporate Executive / Legacy Member" : "Founding Member"}</div><h2 className="mt-2 font-serif text-3xl text-[#29251D] sm:text-4xl">{member.name || "Your Name"}</h2><p className="mt-2 text-sm text-[#62563F]">{member.city} <span className="mx-2">•</span> {member.type === "couple" ? "Joining as a Couple" : "Joining Solo"}</p></div>
          <div className="relative mt-7 flex flex-wrap gap-2">{member.interests.map(x => <span key={x} className="rounded-full border border-[#BDA36D]/70 bg-white/55 px-3 py-1.5 text-[11px] font-medium text-[#6C5425]">{x.split(" & ")[0]}</span>)}</div>
        </div>
        <div className="flex items-center justify-between gap-4 bg-white p-6 sm:p-8">
          <div><div className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#9E7B36]">Member identification</div><div className="mt-1 font-mono text-lg tracking-wider text-[#29251D]">PC-2026-8841</div><div className="mt-2 text-xs text-[#77716A]">Present this pass at participating venues</div></div>
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border border-[#E8DEC8] bg-[#FAF8F3] text-[#3B3427]"><QrCode size={58} strokeWidth={1.3}/></div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-white/80">Digital preview · QR placeholder for demonstration</p>
    </div>
  </div>;
}

function EventCard({ event, reserved, onReserve }) {
  const Icon = event.icon;
  return <article className="flex h-full flex-col rounded-2xl border border-[#E8DEC8] bg-white p-5 shadow-[0_5px_22px_rgba(66,48,15,.045)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(66,48,15,.09)]">
    <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#F7F1E3] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#8A692D]">{event.category}</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FAF8F3] text-[#9E7B36]"><Icon size={20}/></span></div>
    <h3 className="mt-4 font-serif text-[22px] leading-tight text-[#24221E]">{event.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-[#716C64]">{event.note}</p>
    <div className="mt-5 space-y-2 border-t border-[#F0EBDD] pt-4 text-[13px] text-[#514D46]">
      <div className="flex items-center gap-2"><CalendarDays size={15} className="text-[#A7833F]"/>{event.date}</div>
      <div className="flex items-center gap-2"><Clock3 size={15} className="text-[#A7833F]"/>{event.time}</div>
      <div className="flex items-center gap-2"><MapPin size={15} className="text-[#A7833F]"/>{event.venue}</div>
    </div>
    <div className="mt-5 flex items-center justify-between gap-3"><div><div className="text-[10px] uppercase tracking-wider text-[#8A8378]">Per person</div><div className="mt-0.5 text-[16px] font-semibold text-[#28251F]">{event.price}</div></div>
      <button onClick={() => onReserve(event.id)} className={`rounded-xl px-4 py-3 text-[13px] font-semibold transition ${reserved ? "border border-[#C6A15B] bg-[#F7F1E3] text-[#795D27]" : "bg-[#C6A15B] text-white hover:bg-[#AE8945]"}`}>{reserved ? <span className="flex items-center gap-1.5"><Check size={15}/> Seat Reserved</span> : "Request Seat / RSVP"}</button>
    </div>
  </article>;
}

export default function App() {
  const [screen, setScreen] = useState("onboarding");
  const [name, setName] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [type, setType] = useState("solo");
  const [code, setCode] = useState("");
  const [interests, setInterests] = useState([INTERESTS[0], INTERESTS[5], INTERESTS[1]]);
  const [filter, setFilter] = useState("All My Vibes");
  const [reserved, setReserved] = useState([]);
  const [showPass, setShowPass] = useState(false);
  const [notice, setNotice] = useState("");
  const member = { name, city, type, code, interests };
  const visibleEvents = useMemo(() => EVENTS.filter(e => interests.includes(e.interest) && (filter === "All My Vibes" || e.interest === filter)), [interests, filter]);
  const enter = () => { if (!name.trim() || interests.length === 0) return; setScreen("dashboard"); setFilter("All My Vibes"); };
  const toggleReserve = id => { const exists = reserved.includes(id); setReserved(old => exists ? old.filter(x => x !== id) : [...old, id]); setNotice(exists ? "Your seat request has been withdrawn." : "Your seat request has been saved. Our concierge will confirm details."); setTimeout(() => setNotice(""), 3200); };

  return <div className="min-h-screen bg-[#FAF8F3] text-[#1E1E1E]">
    {screen === "onboarding" ? <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-col items-center text-center"><Brand/><p className="mt-4 max-w-xl font-serif text-lg italic leading-7 text-[#8A692D]">A Life Well Lived. Better Shared.</p><p className="mt-1 max-w-xl text-[13px] leading-6 text-[#6B665E]">Curated Experiences. Meaningful Connections. Exceptional Living.</p><div className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#E8DEC8] bg-white px-4 py-2 text-xs font-medium tracking-wide text-[#8A692D]"><Sparkles size={14}/> YOUR NEXT CHAPTER, BEAUTIFULLY SOCIAL</div></header>
      <section className="mt-9 rounded-[28px] border border-[#E8DEC8] bg-white p-5 shadow-[0_12px_45px_rgba(66,48,15,.055)] sm:p-9">
        <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#9E7B36]">A more interesting social circle</p><h1 className="mt-3 font-serif text-3xl leading-tight sm:text-[42px]">Good company. Great experiences. <span className="text-[#A7833F]">Your kind of club.</span></h1><p className="mt-3 text-[15px] leading-7 text-[#6B665E]">Tell us a little about yourself and what you love. We’ll shape a considered calendar of experiences around your interests.</p></div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <label className="block"><span className="mb-2 block text-sm font-semibold">Full name</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" className="h-13 w-full rounded-xl border border-[#E8DEC8] bg-[#FFFEFC] px-4 py-3.5 text-base outline-none transition focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15"/></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold">Your city</span><div className="relative"><select value={city} onChange={e => setCity(e.target.value)} className="h-13 w-full appearance-none rounded-xl border border-[#E8DEC8] bg-[#FFFEFC] px-4 py-3.5 text-base outline-none focus:border-[#C6A15B]">{CITIES.map(c => <option key={c}>{c}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-4 text-[#8A7751]" size={18}/></div></label>
        </div>
        <div className="mt-6"><div className="mb-3 text-sm font-semibold">How are you joining?</div><div className="grid grid-cols-2 gap-3"><button onClick={() => setType("solo")} className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-4 text-sm font-semibold ${type === "solo" ? "border-[#C6A15B] bg-[#F7F1E3] text-[#765A24]" : "border-[#E8DEC8] bg-white text-[#625D55]"}`}><Users size={17}/> Joining Solo</button><button onClick={() => setType("couple")} className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-4 text-sm font-semibold ${type === "couple" ? "border-[#C6A15B] bg-[#F7F1E3] text-[#765A24]" : "border-[#E8DEC8] bg-white text-[#625D55]"}`}><Heart size={17}/> Joining as a Couple</button></div></div>
        <div className="mt-6"><label className="mb-2 block text-sm font-semibold">Corporate privilege code <span className="font-normal text-[#928B80]">(optional)</span></label><input value={code} onChange={e => setCode(e.target.value)} placeholder="Have a Corporate Executive or Legacy Code? (Optional)" className="w-full rounded-xl border border-[#E8DEC8] bg-[#FFFEFC] px-4 py-3.5 text-[14px] outline-none focus:border-[#C6A15B]"/>{code.trim() && <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#D9C28F] bg-[#F7F1E3] px-3 py-1.5 text-xs font-semibold text-[#806127]"><Check size={14}/> Corporate Sponsored VIP Access Unlocked</div>}</div>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-2"><div><h2 className="font-serif text-2xl">What brings you to PriveeClub?</h2><p className="mt-1 text-sm text-[#777168]">Choose as many as you like. Your feed follows your vibe.</p></div><span className="text-xs font-medium text-[#9E7B36]">{interests.length} selected</span></div>
        <div className="mt-4"><InterestGrid selected={interests} setSelected={setInterests}/></div>
        {(!name.trim() || interests.length === 0) && <p className="mt-4 text-xs text-[#8A7751]">Enter your name and select at least one interest to continue.</p>}
        <button onClick={enter} disabled={!name.trim() || interests.length === 0} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-[#AE8945] disabled:cursor-not-allowed disabled:opacity-40">Enter PriveeClub <ArrowRight size={18}/></button>
        <p className="mt-4 text-center text-xs text-[#928B80]">A private community for curious minds and good company.</p>
      </section>
      <footer className="py-7 text-center text-xs text-[#9A9388]">PRIVEeCLUB · EXPERIENCES, CONNECTIONS, AND THE ART OF LIVING WELL</footer>
    </main> : <div>
      <nav className="sticky top-0 z-30 border-b border-[#E8DEC8] bg-[#FAF8F3]/95 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7"><Brand small/><div className="flex items-center gap-2"><span className="hidden rounded-full border border-[#E8DEC8] bg-white px-3 py-2 text-xs font-medium text-[#6B665E] sm:inline-flex items-center gap-1.5"><MapPin size={13} className="text-[#9E7B36]"/>{city}</span><button onClick={() => setScreen("onboarding")} className="rounded-xl border border-[#E8DEC8] bg-white px-3 py-2.5 text-xs font-semibold text-[#514B40] hover:border-[#C6A15B] sm:px-4 sm:text-sm"><SlidersHorizontal size={14} className="mr-1.5 inline"/>My Interests</button><button onClick={() => setShowPass(true)} className="rounded-xl bg-[#1E1E1E] px-3 py-2.5 text-xs font-semibold text-[#F7E8C5] hover:bg-[#38332A] sm:px-4 sm:text-sm"><Ticket size={14} className="mr-1.5 inline"/>My Member Pass</button></div></div></nav>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-11">
        <section className="relative overflow-hidden rounded-[28px] bg-[#25231F] px-6 py-8 text-white sm:px-10 sm:py-10"><div className="absolute -right-16 -top-32 h-80 w-80 rounded-full border border-[#C6A15B]/25"/><div className="absolute -right-4 -top-20 h-56 w-56 rounded-full border border-[#C6A15B]/25"/><div className="relative max-w-2xl"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-[#D9BD7D]"><Sparkles size={14}/> Your private calendar</div><h1 className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">Hello, {name.split(" ")[0] || "there"}. <span className="text-[#D9BD7D]">Your next great plan awaits.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/65">A handpicked mix of culture, conversation and memorable moments around {city}.</p><div className="mt-6 flex flex-wrap gap-2"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs">{type === "couple" ? "Couple membership" : "Solo membership"}</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs">{interests.length} interests selected</span></div></div></section>
        <section className="mt-9"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#9E7B36]">The club edit</p><h2 className="mt-2 font-serif text-3xl">Experiences worth stepping out for</h2><p className="mt-2 text-sm text-[#777168]">Curated around your interests in {city}.</p></div><div className="text-sm text-[#777168]">{visibleEvents.length} experiences</div></div>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-2">{["All My Vibes", ...interests].map(item => <button key={item} onClick={() => setFilter(item)} className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${filter === item ? "border-[#C6A15B] bg-[#F7F1E3] text-[#795D27]" : "border-[#E8DEC8] bg-white text-[#655F55] hover:border-[#C6A15B]"}`}>{item === "All My Vibes" ? item : item.split(" & ")[0]}</button>)}</div>
          {visibleEvents.length ? <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleEvents.map(event => <EventCard key={event.id} event={event} reserved={reserved.includes(event.id)} onReserve={toggleReserve}/>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#DCCDAE] bg-white p-10 text-center"><Sparkles className="mx-auto text-[#A7833F]"/><h3 className="mt-3 font-serif text-xl">Your next discovery is taking shape</h3><p className="mt-2 text-sm text-[#777168]">Choose another interest or edit your preferences to see more experiences.</p><button onClick={() => setScreen("onboarding")} className="mt-4 text-sm font-semibold text-[#8A692D] underline underline-offset-4">Edit my interests</button></div>}
        </section>
        <section className="mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-[#E8DEC8] bg-white p-5 sm:flex-row sm:items-center sm:p-7"><div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#F7F1E3] text-[#9E7B36]"><Crown size={23}/></div><div><h3 className="font-serif text-xl">Your place in the inner circle</h3><p className="mt-1 text-sm text-[#777168]">Keep your digital pass ready for partner venue check-in.</p></div></div><button onClick={() => setShowPass(true)} className="rounded-xl border border-[#C6A15B] px-5 py-3 text-sm font-semibold text-[#795D27] hover:bg-[#F7F1E3]">View Member Pass <ArrowRight size={16} className="ml-1 inline"/></button></section>
        <footer className="py-8 text-center text-xs text-[#9A9388]">PRIVEECLUB · A GOOD LIFE IS BETTER SHARED</footer>
      </main>
      {notice && <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-[#25231F] px-5 py-3 text-sm text-white shadow-xl">{notice}</div>}
      {showPass && <MemberPass member={member} onClose={() => setShowPass(false)}/>}
    </div>}
  </div>;
}
