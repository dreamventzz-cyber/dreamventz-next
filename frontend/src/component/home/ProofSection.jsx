// PATH: client/src/component/home/ProofSection.jsx
// Phase 3 FINAL — Desktop masonry + Mobile horizontal snap-scroll reel

import React, { useState, useRef, useEffect } from 'react';
import { FaStar, FaTimes, FaInstagram, FaMapMarkerAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// ─── DATA ───────────────────────────────────────────────────────────────────────
const PORTFOLIO = [
  {
    id: 1,
    type: 'video',
    src: '/testimonials/movie.mp4.mp4',
    poster: '/testimonials/movie.png?auto=compress&w=800',
    label: 'Wedding', title: 'Anjali & Rahul', location: 'Udaipur',
    quote: 'DreamVentz made our destination wedding completely stress-free.', rating: 5,
  },
  {
    id: 2,
    type: 'image',
    src: '/testimonials/fintech.png?auto=compress&w=800',
    label: 'Corporate', title: 'FinTech Summit 2026', location: 'Mumbai',
    quote: 'Flawless execution. The AV setup never dropped once.', rating: 5,
  },
  {
    id: 3,
    type: 'image',
    src: 'https://images.pexels.com/photos/1763068/pexels-photo-1763068.jpeg?auto=compress&w=800',
    label: 'College Fest', title: 'Symbiosis Cultural Fest', location: 'Pune',
    quote: 'Crowd control and artist logistics — handled like absolute pros.', rating: 5,
  },
  {
    id: 4,
    type: 'video',
    src: '/testimonials/mov_bbb.mp4',
    poster: '/testimonials/mov_bbb.png?auto=compress&w=800',
    label: 'Anniversary', title: 'Mehta 25th Anniversary', location: 'Pune',
    quote: 'The live band they recommended was the absolute highlight.', rating: 5,
  },
  {
    id: 5,
    type: 'image',
    src: '/testimonials/pexels-photo-587741.png?auto=compress&w=800',
    label: 'Wedding', title: 'Sharma x Kapoor', location: 'Jaipur',
    quote: 'Every detail, every flower — exactly as we dreamed.', rating: 5,
  },
  {
    id: 6,
    type: 'image',
    src: 'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&w=800',
    label: 'Engagement', title: 'Rooftop 30th Bash', location: 'Mumbai',
    quote: 'The most Instagrammable party setup I have ever seen.', rating: 5,
  },
];

// ─── STARS ──────────────────────────────────────────────────────────────────────
function Stars({ count = 5 }) {
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {[...Array(count)].map((_, i) => (
        <FaStar key={i} style={{ color: '#C9A227', fontSize: 12 }} />
      ))}
    </div>
  );
}

// ─── DESKTOP TILE ────────────────────────────────────────────────────────────────
function Tile({ item, height, onClick }) {
  const videoRef = useRef(null);
  useEffect(() => {
    if (item.type === 'video' && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [item.type]);

  return (
    <div
      onClick={() => onClick(item)}
      style={{ position: 'relative', width: '100%', height, borderRadius: 16, overflow: 'hidden', background: '#0f1c33', cursor: 'pointer' }}
      className="group"
    >
      {item.type === 'image' ? (
        <img src={item.src} alt={item.title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          className="transition-transform duration-700 group-hover:scale-105" loading="lazy" />
      ) : (
        <video ref={videoRef} src={item.src} poster={item.poster} muted loop playsInline autoPlay
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          className="transition-transform duration-700 group-hover:scale-105" />
      )}

      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,27,68,0.95) 0%, rgba(0,27,68,0.15) 55%, transparent 100%)', pointerEvents: 'none' }} />

      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
        <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '3px 10px', borderRadius: 20, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}>
          {item.label}
        </span>
        {item.type === 'video' && (
          <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '3px 8px', borderRadius: 20, background: 'rgba(201,162,39,0.25)', backdropFilter: 'blur(8px)', color: '#C9A227', border: '1px solid rgba(201,162,39,0.4)' }}>
            ● Live
          </span>
        )}
      </div>

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '14px 16px' }}>
        <p style={{ fontFamily: 'Georgia, serif', color: '#fff', fontSize: 15, fontWeight: 700, margin: '0 0 4px', lineHeight: 1.3 }}>{item.title}</p>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, margin: '0 0 6px' }}>
          <FaMapMarkerAlt style={{ color: '#C9A227', fontSize: 9 }} /> {item.location}
        </p>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontStyle: 'italic', lineHeight: 1.5, marginBottom: 6 }}>"{item.quote}"</p>
          <Stars count={item.rating} />
        </div>
      </div>
    </div>
  );
}

