import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaInstagram, FaGoogle, FaQuoteLeft } from "react-icons/fa";

// ─── DATA ──────────────────────────────────────────────────────────────────────
const testimonialsData = [
  {
    name: "Priyanka & Donendra", role: "Newlyweds", text: "We were honestly worried about managing so many vendors and wedding arrangements, but Dreamventz made everything so much easier. They guided us throughout the process, coordinated with vendors, and ensured everything was on track. On our wedding day, we could focus on celebrating with our family and friends instead of worrying about logistics. Thank you for helping us create memories we'll cherish forever.", rating: 5, company: "Private Wedding", eventType: "Wedding",
    bgImg: "/WeddingPD.JPG",
    platform: "Instagram", sourceLink: "https://www.instagram.com/reel/DEcMpF8JMNE/?igsh=NjEwdTBzeHN1bjBr",
  },
  {
    name: "Vasudev Classes", role: "Event Organizers", text: "Our farewell event turned out to be much more memorable than we imagined. Dreamventz helped us with venue coordination and event arrangements, ensuring everything went smoothly. Students and teachers enjoyed the celebration without any confusion or delays. The team was responsive, cooperative, and genuinely cared about making the event successful.", rating: 5, company: "Vasudev Classes", eventType: "Farewell",
    bgImg: "/Farewell.jpeg",
    platform: "Google", sourceLink: "https://g.page/r/dreamventz",
  },
  {
    name: "Prerna & Ashley", role: "Newlyweds", text: "Our church wedding was one of the most important days of our lives, and Dreamventz helped make it truly special. From coordinating vendors to handling event details, the team was always available and supportive. Everything flowed smoothly, allowing us to enjoy every moment with our loved ones. We couldn't have asked for a better experience.", rating: 5, company: "Church Wedding", eventType: "Wedding",
    bgImg: "/WFS1.jpeg",
    platform: "Instagram", sourceLink: "https://www.instagram.com/reel/DWIs_aEienv/?igsh=bXI3N2d2Z2R3OXVk",
  },
  {
    name: "Team Social Vibes", role: "Event Organizers", text: "We've worked with multiple vendors before, but our experience with Dreamventz stood out because of their dedication and professionalism. They helped us find and coordinate the venue, managed event requirements efficiently, and were always ready with solutions whenever challenges arose. Their support played a major role in the success of our gathering.", rating: 5, company: "Social Vibes", eventType: "Gathering",
    bgImg: "/candid1.jpeg",
    platform: "Instagram", sourceLink: "https://www.instagram.com/p/DJZGf_0IVOa/?igsh=MTd1NnQwbmY1emVrYg==",
  },
  {
    name: "Wealthgenics Team", role: "Event Organizers", text: "We needed a professional team that could help us execute our corporate event without last-minute hassles, and Dreamventz delivered exactly that. Their venue coordination and event support were excellent. The event was well-organized, our guests were comfortable, and the entire experience reflected professionalism. We look forward to working with them again.", rating: 5, company: "Wealthgenics", eventType: "Corporate",
    bgImg: "/corporate.jpg",
    platform: "Instagram", sourceLink: "https://www.instagram.com/reel/DXuV5dFibn5/?igsh=YjB1c2h0aHVsZDg2",
  },
  {
    name: "Anagha & Sairaj", role: "Newlyweds", text: "Our traditional Maharashtrian wedding was planned to perfection. From the beautiful floral arched mandap to the traditional rituals, the Dreamventz team handled everything with utmost respect for our culture and customs. The coordination was flawless and allowed us to focus completely on our ceremonies.", rating: 5, company: "Traditional Wedding", eventType: "Wedding",
    bgImg: "/angha1.png",
    platform: "Instagram", sourceLink: "https://www.instagram.com/dreamventzofficial",
  },
  {
    name: "Shweta & Rajesh", role: "Newlyweds", text: "Our wedding sangeet and outdoor celebrations were vibrant and filled with energy. Dreamventz designed the most colorful setting with smoke bomb entries, custom lighting, and fantastic music. The decor was breathtaking, and our guests are still talking about how well-organized the entire event was.", rating: 5, company: "Vibrant Wedding", eventType: "Wedding",
    bgImg: "/shweta.jpeg",
    platform: "Instagram", sourceLink: "https://www.instagram.com/dreamventzofficial",
  },
  {
    name: "Vikas Lohri Celebration", role: "Private Client", text: "Our family Lohri celebration was planned wonderfully. The bonfire setup, traditional seating, and music created a perfect festive vibe for our family and friends. The Dreamventz team was punctual, creative, and extremely cooperative throughout.", rating: 5, company: "Lohri Celebration", eventType: "Celebration",
    bgImg: "/candid2.jpeg",
    platform: "Instagram", sourceLink: "https://www.instagram.com/dreamventzofficial",
  },
];

