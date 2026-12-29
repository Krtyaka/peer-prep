import React, { useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check, ChevronDown, CircleHelp, Compass, GraduationCap, Leaf, Menu, Moon, Search, Settings2, ShieldCheck, Sun, Users, X, SlidersHorizontal, MapPin, Clock3, CheckCircle2, Send, Plus, CalendarClock, MessageSquareText, Star } from "lucide-react";

function Brand({ compact = false }) {
  return (
    <a
      className={`brand ${compact ? "brand-compact" : ""}`}
      href="#home"
      aria-label="PeerPrep home"
    >
      <span className="brand-mark">
        <Users size={19} strokeWidth={1.8} />
      </span>
      <span>
        peerprep<span className="brand-period">.</span>
      </span>
    </a>
  );
}

function ThemeButton({ theme, onToggle }) {
  return (
    <button
      className="icon-button theme-button"
      onClick={onToggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

function Header({ theme, onToggle, onEnter }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <div className="announcement">
        <span>Make your next move a shared one.</span>
        <span className="announcement-divider">|</span>
        <span>
          Built for the journey to your first role <ArrowUpRight size={12} />
        </span>
      </div>
      <header className="site-header" id="home">
        <div className="header-inner">
          <Brand />
          <nav
            className={`main-nav ${menuOpen ? "nav-open" : ""}`}
            aria-label="Main navigation"
          >
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#discover" onClick={() => setMenuOpen(false)}>
              Find your people
            </a>
            <a href="#circles" onClick={() => setMenuOpen(false)}>
              Study circles
            </a>
            <a href="#about" onClick={() => setMenuOpen(false)}>
              Our approach
            </a>
          </nav>
          <div className="header-actions">
            <ThemeButton theme={theme} onToggle={onToggle} />
            <button className="text-action" onClick={onEnter}>
              Explore dashboard
            </button>
            <button
              className="button button-primary header-cta"
              onClick={onEnter}
            >
              Get started <ArrowUpRight size={15} />
            </button>
          </div>
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}

function HeroArt() {
  return (
    <div
      className="hero-art"
      aria-label="Illustration of students exchanging skills"
    >
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />
      <div className="art-side-note">GOOD PEOPLE. GOOD PROGRESS.</div>
      <div className="art-note note-top">
        <span className="note-dot" /> A little further, together.
      </div>
      <div className="art-main-card">
        <div className="art-card-top">
          <span>YOUR LEARNING NETWORK</span>
          <span className="art-live">
            <i /> ACTIVE
          </span>
        </div>
        <div className="art-people">
          <div className="art-person person-one">
            <div className="portrait portrait-green">AM</div>
            <strong>Aarav</strong>
            <small>Java · DSA</small>
          </div>
          <div className="exchange-mark">
            <ArrowRight size={22} />
          </div>
          <div className="art-person person-two">
            <div className="portrait portrait-coral">IK</div>
            <strong>Isha</strong>
            <small>React · UI</small>
          </div>
        </div>
        <div className="art-skill-row">
          <span>SKILL EXCHANGE</span>
          <span className="skill-line" />
          <span className="skill-status">
            <Check size={12} /> MUTUAL
          </span>
        </div>
      </div>
      <div className="art-mini-card mini-left">
        <span className="mini-icon mini-sage">
          <BookOpen size={16} />
        </span>
        <span>
          <strong>Study circle</strong>
          <small>8 learners · DSA</small>
        </span>
      </div>
      <div className="art-mini-card mini-bottom">
        <span className="mini-icon mini-peach">
          <CalendarDays size={16} />
        </span>
        <span>
          <strong>Mock interview</strong>
          <small>Practice with a peer</small>
        </span>
      </div>
      <div className="art-note note-bottom">
        <span className="check-ring">
          <Check size={13} />
        </span>
        <span>
          <strong>Progress feels better</strong>
          <small>when it is shared.</small>
        </span>
        <Leaf size={18} className="note-leaf" />
      </div>
    </div>
  );
}


export { Brand, ThemeButton, Header, HeroArt };