// ─── MOBILE STORY CARD (tall, snap-scrollable) ──────────────────────────────────
function StoryCard({ item, isActive, onClick }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (item.type === 'video' && videoRef.current) {
      if (isActive) videoRef.current.play().catch(() => {});
      else { videoRef.current.pause(); videoRef.current.currentTime = 0; }
    }
  }, [isActive, item.type]);

  return (
    <div
      onClick={() => onClick(item)}
      style={{
        position: 'relative',
        width: '78vw',
        maxWidth: 300,
        height: 420,
        borderRadius: 20,
        overflow: 'hidden',
        flexShrink: 0,
        cursor: 'pointer',
        background: '#0f1c33',
        border: isActive ? '2px solid #C9A227' : '2px solid rgba(255,255,255,0.06)',
        transition: 'transform 0.35s ease, border 0.35s ease',
        transform: isActive ? 'scale(1.03)' : 'scale(0.95)',
        boxShadow: isActive ? '0 20px 60px rgba(201,162,39,0.25)' : '0 4px 20px rgba(0,0,0,0.4)',
      }}
    >
      {/* Media */}
      {item.type === 'image' ? (
        <img src={item.src} alt={item.title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          loading="lazy" />
      ) : (
        <video ref={videoRef} src={item.src} poster={item.poster} muted loop playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      )}

      {/* Gradient — heavier at bottom for text readability */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,15,40,0.97) 0%, rgba(0,15,40,0.35) 50%, transparent 100%)', pointerEvents: 'none' }} />

      {/* Progress bar at top (decorative, gold = active) */}
      <div style={{ position: 'absolute', top: 10, left: 12, right: 12, display: 'flex', gap: 4 }}>
        {PORTFOLIO.map((p, i) => (
          <div key={p.id} style={{ flex: 1, height: 2.5, borderRadius: 2, background: p.id === item.id ? '#C9A227' : 'rgba(255,255,255,0.2)', transition: 'background 0.3s' }} />
        ))}
      </div>

      {/* Top badges */}
      <div style={{ position: 'absolute', top: 24, left: 14, display: 'flex', gap: 6, alignItems: 'center' }}>
        <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '3px 10px', borderRadius: 20, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(10px)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}>
          {item.label}
        </span>
        {item.type === 'video' && (
          <span style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', padding: '3px 8px', borderRadius: 20, background: 'rgba(201,162,39,0.3)', color: '#C9A227', border: '1px solid rgba(201,162,39,0.5)' }}>
            ● Live
          </span>
        )}
      </div>

      {/* Bottom content */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 18px' }}>
        <Stars count={item.rating} />
        <p style={{ fontFamily: 'Georgia, serif', color: '#fff', fontSize: 18, fontWeight: 700, margin: '8px 0 4px', lineHeight: 1.25 }}>{item.title}</p>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 }}>
          <FaMapMarkerAlt style={{ color: '#C9A227', fontSize: 10 }} /> {item.location}
        </p>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 10 }}>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, fontStyle: 'italic', lineHeight: 1.55, margin: 0 }}>
            "{item.quote}"
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── MOBILE REEL ────────────────────────────────────────────────────────────────
function MobileReel({ onOpen }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollRef = useRef(null);

  // Detect which card is centered using IntersectionObserver
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const children = Array.from(container.children);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = children.indexOf(entry.target);
            if (idx !== -1) setActiveIdx(idx);
          }
        });
      },
      { root: container, threshold: 0.6 }
    );
    children.forEach(child => observer.observe(child));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (idx) => {
    const container = scrollRef.current;
    if (!container) return;
    const child = container.children[idx];
    if (child) child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div>
      {/* Scroll reel */}
      <div
        ref={scrollRef}
        style={{
          display: 'flex',
          gap: 14,
          overflowX: 'auto',
          paddingLeft: 'calc(50vw - 39vw)',
          paddingRight: 'calc(50vw - 39vw)',
          paddingTop: 8,
          paddingBottom: 20,
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        className="hide-scrollbar"
      >
        {PORTFOLIO.map((item, i) => (
          <div key={item.id} style={{ scrollSnapAlign: 'center', flexShrink: 0 }}>
            <StoryCard item={item} isActive={i === activeIdx} onClick={onOpen} />
          </div>
        ))}
      </div>

      {/* Dot indicators + arrows */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 4 }}>
        <button
          onClick={() => scrollTo(Math.max(0, activeIdx - 1))}
          disabled={activeIdx === 0}
          style={{ background: 'none', border: 'none', color: activeIdx === 0 ? 'rgba(255,255,255,0.2)' : '#C9A227', cursor: activeIdx === 0 ? 'default' : 'pointer', fontSize: 14 }}
        >
          <FaChevronLeft />
        </button>

        {PORTFOLIO.map((_, i) => (
          <div
            key={i}
            onClick={() => scrollTo(i)}
            style={{
              width: i === activeIdx ? 20 : 7,
              height: 7,
              borderRadius: 4,
              background: i === activeIdx ? '#C9A227' : 'rgba(255,255,255,0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          />
        ))}

        <button
          onClick={() => scrollTo(Math.min(PORTFOLIO.length - 1, activeIdx + 1))}
          disabled={activeIdx === PORTFOLIO.length - 1}
          style={{ background: 'none', border: 'none', color: activeIdx === PORTFOLIO.length - 1 ? 'rgba(255,255,255,0.2)' : '#C9A227', cursor: activeIdx === PORTFOLIO.length - 1 ? 'default' : 'pointer', fontSize: 14 }}
        >
          <FaChevronRight />
        </button>
      </div>

      {/* Swipe hint */}
      <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: 11, marginTop: 10, letterSpacing: '0.05em' }}>
        ← swipe to explore →
      </p>
    </div>
  );
}