const instagramPosts = [
  { id: 1, caption: "Just Engaged! 💍",         img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777441659/dreamventzofficial_1770814434_3830191543173054144_68262851524_sb10n7.jpg" },
  { id: 2, caption: "Sacred wedding rituals 🙏", img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777441659/dreamventzofficial_1775624858_3870544302686386074_68262851524_rjbfg9.jpg" },
  { id: 3, caption: "Venue goals ✨",            img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777441659/dreamventzofficial_1775488657_3869399898357503957_68262851524_k8h7wi.webp" },
  { id: 4, caption: "Haldi celebrations 🌈",    img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777441659/dreamventzofficial_1776233071_3875646367871831825_68262851524_igrd9p.jpg" },
  { id: 5, caption: "Magical first dance 💫",   img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777441659/dreamventzofficial_1775984483_3873561059420324606_68262851524_srnb0l.jpg" },
  { id: 6, caption: "Dream moments 🌟",         img: "https://res.cloudinary.com/dikgghv8c/image/upload/v1777444950/Screenshot_2026-04-29_120900_oimn7r.png" },
];

// ─── SUB-COMPONENTS ────────────────────────────────────────────────────────────
const Stars = ({ count = 5, size = 14 }) => (
  <div className="flex gap-0.5">
    {[...Array(count)].map((_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="#C9A227">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
  </div>
);

const PlatformBadge = ({ platform, className = "" }) => {
  const isInsta = platform === "Instagram";
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 bg-black/30 ${className}`}>
      {isInsta
        ? <FaInstagram className="text-pink-400" size={13} />
        : <FaGoogle className="text-blue-400" size={13} />
      }
      <span className="text-white text-[11px] font-semibold tracking-wide">
        {isInsta ? "Instagram" : "Google Review"}
      </span>
    </div>
  );
};

// ─── MAIN ──────────────────────────────────────────────────────────────────────
const Testimonials = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered,  setIsHovered]   = useState(false);
  const [fading,     setFading]      = useState(false);
  const [scrollY,    setScrollY]     = useState(0);
  const intervalRef = useRef(null);
  const heroRef     = useRef(null);

  // Parallax scroll
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (rawIdx) => {
    if (fading) return;
    setFading(true);
    setTimeout(() => {
      setActiveIndex((rawIdx + testimonialsData.length) % testimonialsData.length);
      setFading(false);
    }, 320);
  };

  useEffect(() => {
    if (!isHovered) {
      intervalRef.current = setInterval(() => goTo(activeIndex + 1), 5500);
    }
    return () => clearInterval(intervalRef.current);
  }, [isHovered, activeIndex]);

  const active = testimonialsData[activeIndex];

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');

        .dv-serif { font-family: 'Cormorant Garamond', serif; }
        .dv-sans  { font-family: 'DM Sans', sans-serif; }

        /* ── 3D Hero floating photo stack ── */
        .dv-perspective { perspective: 1400px; perspective-origin: 50% 40%; }

        .dv-photo-back {
          position: absolute;
          width: 220px; height: 290px;
          border-radius: 16px; overflow: hidden;
          transform: rotateY(-22deg) rotateX(8deg) translateZ(-40px) translateX(-24px) translateY(20px);
          box-shadow: -20px 20px 60px rgba(0,0,0,0.7);
          animation: dvFloatBack 7s ease-in-out infinite;
          border: 2px solid rgba(255,255,255,0.07);
        }
        .dv-photo-mid {
          position: absolute;
          width: 200px; height: 260px;
          border-radius: 16px; overflow: hidden;
          transform: rotateY(-8deg) rotateX(4deg) translateZ(10px) translateX(30px) translateY(-10px);
          box-shadow: -10px 16px 50px rgba(0,0,0,0.6);
          animation: dvFloatMid 6s ease-in-out infinite 0.8s;
          border: 2px solid rgba(255,255,255,0.10);
        }
        .dv-photo-front {
          position: absolute;
          width: 250px; height: 320px;
          border-radius: 20px; overflow: hidden;
          transform: rotateY(12deg) rotateX(-4deg) translateZ(60px) translateX(80px) translateY(-30px);
          box-shadow: 20px 30px 80px rgba(0,0,0,0.8);
          animation: dvFloatFront 8s ease-in-out infinite 1.6s;
          border: 2px solid rgba(201,162,39,0.25);
        }
        @keyframes dvFloatBack  { 0%,100% { transform: rotateY(-22deg) rotateX(8deg)  translateZ(-40px) translateX(-24px) translateY(20px);  } 50% { transform: rotateY(-22deg) rotateX(8deg)  translateZ(-40px) translateX(-24px) translateY(10px);  } }
        @keyframes dvFloatMid   { 0%,100% { transform: rotateY(-8deg)  rotateX(4deg)  translateZ(10px)  translateX(30px)  translateY(-10px); } 50% { transform: rotateY(-8deg)  rotateX(4deg)  translateZ(10px)  translateX(30px)  translateY(-22px); } }
        @keyframes dvFloatFront { 0%,100% { transform: rotateY(12deg)  rotateX(-4deg) translateZ(60px)  translateX(80px)  translateY(-30px); } 50% { transform: rotateY(12deg)  rotateX(-4deg) translateZ(60px)  translateX(80px)  translateY(-42px); } }

        /* ── Subtle noise grain overlay for hero ── */
        .dv-noise::after {
          content: '';
          position: absolute; inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E");
          pointer-events: none; z-index: 2; opacity: 0.4;
        }

        /* ── Featured card crossfade ── */
        .dv-fade-enter { animation: dvFadeIn  .35s ease both; }
        .dv-fade-exit  { animation: dvFadeOut .32s ease both; }
        @keyframes dvFadeIn  { from { opacity: 0; transform: scale(1.015); } to { opacity: 1; transform: scale(1); } }
        @keyframes dvFadeOut { from { opacity: 1; } to { opacity: 0; } }

        /* ── Review card ── */
        .dv-card {
          position: relative; overflow: hidden;
          border-radius: 20px; height: 340px;
          display: flex; flex-direction: column; justify-content: flex-end;
          cursor: pointer;
          transition: transform .4s cubic-bezier(.22,1,.36,1), box-shadow .4s ease;
          box-shadow: 0 4px 24px rgba(0,0,0,.45);
          text-decoration: none;
        }
        .dv-card:hover { transform: translateY(-8px) scale(1.02); box-shadow: 0 24px 56px rgba(0,0,0,.65); }
        .dv-card:hover .dv-card-img { transform: scale(1.1); }
        .dv-card:hover .dv-card-reveal { opacity: 1; }
        .dv-card-img { width:100%; height:100%; object-fit:cover; position:absolute; inset:0; transition: transform .6s ease; }
        .dv-card-reveal { 
          position: absolute; inset: 0; 
          background: rgba(11,113,185,.12);
          opacity: 0; transition: opacity .35s; 
          border: 1.5px solid rgba(201,162,39,.35);
          border-radius: 20px;
        }
        .dv-card-gradient { position:absolute; inset:0; background: linear-gradient(to top, #001B44 0%, #001B4490 45%, transparent 100%); }

        /* ── Insta grid ── */
        .dv-insta { position:relative; border-radius:14px; overflow:hidden; aspect-ratio:1; display:block; }
        .dv-insta img { width:100%; height:100%; object-fit:cover; transition:transform .5s ease; }
        .dv-insta:hover img { transform:scale(1.1); }
        .dv-insta-ov { position:absolute; inset:0; background:rgba(0,27,68,.82); opacity:0; transition:opacity .3s; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; padding:12px; }
        .dv-insta:hover .dv-insta-ov { opacity:1; }

        /* ── Dot nav ── */
        .dv-dot { border-radius:99px; transition: width .3s, background .3s; }
        .dv-dot-active { width:28px; height:8px; background:#C9A227; }
        .dv-dot-idle   { width:8px;  height:8px; background:rgba(255,255,255,0.25); }
        .dv-dot-idle:hover { background:rgba(255,255,255,0.5); }

        /* ── Animate in on load ── */
        @keyframes dvRise { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:none; } }
        .dv-rise { animation: dvRise .7s ease both; }
        .dv-rise-2 { animation: dvRise .7s .12s ease both; }
        .dv-rise-3 { animation: dvRise .7s .24s ease both; }
      `}</style>

      {/* ════════════════════════════════════════════════════
          HERO — 3D Floating Photo Stack
      ════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="dv-noise relative overflow-hidden bg-[#001B44] min-h-[88vh] flex items-center"
      >
        {/* Parallax background image */}
        <div
          className="absolute inset-0 z-0"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        >
          <img
            src="/WeddingPD.JPG"
            className="w-full h-full object-cover opacity-20"
            alt=""
            aria-hidden="true"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#001B44 30%,#003366 70%,#001B44 100%)" , opacity: 0.85 }} />
        </div>

        {/* Radial glow */}
        <div className="absolute top-1/3 right-1/3 w-[600px] h-[600px] rounded-full opacity-[0.12] pointer-events-none z-0"
          style={{ background: "radial-gradient(circle,#0B71B9,transparent 70%)" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* ── Left: text ── */}
            <div className="dv-sans">
              <span className="dv-rise inline-block text-[10px] font-bold tracking-[0.22em] uppercase px-4 py-2 rounded-full border border-[#C9A227]/35 bg-[#C9A227]/10 text-[#C9A227] mb-7">
                Client Testimonials
              </span>

              <h1 className="dv-serif dv-rise-2 text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.05] mb-6 drop-shadow-xl">
                Real stories,<br />
                <span className="text-[#C9A227] italic">real magic.</span>
              </h1>

              <p className="dv-rise-3 text-white/65 text-lg leading-relaxed max-w-md mb-10 font-light">
                Families, companies, and couples who trusted DreamVentz to bring their vision to life — in their own words.
              </p>

              {/* Social proof avatars */}
              <div className="dv-rise-3 flex items-center gap-5">
                <div className="flex -space-x-3">
                  {[11,12,13,14].map(i => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/80?img=${i}`}
                      alt=""
                      className="w-10 h-10 rounded-full border-2 border-[#001B44] object-cover"
                    />
                  ))}
                </div>
                <div>
                  <Stars count={5} size={16} />
                  <p className="text-white/75 text-sm mt-1 font-medium">500+ happy clients</p>
                </div>
              </div>

              {/* Platform trust badges */}
              <div className="mt-8 flex gap-3 flex-wrap dv-rise-3">
                <a href="https://g.page/r/dreamventz" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 border border-white/12 backdrop-blur-md hover:bg-white/14 transition-colors">
                  <FaGoogle className="text-blue-400" size={15} />
                  <span className="text-white/80 text-sm font-medium">Google Reviews</span>
                </a>
                <a href="https://www.instagram.com/dreamventzofficial" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 border border-white/12 backdrop-blur-md hover:bg-white/14 transition-colors">
                  <FaInstagram className="text-pink-400" size={15} />
                  <span className="text-white/80 text-sm font-medium">@dreamventzofficial</span>
                </a>
              </div>
            </div>

            {/* ── Right: 3D floating photo stack ── */}
            <div className="hidden lg:flex items-center justify-center h-[420px] dv-perspective relative">
              {/* Back photo */}
              <div className="dv-photo-back" style={{ left: "0px", top: "40px" }}>
                <img src="/shweta.jpeg" className="w-full h-full object-cover" alt="Event" />
                <div className="absolute inset-0 bg-[#001B44]/30" />
              </div>

              {/* Mid photo */}
              <div className="dv-photo-mid" style={{ left: "60px", top: "60px" }}>
                <img src="/candid1.jpeg" className="w-full h-full object-cover" alt="Event" />
                <div className="absolute inset-0 bg-[#001B44]/20" />
              </div>

              {/* Front photo — with quote overlay */}
              <div className="dv-photo-front" style={{ left: "100px", top: "10px" }}>
                <img src="/WeddingPD.JPG" className="w-full h-full object-cover" alt="Event" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top,rgba(0,27,68,.92) 0%,rgba(0,27,68,.35) 55%,transparent 100%)" }} />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <FaQuoteLeft className="text-[#C9A227] mb-2" size={18} />
                  <p className="dv-serif text-white italic text-[15px] leading-snug mb-3">
                    "They made every detail feel effortless."
                  </p>
                  <Stars count={5} size={12} />
                </div>
                {/* Gold corner accent */}
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full border-2 border-[#C9A227]/50 flex items-center justify-center bg-[#C9A227]/15">
                  <span className="text-[#C9A227] text-[10px] font-bold">5★</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade to body bg */}
        <div className="absolute bottom-0 left-0 right-0 h-24 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to bottom,transparent,#0d1117)" }} />
      </section>

      {/* ════════════════════════════════════════════════════
          STATS STRIP
      ════════════════════════════════════════════════════ */}
      <div className="dv-sans bg-[#0d1117] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5">
            {[
              { v: "14+",  l: "Events",        s: "Completed"   },
              { v: "5.0",  l: "Star Rating",   s: "Average"     },
              { v: "100%", l: "Satisfaction",  s: "Guaranteed"  },
              { v: "6+",   l: "Years",         s: "Experience"  },
            ].map(s => (
              <div key={s.l} className="py-7 px-6 text-center">
                <div className="dv-serif text-4xl font-bold text-[#C9A227]">{s.v}</div>
                <div className="text-white/75 text-sm font-medium mt-1">{s.l}</div>
                <div className="text-white/35 text-xs">{s.s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dv-sans max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">

        {/* ════════════════════════════════════════════════════
            FEATURED SLIDER — Full bleed BG + glassmorphism
        ════════════════════════════════════════════════════ */}
        <div className="mb-6" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
          <a
            href={active.sourceLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between relative rounded-3xl overflow-hidden cursor-pointer group h-[580px] sm:h-[480px] md:h-[450px] lg:h-[420px] w-full"
            style={{ boxShadow: "0 32px 80px rgba(0,0,0,.7)" }}
            aria-label={`${active.name} review on ${active.platform}`}
          >
            {/* Full-bleed background image — crossfade */}
            <div className="absolute inset-0">
              <img
                key={activeIndex}
                src={active.bgImg}
                alt=""
                aria-hidden="true"
                className={`w-full h-full object-cover ${fading ? "dv-fade-exit" : "dv-fade-enter"}`}
                style={{ filter: "brightness(0.55) saturate(1.1)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#001020] via-[#001020]/70 to-transparent" />
            </div>

            {/* Platform badge — top right */}
            <div className="absolute top-6 right-6 z-20">
              <PlatformBadge platform={active.platform} />
            </div>

            {/* Event type pill — top left */}
            <div className="absolute top-6 left-6 z-20">
              <span className="text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/35 text-[#C9A227]">
                {active.eventType}
              </span>
            </div>

            {/* Glassy content block */}
            <div className={`relative z-10 p-6 sm:p-8 md:p-14 flex-1 flex flex-col justify-between h-full w-full ${fading ? "dv-fade-exit" : "dv-fade-enter"}`}>
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex justify-center mb-4 md:mb-6 mt-8 sm:mt-4">
                  <FaQuoteLeft className="text-[#C9A227]/60" size={36} />
                </div>

                <blockquote className="dv-serif text-lg sm:text-2xl md:text-3xl text-white text-center leading-relaxed italic mb-6 md:mb-10 max-w-4xl mx-auto drop-shadow-md">
                  "{active.text}"
                </blockquote>
              </div>

              {/* Author row + CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-5 border-t border-white/10 pt-7">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 border border-[#C9A227]/40"
                    style={{ background: "rgba(201,162,39,0.2)", color: "#C9A227" }}
                  >
                    {active.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <div className="text-white font-semibold text-base leading-tight">{active.name}</div>
                    <div className="text-white/55 text-sm">{active.role} · {active.company}</div>
                  </div>
                </div>

                <div className="flex flex-col items-center sm:items-end gap-2">
                  <Stars count={active.rating} size={16} />
                  <span className="text-white/40 text-xs font-medium group-hover:text-[#C9A227] transition-colors">
                    Tap to view on {active.platform} →
                  </span>
                </div>
              </div>
            </div>
          </a>
        </div>

        {/* Dot navigation */}
        <div className="flex justify-center items-center gap-2.5 mb-20">
          {testimonialsData.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to review ${i + 1}`}
              className={`dv-dot ${i === activeIndex ? "dv-dot-active" : "dv-dot-idle"}`}
            />
          ))}
        </div>

        {/* ════════════════════════════════════════════════════
            ALL REVIEWS — Image cards with platform link
        ════════════════════════════════════════════════════ */}
        <div className="mb-24">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="dv-serif text-3xl sm:text-4xl text-white">All Reviews</h2>
              <p className="text-white/40 text-sm mt-1">Click any card to read the original review</p>
            </div>
            <div className="flex gap-2">
              <a href="https://g.page/r/dreamventz" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <FaGoogle className="text-blue-400" size={13} />
                <span className="text-white/60 text-xs font-medium hidden sm:block">Google</span>
              </a>
              <a href="https://www.instagram.com/dreamventzofficial" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <FaInstagram className="text-pink-400" size={13} />
                <span className="text-white/60 text-xs font-medium hidden sm:block">Instagram</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonialsData.map((t, i) => (
              <a
                key={i}
                href={t.sourceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="dv-card"
                aria-label={`${t.name}'s review on ${t.platform}`}
              >
                <img src={t.bgImg} alt={t.eventType} className="dv-card-img" />
                <div className="dv-card-gradient" />
                <div className="dv-card-reveal" />

                {/* Platform icon top-right */}
                <div className="absolute top-4 right-4 z-10">
                  <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/15 flex items-center justify-center">
                    {t.platform === "Instagram"
                      ? <FaInstagram className="text-pink-400" size={13} />
                      : <FaGoogle className="text-blue-400" size={13} />
                    }
                  </div>
                </div>

                {/* Event type pill top-left */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full bg-[#C9A227]/25 border border-[#C9A227]/30 text-[#C9A227]">
                    {t.eventType}
                  </span>
                </div>

                {/* Content */}
                <div className="relative z-10 p-5">
                  <Stars count={t.rating} size={12} />
                  <p className="text-white/85 text-sm mt-3 mb-4 line-clamp-3 leading-relaxed italic font-light">
                    "{t.text}"
                  </p>
                  <div className="border-t border-white/15 pt-3 flex items-center justify-between">
                    <div>
                      <div className="text-white font-semibold text-sm truncate">{t.name}</div>
                      <div className="text-white/45 text-xs mt-0.5">{t.role}</div>
                    </div>
                    <span className="text-[#C9A227]/70 text-xs">→</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════
            INSTAGRAM GRID
        ════════════════════════════════════════════════════ */}
        <div className="mb-24">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="dv-serif text-2xl sm:text-3xl text-white">From Our Instagram</h2>
              <p className="text-white/40 text-sm mt-1">Real moments from real events</p>
            </div>
            <a
              href="https://www.instagram.com/dreamventzofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-semibold text-[#C9A227] hover:opacity-70 transition-opacity"
            >
              <FaInstagram size={15} />
              @dreamventzofficial
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {instagramPosts.map(post => (
              <a
                key={post.id}
                href="https://www.instagram.com/dreamventzofficial"
                target="_blank"
                rel="noopener noreferrer"
                className="dv-insta"
              >
                <img src={post.img} alt={post.caption} />
                <div className="dv-insta-ov">
                  <FaInstagram className="text-white" size={22} />
                  <span className="text-white/90 text-xs text-center leading-tight">{post.caption}</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════
            CTA BAND
        ════════════════════════════════════════════════════ */}
        <div
          className="rounded-3xl overflow-hidden relative"
          style={{ background: "linear-gradient(135deg,#001B44 0%,#002D6E 50%,#0B71B9 100%)", boxShadow:"0 24px 64px rgba(0,0,0,.5)" }}
        >
          <div className="h-px w-full" style={{ background: "linear-gradient(90deg,transparent,#C9A227,transparent)" }} />

          {/* Subtle dot pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage:"radial-gradient(#fff 1px,transparent 1px)",backgroundSize:"24px 24px" }} />

          <div className="relative z-10 px-8 py-16 md:py-20 text-center">
            <span className="inline-block text-[10px] font-bold tracking-[0.22em] uppercase px-4 py-1.5 rounded-full border border-[#C9A227]/35 bg-[#C9A227]/10 text-[#C9A227] mb-5">
              Start Planning
            </span>
            <h2 className="dv-serif text-4xl md:text-5xl text-white mb-3 leading-snug">
              Ready to create your<br />
              <span className="text-[#C9A227] italic">dream event?</span>
            </h2>
            <p className="text-white/50 mb-10 max-w-md mx-auto text-sm leading-relaxed">
              Join our satisfied clients. From first inquiry to final curtain, we handle everything.
            </p>
            <button
              onClick={() => navigate("/event-planning-services")}
              className="inline-flex items-center gap-3 bg-[#C9A227] hover:bg-[#b8911f] text-[#001B44] font-bold px-10 py-4 rounded-xl transition-all duration-300 hover:scale-[1.03] text-sm shadow-lg"
            >
              Plan Your Event
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
            </button>
          </div>

          <div className="h-px w-full" style={{ background:"linear-gradient(90deg,transparent,#C9A227,transparent)" }} />
        </div>

      </div>
    </div>
  );
};

export default Testimonials;