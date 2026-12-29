import React, { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  GraduationCap,
  Leaf,
  Menu,
  Moon,
  Search,
  Settings2,
  ShieldCheck,
  Sun,
  Users,
  X,
  SlidersHorizontal,
  MapPin,
  Clock3,
  CheckCircle2,
  Send,
  Plus,
  CalendarClock,
  MessageSquareText,
  Star,
} from "lucide-react";
import { Brand, HeroArt } from "../components/Shared.jsx";
import { peers } from "../data/demoData.js";

function LandingPage({ onEnter }) {
  return (
    <main>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> PREPARE WITH PEOPLE WHO GET IT
          </div>
          <h1>
            The right people can change the way you <em>prepare.</em>
          </h1>
          <p className="hero-description">
            Find learning partners, exchange what you know, and build the
            confidence to take on your next opportunity.
          </p>
          <div className="hero-actions">
            <button
              className="button button-primary button-large"
              onClick={onEnter}
            >
              Find your people <ArrowUpRight size={17} />
            </button>
            <a className="inline-link" href="#how-it-works">
              See how it works <ArrowRight size={15} />
            </a>
          </div>
          <div className="hero-assurance">
            <span className="assurance-icon">
              <ShieldCheck size={18} />
            </span>
            <span>
              <strong>Preparation is better together.</strong>
              <small>Real peers. Shared goals. Progress you can see.</small>
            </span>
          </div>
        </div>
        <HeroArt />
      </section>

      <section className="proof-strip">
        <div className="section-wrap proof-inner">
          <span>MADE FOR THE PLACEMENT JOURNEY</span>
          <div>
            <span>Find your match</span>
            <i />
            <span>Practise together</span>
            <i />
            <span>Move forward</span>
          </div>
        </div>
      </section>

      <section className="intro-section section-wrap" id="how-it-works">
        <div className="section-kicker">
          A MORE HUMAN WAY TO PREPARE <span>01 / THE IDEA</span>
        </div>
        <div className="intro-grid">
          <h2>
            Good preparation
            <br />
            is rarely a solo act.
          </h2>
          <div>
            <p>
              Everyone has something to teach. Everyone has something to learn.
              PeerPrep brings those two things together, making it easier to
              find the right people and make your preparation count.
            </p>
            <a className="inline-link" href="#discover">
              Get to know PeerPrep <ArrowRight size={15} />
            </a>
          </div>
        </div>
        <div className="feature-grid">
          <article className="feature feature-dark">
            <div className="feature-index">01</div>
            <div className="feature-symbol">
              <Users size={24} />
            </div>
            <h3>
              Find your kind
              <br />
              of people.
            </h3>
            <p>
              Meet peers whose strengths, goals and learning interests
              complement your own.
            </p>
            <a href="#discover" aria-label="Discover peers">
              <ArrowUpRight size={19} />
            </a>
          </article>
          <article className="feature feature-sage">
            <div className="feature-index">02</div>
            <div className="feature-symbol">
              <GraduationCap size={25} />
            </div>
            <h3>
              Learn by
              <br />
              sharing.
            </h3>
            <p>
              Exchange skills, practise interviews and make room for different
              perspectives.
            </p>
            <a href="#circles" aria-label="Explore study circles">
              <ArrowUpRight size={19} />
            </a>
          </article>
          <article className="feature feature-peach">
            <div className="feature-index">03</div>
            <div className="feature-symbol">
              <Compass size={24} />
            </div>
            <h3>
              Keep moving
              <br />
              forward.
            </h3>
            <p>
              Set your own goals and see the small steps adding up over time.
            </p>
            <a href="#about" aria-label="Learn about progress">
              <ArrowUpRight size={19} />
            </a>
          </article>
        </div>
      </section>

      <section className="discover-section" id="discover">
        <div className="section-wrap discover-inner">
          <div>
            <div className="section-kicker">
              THE RIGHT CONNECTION CHANGES THINGS <span>02 / DISCOVER</span>
            </div>
            <h2>
              Different strengths.
              <br />
              <em>Shared ambition.</em>
            </h2>
            <p>
              Whether you want to exchange skills or find someone to practise
              with, start with people who are moving in a similar direction.
            </p>
            <button className="button button-primary" onClick={onEnter}>
              Explore peer matching <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="discover-list">
            {peers.slice(0, 2).map((peer) => (
              <div className="discover-person" key={peer.name}>
                <div className={`avatar avatar-${peer.tone}`}>
                  {peer.initials}
                </div>
                <div className="discover-person-info">
                  <strong>{peer.name}</strong>
                  <span>
                    {peer.strength} <b>·</b> Looking to learn {peer.learning}
                  </span>
                </div>
                <div className="match-label">
                  <strong>{peer.match}%</strong>
                  <small>compatibility</small>
                </div>
              </div>
            ))}
            <div className="discover-foot">
              MATCHING IS BASED ON SKILLS, GOALS AND SHARED INTERESTS{" "}
              <ArrowUpRight size={14} />
            </div>
          </div>
        </div>
      </section>

      <section className="closing-section section-wrap" id="circles">
        <div className="closing-panel">
          <div className="closing-kicker">YOUR NEXT CHAPTER STARTS HERE</div>
          <h2>
            Make room for
            <br />
            <em>better together.</em>
          </h2>
          <p>
            Build your circle, find your practice partner and make preparation a
            little less solitary.
          </p>
          <button className="button button-light" onClick={onEnter}>
            Step into PeerPrep <ArrowUpRight size={16} />
          </button>
          <span className="closing-mark">P.</span>
        </div>
      </section>
      <footer className="site-footer section-wrap" id="about">
        <Brand compact />
        <span>Thoughtful preparation, shared progress.</span>
        <span>© 2026 PeerPrep</span>
      </footer>
    </main>
  );
}

export default LandingPage;
