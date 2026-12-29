import React, { useState } from "react";
import { ArrowLeft, ArrowUpRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { loginAccount, registerAccount, setAccessToken } from "../services/api.js";
import "./AuthPage.css";

export default function AuthPage({ onBack, onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [course, setCourse] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const result = mode === "register"
        ? await registerAccount({ full_name: name.trim(), email: email.trim(), password, university: university.trim() || null, course: course.trim() || null })
        : await loginAccount({ email: email.trim(), password });
      setAccessToken(result.access_token);
      onAuthenticated(result.student);
    } catch (err) {
      setError(err.message || "Unable to continue. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-shell">
      <div className="auth-top"><button className="auth-back" onClick={onBack}><ArrowLeft size={16}/> Back to PeerPrep</button><span>PEERPREP / YOUR NEXT CHAPTER</span></div>
      <section className="auth-layout">
        <div className="auth-story">
          <div className="auth-eyebrow">A MORE HUMAN WAY TO PREPARE</div>
          <h1>Progress feels different when you <em>share it.</em></h1>
          <p>Find your people, exchange strengths and make your placement preparation count.</p>
          <div className="auth-rule"><span>01</span><span>Connect with peers who share your ambition.</span></div>
          <div className="auth-rule"><span>02</span><span>Practise together and keep moving forward.</span></div>
        </div>
        <div className="auth-panel">
          <div className="auth-panel-kicker">WELCOME TO PEERPREP</div>
          <h2>{mode === "login" ? "Welcome back." : "Create your account."}</h2>
          <p>{mode === "login" ? "Sign in to continue your preparation journey." : "A few details to get your learning journey started."}</p>
          <div className="auth-tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => {setMode("login");setError("");}}>Sign in</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => {setMode("register");setError("");}}>Create account</button>
          </div>
          <form onSubmit={submit}>
            {mode === "register" && <>
              <label>FULL NAME<div className="auth-input"><UserRound size={16}/><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" minLength="2" maxLength="120" required /></div></label>
              <label>UNIVERSITY <span className="auth-optional">OPTIONAL</span><input className="auth-plain-input" value={university} onChange={e=>setUniversity(e.target.value)} placeholder="Your university" maxLength="160"/></label>
              <label>COURSE <span className="auth-optional">OPTIONAL</span><input className="auth-plain-input" value={course} onChange={e=>setCourse(e.target.value)} placeholder="Your course" maxLength="120"/></label>
            </>}
            <label>EMAIL ADDRESS<div className="auth-input"><Mail size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required /></div></label>
            <label>PASSWORD<div className="auth-input"><LockKeyhole size={16}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength="8" required /></div></label>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="auth-submit" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in to PeerPrep" : "Create account"} <ArrowUpRight size={17}/></button>
          </form>
          <div className="auth-footnote">Your password is securely hashed before it is stored.</div>
        </div>
      </section>
    </main>
  );
}