// ─── LIGHTBOX ────────────────────────────────────────────────────────────────────
function Lightbox({ item, items, onClose, onNav }) {
  const idx = items.findIndex(i => i.id === item.id);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onClose, onNav]);

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,13,33,0.95)', backdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <div
        style={{ position: 'relative', width: '100%', maxWidth: 760, borderRadius: 20, overflow: 'hidden', background: '#001B44', border: '1px solid rgba(201,162,39,0.25)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ position: 'relative', aspectRatio: '16/9' }}>
          {item.type === 'image' ? (
            <img src={item.src} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          ) : (
            <video key={item.id} src={item.src} poster={item.poster} controls autoPlay style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          )}
          {idx > 0 && (
            <button onClick={() => onNav(-1)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,27,68,0.85)', border: '1px solid rgba(201,162,39,0.3)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <FaChevronLeft />
            </button>
          )}
          {idx < items.length - 1 && (
            <button onClick={() => onNav(1)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,27,68,0.85)', border: '1px solid rgba(201,162,39,0.3)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <FaChevronRight />
            </button>
          )}
          <button onClick={onClose} style={{ position: 'absolute', top: 12, right: 12, width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,27,68,0.9)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <FaTimes />
          </button>
        </div>
        <div style={{ padding: '16px 20px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontFamily: 'Georgia, serif', color: '#fff', fontSize: 18, fontWeight: 700, margin: 0 }}>{item.title}</p>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <FaMapMarkerAlt style={{ color: '#C9A227', fontSize: 10 }} /> {item.location}
            </p>
          </div>
          <Stars count={item.rating} />
        </div>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontStyle: 'italic', padding: '0 20px 16px', lineHeight: 1.6 }}>"{item.quote}"</p>
        <div style={{ display: 'flex', gap: 8, padding: '0 20px 20px', overflowX: 'auto' }}>
          {items.map((t, i) => (
            <div key={t.id} onClick={() => onNav(i - idx)}
              style={{ flexShrink: 0, width: 52, height: 52, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', border: t.id === item.id ? '2px solid #C9A227' : '2px solid rgba(255,255,255,0.1)', opacity: t.id === item.id ? 1 : 0.4, transition: 'all 0.2s' }}>
              <img src={t.poster || t.src} alt={t.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────────────────────────
export default function ProofSection() {
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState(null);

  const navLightbox = (delta) => {
    const idx = PORTFOLIO.findIndex(i => i.id === lightbox.id);
    const next = PORTFOLIO[idx + delta];
    if (next) setLightbox(next);
  };

  return (
    <>
      {/* Hide scrollbar globally for reel */}
      <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }`}</style>

      <section style={{ background: '#020d1f', padding: '64px 0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ padding: '0 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 36 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <FaInstagram style={{ color: '#C9A227', fontSize: 15 }} />
                <span style={{ color: '#C9A227', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                  @dreamventz · Live Portfolio
                </span>
              </div>
              <h2 style={{ fontFamily: 'Georgia, serif', color: '#e8dfc8', fontSize: 'clamp(26px, 4vw, 48px)', fontWeight: 700, lineHeight: 1.2, margin: 0 }}>
                Moments That <span style={{ color: '#C9A227' }}>Made History</span>
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: 14, marginTop: 10, lineHeight: 1.6, maxWidth: 420 }}>
                Every frame here is a real story. Tap to relive it.
              </p>
            </div>
            <button
              onClick={() => { navigate('/testimonials'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              style={{ color: '#C9A227', fontSize: 13, fontWeight: 700, background: 'none', border: 'none', borderBottom: '1px solid rgba(201,162,39,0.35)', paddingBottom: 2, cursor: 'pointer' }}
            >
              All testimonials →
            </button>
          </div>

          {/* MOBILE: horizontal snap-scroll story reel */}
          <div className="lg:hidden">
            <MobileReel onOpen={setLightbox} />
          </div>

          {/* DESKTOP: masonry layout */}
          <div className="hidden lg:block" style={{ padding: '0 20px' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <Tile item={PORTFOLIO[0]} height={460} onClick={setLightbox} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Tile item={PORTFOLIO[1]} height={220} onClick={setLightbox} />
                <Tile item={PORTFOLIO[2]} height={220} onClick={setLightbox} />
              </div>
              <div style={{ flex: 1 }}>
                <Tile item={PORTFOLIO[3]} height={460} onClick={setLightbox} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
              <div style={{ flex: 1 }}><Tile item={PORTFOLIO[4]} height={200} onClick={setLightbox} /></div>
              <div style={{ flex: 1 }}><Tile item={PORTFOLIO[5]} height={200} onClick={setLightbox} /></div>
            </div>
          </div>

          {/* Instagram CTA */}
          <div style={{ margin: '20px 20px 0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '14px 20px', borderRadius: 16, background: 'rgba(201,162,39,0.05)', border: '1px solid rgba(201,162,39,0.12)' }}>
            <FaInstagram style={{ color: '#C9A227', fontSize: 17 }} />
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Follow us live on Instagram</span>
            <a href="https://instagram.com/dreamventz" target="_blank" rel="noopener noreferrer" style={{ color: '#C9A227', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
              @dreamventz →
            </a>
          </div>

        </div>
      </section>

      {lightbox && (
        <Lightbox item={lightbox} items={PORTFOLIO} onClose={() => setLightbox(null)} onNav={navLightbox} />
      )}
    </>
  );
}