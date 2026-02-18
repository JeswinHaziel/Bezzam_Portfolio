import { useState, useEffect, useRef } from "react";

const CERTIFICATIONS = [
  "Python Essentials 1",
  "Java Programming Fundamentals",
  "Tableau In 7 Steps",
  "Generative AI for Beginners",
  "AWS Academy Cloud Foundations",
];

const SKILLS = [
  { name: "Artificial Intelligence", level: 85 },
  { name: "Data Science", level: 80 },
  { name: "Python", level: 88 },
  { name: "Java", level: 75 },
  { name: "Machine Learning", level: 78 },
  { name: "Tableau", level: 70 },
  { name: "AWS Cloud", level: 65 },
  { name: "Generative AI", level: 72 },
];

function GlitchText({ text, className = "" }) {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 200);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);
  return (
    <span className={`glitch-wrapper ${className}`} data-text={text}>
      <span className={glitch ? "glitch-active" : ""}>{text}</span>
    </span>
  );
}

function AnimatedBar({ level, delay = 0 }) {
  const [width, setWidth] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setTimeout(() => setWidth(level), delay); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [level, delay]);
  return (
    <div ref={ref} style={{
      height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px",
      overflow: "hidden", position: "relative"
    }}>
      <div style={{
        height: "100%", width: `${width}%`, transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)",
        background: "linear-gradient(90deg, #e00, #ff4444)",
        boxShadow: "0 0 12px rgba(220,0,0,0.8)", borderRadius: "2px"
      }} />
    </div>
  );
}

function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220,0,0,${p.opacity})`;
        ctx.fill();
      });
      particles.forEach((p, i) => particles.slice(i + 1).forEach(q => {
        const dx = p.x - q.x, dy = p.y - q.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(220,0,0,${0.15 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5; ctx.stroke();
        }
      }));
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

function SocialIcon({ href, label, children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a href={href} target="_blank" rel="noreferrer"
      aria-label={label}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 52, height: 52, borderRadius: "50%",
        border: `2px solid ${hovered ? "#e00" : "rgba(220,0,0,0.3)"}`,
        background: hovered ? "rgba(220,0,0,0.15)" : "rgba(10,10,10,0.6)",
        color: hovered ? "#ff4444" : "#888",
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        transform: hovered ? "translateY(-4px) scale(1.1)" : "none",
        boxShadow: hovered ? "0 8px 24px rgba(220,0,0,0.4), 0 0 0 4px rgba(220,0,0,0.08)" : "none",
        textDecoration: "none", fontSize: 22, cursor: "pointer",
      }}>
      {children}
    </a>
  );
}

function DropMessageModal({ onClose }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | typing | sending | success | error
  const [aiReply, setAiReply] = useState("");
  const [displayedReply, setDisplayedReply] = useState("");
  const [charIdx, setCharIdx] = useState(0);
  const [focused, setFocused] = useState(null);

  // Typewriter effect for AI reply
  useEffect(() => {
    if (!aiReply) return;
    if (charIdx < aiReply.length) {
      const t = setTimeout(() => {
        setDisplayedReply(aiReply.slice(0, charIdx + 1));
        setCharIdx(i => i + 1);
      }, 18);
      return () => clearTimeout(t);
    }
  }, [aiReply, charIdx]);

  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSend = async () => {
    if (!form.name.trim() || !form.message.trim()) return;
    setStatus("sending");
    setAiReply("");
    setDisplayedReply("");
    setCharIdx(0);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are Jeswin Haziel's AI portfolio assistant. Jeswin is a B.Tech AI & Data Science student at Karunya Institute of Technology and Sciences (graduating 2028), and a former AI Intern at Codec Technologies India. He's passionate about AI, machine learning, and data science. 
          
Respond warmly and professionally on behalf of Jeswin to messages sent through his portfolio contact form. Keep replies concise (2-4 sentences), personal, and enthusiastic. Sign off as "— Jeswin's AI Assistant". Do NOT use markdown formatting.`,
          messages: [{
            role: "user",
            content: `Someone named ${form.name} sent this message through Jeswin's portfolio: "${form.message}"${form.email ? `. Their email is ${form.email}.` : ""} Write a warm, brief reply acknowledging their message.`
          }]
        })
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Thanks for reaching out! Jeswin will get back to you soon.";
      setAiReply(reply);
      setStatus("success");

      // Also open mailto so the message actually reaches Jeswin
      const subject = encodeURIComponent(`Portfolio Message from ${form.name}`);
      const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`);
      window.open(`mailto:jeswinhaziel2006@gmail.com?subject=${subject}&body=${body}`, "_blank");
    } catch (err) {
      setAiReply("Thanks for reaching out! Jeswin will review your message and get back to you shortly. — Jeswin's AI Assistant");
      setStatus("success");
      const subject = encodeURIComponent(`Portfolio Message from ${form.name}`);
      const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`);
      window.open(`mailto:jeswinhaziel2006@gmail.com?subject=${subject}&body=${body}`, "_blank");
    }
  };

  const inputStyle = (field) => ({
    width: "100%", background: "rgba(5,5,5,0.8)",
    border: `1px solid ${focused === field ? "#e00" : "rgba(220,0,0,0.2)"}`,
    borderRadius: 3, padding: "12px 16px",
    fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#ddd",
    outline: "none", transition: "border-color 0.2s, box-shadow 0.2s",
    boxShadow: focused === field ? "0 0 0 3px rgba(220,0,0,0.1), inset 0 0 8px rgba(220,0,0,0.04)" : "none",
    resize: "none",
  });

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)",
      animation: "fadeUp 0.3s ease",
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: "100%", maxWidth: 560, margin: "20px",
        background: "#080808", border: "1px solid rgba(220,0,0,0.3)",
        borderRadius: 6, overflow: "hidden",
        boxShadow: "0 0 60px rgba(220,0,0,0.2), 0 40px 80px rgba(0,0,0,0.8)",
      }}>
        {/* Terminal header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 20px", background: "rgba(220,0,0,0.08)",
          borderBottom: "1px solid rgba(220,0,0,0.2)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {["#e00", "#f90", "#0c0"].map((c, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c, opacity: 0.7 }} />
              ))}
            </div>
            <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: "0.3em", color: "#e00" }}>
              DROP_MESSAGE.exe
            </span>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: "none", color: "#555", cursor: "pointer",
            fontFamily: "'Space Mono', monospace", fontSize: 16, lineHeight: 1,
            transition: "color 0.2s", padding: "0 4px",
          }}
            onMouseEnter={e => e.target.style.color = "#e00"}
            onMouseLeave={e => e.target.style.color = "#555"}
          >✕</button>
        </div>

        <div style={{ padding: "28px 28px 24px" }}>
          {status !== "success" ? (
            <>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: "0.3em", color: "#e00", marginBottom: 8 }}>
                  &gt; INITIATING CONTACT PROTOCOL...
                </div>
                <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#666", lineHeight: 1.6 }}>
                  Send a message directly to Jeswin. An AI assistant will acknowledge instantly, and your message lands in his inbox.
                </p>
              </div>

              <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontFamily: "'Orbitron', monospace", fontSize: 8, letterSpacing: "0.3em", color: "#888", marginBottom: 6 }}>
                    YOUR NAME *
                  </label>
                  <input
                    style={inputStyle("name")}
                    placeholder="John Doe"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    onFocus={() => setFocused("name")}
                    onBlur={() => setFocused(null)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontFamily: "'Orbitron', monospace", fontSize: 8, letterSpacing: "0.3em", color: "#888", marginBottom: 6 }}>
                    YOUR EMAIL
                  </label>
                  <input
                    style={inputStyle("email")}
                    placeholder="you@email.com"
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused(null)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontFamily: "'Orbitron', monospace", fontSize: 8, letterSpacing: "0.3em", color: "#888", marginBottom: 6 }}>
                  YOUR MESSAGE *
                </label>
                <textarea
                  rows={5}
                  style={inputStyle("message")}
                  placeholder="Hey Jeswin, I wanted to reach out about..."
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  onFocus={() => setFocused("message")}
                  onBlur={() => setFocused(null)}
                />
              </div>

              <button
                onClick={handleSend}
                disabled={status === "sending" || !form.name.trim() || !form.message.trim()}
                style={{
                  width: "100%", padding: "14px",
                  background: (status === "sending" || !form.name.trim() || !form.message.trim())
                    ? "rgba(220,0,0,0.2)" : "linear-gradient(135deg, #cc0000, #ff2222)",
                  border: "none", borderRadius: 3, cursor: "pointer",
                  fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.3em",
                  color: "#fff", textTransform: "uppercase",
                  boxShadow: "0 0 24px rgba(220,0,0,0.3)",
                  transition: "all 0.3s ease",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                }}
                onMouseEnter={e => { if (status !== "sending") e.target.style.boxShadow = "0 0 40px rgba(220,0,0,0.6)"; }}
                onMouseLeave={e => { e.target.style.boxShadow = "0 0 24px rgba(220,0,0,0.3)"; }}
              >
                {status === "sending" ? (
                  <>
                    <span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    TRANSMITTING...
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    SEND MESSAGE
                  </>
                )}
              </button>
            </>
          ) : (
            <div>
              {/* Success state */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "rgba(220,0,0,0.15)", border: "1px solid #e00",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#e00", fontSize: 16,
                }}>✓</div>
                <div>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, letterSpacing: "0.2em", color: "#e00" }}>
                    MESSAGE TRANSMITTED
                  </div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#555", marginTop: 2 }}>
                    Your email app should open to confirm delivery.
                  </div>
                </div>
              </div>

              {/* AI reply terminal */}
              <div style={{
                background: "#030303", border: "1px solid rgba(220,0,0,0.2)", borderRadius: 4,
                padding: "18px 20px", marginBottom: 20,
                fontFamily: "'Space Mono', monospace",
              }}>
                <div style={{ fontSize: 9, letterSpacing: "0.3em", color: "#e00", marginBottom: 12 }}>
                  &gt; AI_ASSISTANT RESPONSE:
                </div>
                <p style={{ fontSize: 12, color: "#ccc", lineHeight: 1.8 }}>
                  {displayedReply}
                  {charIdx < aiReply.length && (
                    <span style={{ display: "inline-block", width: 8, height: 14, background: "#e00", marginLeft: 2, animation: "blink 0.7s step-end infinite", verticalAlign: "text-bottom" }} />
                  )}
                </p>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => { setStatus("idle"); setForm({ name: "", email: "", message: "" }); setAiReply(""); setDisplayedReply(""); setCharIdx(0); }}
                  style={{
                    flex: 1, padding: "10px", background: "none",
                    border: "1px solid rgba(220,0,0,0.3)", borderRadius: 3, cursor: "pointer",
                    fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: "0.2em",
                    color: "#e00", transition: "all 0.2s",
                  }}
                  onMouseEnter={e => { e.target.style.background = "rgba(220,0,0,0.08)"; }}
                  onMouseLeave={e => { e.target.style.background = "none"; }}
                >SEND ANOTHER</button>
                <button onClick={onClose}
                  style={{
                    flex: 1, padding: "10px",
                    background: "linear-gradient(135deg, #cc0000, #ff2222)",
                    border: "none", borderRadius: 3, cursor: "pointer",
                    fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: "0.2em",
                    color: "#fff", transition: "all 0.2s",
                  }}
                >CLOSE</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }`}</style>
    </div>
  );
}

function NavLink({ label, href, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: "none", border: "none", cursor: "pointer", padding: "8px 16px",
      color: active ? "#e00" : "#aaa", fontFamily: "'Courier New', monospace",
      fontSize: 13, letterSpacing: "0.15em", textTransform: "uppercase",
      position: "relative", transition: "color 0.2s",
    }}>
      {active && <span style={{
        position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)",
        width: "80%", height: 2, background: "#e00", borderRadius: 1,
        boxShadow: "0 0 8px #e00",
      }} />}
      {label}
    </button>
  );
}

export default function Portfolio() {
  const [section, setSection] = useState("home");
  const [loaded, setLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState([]);
  const [showDropMsg, setShowDropMsg] = useState(false);

  useEffect(() => { setTimeout(() => setLoaded(true), 300); }, []);
  useEffect(() => {
    const onMove = e => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const addRipple = e => {
    const r = { x: e.clientX, y: e.clientY, id: Date.now() };
    setRipples(prev => [...prev, r]);
    setTimeout(() => setRipples(prev => prev.filter(p => p.id !== r.id)), 800);
  };

  const sections = ["home", "about", "skills", "experience", "contact"];

  return (
    <div onClick={addRipple} style={{
      minHeight: "100vh", background: "#050505", color: "#eee",
      fontFamily: "'Courier New', monospace", position: "relative", overflow: "hidden",
      cursor: "crosshair",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #e00; border-radius: 2px; }
        .glitch-wrapper { position: relative; display: inline-block; }
        .glitch-active { animation: glitch 0.2s steps(2) infinite; }
        @keyframes glitch {
          0% { text-shadow: 2px 0 #e00, -2px 0 #00f; clip-path: polygon(0 0,100% 0,100% 30%,0 30%); }
          50% { text-shadow: -2px 0 #e00, 2px 0 #0ff; clip-path: polygon(0 60%,100% 60%,100% 80%,0 80%); }
          100% { text-shadow: 2px 0 #e00; clip-path: none; }
        }
        @keyframes fadeUp { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform: translateY(0); } }
        @keyframes scanline { 0% { top: -5%; } 100% { top: 105%; } }
        @keyframes pulse-red { 0%,100% { box-shadow: 0 0 8px rgba(220,0,0,0.4); } 50% { box-shadow: 0 0 20px rgba(220,0,0,0.9); } }
        @keyframes ripple-anim { from { transform: scale(0); opacity: 0.6; } to { transform: scale(6); opacity: 0; } }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px) !important; border-color: rgba(220,0,0,0.5) !important; box-shadow: 0 16px 40px rgba(220,0,0,0.2) !important; }
      `}</style>

      {/* Scanline effect */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", left: 0, right: 0, height: "5%",
          background: "linear-gradient(transparent, rgba(220,0,0,0.03), transparent)",
          animation: "scanline 8s linear infinite",
        }} />
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
        }} />
      </div>

      <ParticleField />

      {/* Spotlight follow cursor */}
      <div style={{
        position: "fixed", zIndex: 0, pointerEvents: "none",
        left: mousePos.x - 200, top: mousePos.y - 200,
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(220,0,0,0.06) 0%, transparent 70%)",
        transition: "left 0.1s, top 0.1s",
      }} />

      {/* Ripples */}
      {ripples.map(r => (
        <div key={r.id} style={{
          position: "fixed", left: r.x - 20, top: r.y - 20, width: 40, height: 40,
          borderRadius: "50%", border: "1px solid rgba(220,0,0,0.5)",
          pointerEvents: "none", zIndex: 999,
          animation: "ripple-anim 0.8s ease-out forwards",
        }} />
      ))}

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 40px",
        background: "rgba(5,5,5,0.85)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(220,0,0,0.15)",
      }}>
        <div style={{
          fontFamily: "'Orbitron', monospace", fontWeight: 900,
          fontSize: 18, color: "#e00", letterSpacing: "0.1em",
          textShadow: "0 0 20px rgba(220,0,0,0.6)",
        }}>JH.dev</div>
        <div style={{ display: "flex", gap: 4 }}>
          {sections.map(s => (
            <NavLink key={s} label={s} active={section === s} onClick={() => setSection(s)} />
          ))}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main style={{
        position: "relative", zIndex: 2,
        maxWidth: 960, margin: "0 auto", padding: "100px 32px 60px",
        opacity: loaded ? 1 : 0, transition: "opacity 0.6s ease",
      }}>

        {/* HOME */}
        {section === "home" && (
          <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ animation: "fadeUp 0.8s ease forwards" }}>
              <div style={{
                fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.4em",
                color: "#e00", marginBottom: 20, opacity: 0.8,
              }}>[ INITIALIZING PROFILE... ]</div>
              <h1 style={{
                fontFamily: "'Orbitron', monospace", fontWeight: 900,
                fontSize: "clamp(42px, 6vw, 80px)", lineHeight: 1.05,
                color: "#fff", marginBottom: 8,
              }}>
                <GlitchText text="BEZZAM" />
              </h1>
              <h1 style={{
                fontFamily: "'Orbitron', monospace", fontWeight: 900,
                fontSize: "clamp(42px, 6vw, 80px)", lineHeight: 1.05,
                color: "#e00", textShadow: "0 0 40px rgba(220,0,0,0.5)",
                marginBottom: 28,
              }}>JESWIN HAZIEL</h1>
              <div style={{
                fontSize: 15, letterSpacing: "0.2em", color: "#888",
                textTransform: "uppercase", marginBottom: 40,
                fontFamily: "'Space Mono', monospace",
              }}>AI Engineer &nbsp;·&nbsp; Data Scientist &nbsp;·&nbsp; Future Innovator</div>
              <p style={{
                maxWidth: 520, lineHeight: 1.8, color: "#bbb", fontSize: 14,
                marginBottom: 48, fontFamily: "'Space Mono', monospace",
              }}>
                Pursuing B.Tech in AI & Data Science at Karunya Institute of Technology and Sciences.
                Building intelligent systems that shape tomorrow.
              </p>
              <div style={{ display: "flex", gap: 16 }}>
                <SocialIcon href="https://www.linkedin.com/in/jeswin-haziel" label="LinkedIn">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                    <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
                  </svg>
                </SocialIcon>
                <SocialIcon href="https://github.com/JeswinHazieland" label="GitHub">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                </SocialIcon>
                <SocialIcon href="mailto:jeswinhaziel2006@gmail.com" label="Email">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </SocialIcon>
              </div>
            </div>

            {/* Scroll indicator */}
            <div style={{
              position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              color: "#555", fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase",
              cursor: "pointer",
            }} onClick={() => setSection("about")}>
              SCROLL
              <div style={{
                width: 1, height: 40, background: "linear-gradient(#e00, transparent)",
                animation: "pulse-red 2s ease infinite",
              }} />
            </div>
          </div>
        )}

        {/* ABOUT */}
        {section === "about" && (
          <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 48 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
              <h2 style={{
                fontFamily: "'Orbitron', monospace", fontSize: 11,
                letterSpacing: "0.4em", color: "#e00", textTransform: "uppercase",
              }}>[ ABOUT ]</h2>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
              {[
                { label: "STATUS", value: "Active — Seeking Opportunities" },
                { label: "LOCATION", value: "Hyderabad, Telangana, India" },
                { label: "EDUCATION", value: "B.Tech AI & Data Science" },
                { label: "GRADUATION", value: "2028" },
              ].map(item => (
                <div key={item.label} className="card-hover" style={{
                  padding: "20px 24px", border: "1px solid rgba(220,0,0,0.2)",
                  borderRadius: 4, background: "rgba(220,0,0,0.03)",
                }}>
                  <div style={{ fontSize: 9, letterSpacing: "0.4em", color: "#e00", marginBottom: 8 }}>{item.label}</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#ddd" }}>{item.value}</div>
                </div>
              ))}
            </div>

            <div style={{
              padding: "32px", border: "1px solid rgba(220,0,0,0.15)", borderRadius: 4,
              background: "rgba(10,10,10,0.5)", marginBottom: 32,
            }}>
              <p style={{ fontFamily: "'Space Mono', monospace", lineHeight: 1.9, color: "#bbb", fontSize: 13 }}>
                Currently pursuing a Bachelor of Technology in Artificial Intelligence and Data Science at
                Karunya Institute of Technology and Sciences (expected 2028). Recently completed an intensive
                AI internship at Codec Technologies India where I worked on real-world AI projects under expert guidance.
                <br /><br />
                I'm passionate about leveraging AI for meaningful contributions and dedicated to applying cutting-edge
                knowledge of artificial intelligence and data science to address future challenges.
              </p>
            </div>

            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.4em", color: "#e00", marginBottom: 20 }}>CERTIFICATIONS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {CERTIFICATIONS.map((cert, i) => (
                  <div key={i} className="card-hover" style={{
                    padding: "8px 16px", border: "1px solid rgba(220,0,0,0.25)",
                    borderRadius: 2, background: "rgba(220,0,0,0.05)",
                    fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#ccc",
                    letterSpacing: "0.05em",
                  }}>
                    ◆ {cert}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SKILLS */}
        {section === "skills" && (
          <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 48 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
              <h2 style={{ fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.4em", color: "#e00" }}>[ SKILLS ]</h2>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
              {SKILLS.map((skill, i) => (
                <div key={skill.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#ccc", letterSpacing: "0.05em" }}>{skill.name}</span>
                    <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 11, color: "#e00" }}>{skill.level}%</span>
                  </div>
                  <AnimatedBar level={skill.level} delay={i * 80} />
                </div>
              ))}
            </div>

            <div style={{ marginTop: 56 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.4em", color: "#e00", marginBottom: 24 }}>TECH STACK</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {["Python", "Java", "SQL", "TensorFlow", "Scikit-learn", "Pandas", "NumPy", "Tableau", "AWS", "Git"].map(tech => (
                  <div key={tech} className="card-hover" style={{
                    padding: "10px 18px", border: "1px solid rgba(220,0,0,0.2)", borderRadius: 2,
                    background: "rgba(5,5,5,0.8)", fontFamily: "'Space Mono', monospace",
                    fontSize: 12, color: "#bbb",
                  }}>{tech}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EXPERIENCE */}
        {section === "experience" && (
          <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 48 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
              <h2 style={{ fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.4em", color: "#e00" }}>[ EXPERIENCE ]</h2>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
            </div>

            {/* Timeline */}
            <div style={{ position: "relative", paddingLeft: 32 }}>
              <div style={{
                position: "absolute", left: 0, top: 0, bottom: 0, width: 1,
                background: "linear-gradient(#e00, rgba(220,0,0,0.1))",
              }} />

              <div style={{ marginBottom: 48 }}>
                <div style={{
                  position: "absolute", left: -5, width: 11, height: 11, borderRadius: "50%",
                  background: "#e00", boxShadow: "0 0 12px rgba(220,0,0,0.8)",
                  animation: "pulse-red 2s ease infinite",
                }} />
                <div style={{ marginLeft: 16 }}>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, color: "#e00", letterSpacing: "0.2em", marginBottom: 8 }}>
                    JUN 2025 — JUL 2025
                  </div>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, color: "#fff", marginBottom: 4 }}>
                    AI INTERN
                  </div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#e00", marginBottom: 16 }}>
                    Codec Technologies India · Hyderabad
                  </div>
                  <div className="card-hover" style={{
                    padding: 24, border: "1px solid rgba(220,0,0,0.2)", borderRadius: 4,
                    background: "rgba(10,10,10,0.6)",
                  }}>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#bbb", lineHeight: 1.8 }}>
                      Completed an intensive 1-month AI internship program (13/06/2025 – 13/07/2025).
                      Dove deep into the world of artificial intelligence, enhancing technical skills and
                      working on real-world AI projects under expert guidance. Fostered innovation through
                      collaborative problem-solving and cutting-edge technology exploration.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20 }}>
                      {["#AI", "#AICTE", "#ICAC", "#GoogleForEducation", "#MachineLearning"].map(tag => (
                        <span key={tag} style={{
                          padding: "4px 10px", background: "rgba(220,0,0,0.1)",
                          border: "1px solid rgba(220,0,0,0.2)", borderRadius: 2,
                          fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#e00",
                        }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div style={{
                  position: "absolute", left: -4, width: 9, height: 9, borderRadius: "50%",
                  background: "rgba(220,0,0,0.4)", border: "1px solid #e00",
                }} />
                <div style={{ marginLeft: 16 }}>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, color: "#555", letterSpacing: "0.2em", marginBottom: 8 }}>
                    2024 — PRESENT
                  </div>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, color: "#777", marginBottom: 4 }}>
                    B.TECH STUDENT
                  </div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#555", marginBottom: 16 }}>
                    Karunya Institute of Technology and Sciences
                  </div>
                  <div style={{
                    padding: 20, border: "1px solid rgba(255,255,255,0.06)", borderRadius: 4,
                    background: "rgba(5,5,5,0.5)",
                  }}>
                    <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#666", lineHeight: 1.8 }}>
                      Pursuing Bachelor of Technology in Artificial Intelligence and Data Science.
                      Expected graduation: 2028.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONTACT */}
        {section === "contact" && (
          <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 48 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
              <h2 style={{ fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.4em", color: "#e00" }}>[ CONTACT ]</h2>
              <div style={{ flex: 1, height: 1, background: "rgba(220,0,0,0.3)" }} />
            </div>

            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <h3 style={{
                fontFamily: "'Orbitron', monospace", fontSize: "clamp(28px, 4vw, 48px)",
                color: "#fff", marginBottom: 16,
              }}>LET'S BUILD SOMETHING</h3>
              <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(28px, 4vw, 48px)", color: "#e00", textShadow: "0 0 30px rgba(220,0,0,0.5)" }}>
                EXTRAORDINARY.
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 48 }}>
              {[
                {
                  icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>,
                  label: "LINKEDIN", value: "jeswin-haziel", href: "https://www.linkedin.com/in/jeswin-haziel",
                },
                {
                  icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>,
                  label: "GITHUB", value: "JeswinHazieland", href: "https://github.com/JeswinHazieland",
                },
                {
                  icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
                  label: "EMAIL", value: "jeswinhaziel2006@gmail.com", href: "mailto:jeswinhaziel2006@gmail.com",
                },
              ].map(item => (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="card-hover"
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center",
                    padding: "32px 20px", border: "1px solid rgba(220,0,0,0.2)",
                    borderRadius: 4, background: "rgba(10,10,10,0.6)",
                    textDecoration: "none", color: "#bbb",
                    gap: 12,
                  }}>
                  <div style={{ color: "#e00" }}>{item.icon}</div>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, letterSpacing: "0.3em", color: "#e00" }}>{item.label}</div>
                  <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#777", textAlign: "center", wordBreak: "break-all" }}>{item.value}</div>
                </a>
              ))}
            </div>

            <div style={{ textAlign: "center", padding: "24px", border: "1px solid rgba(220,0,0,0.1)", borderRadius: 4 }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#555", letterSpacing: "0.1em" }}>
                Based in Hyderabad, Telangana, India &nbsp;·&nbsp; Open to Remote
              </div>
            </div>

            <div style={{ textAlign: "center", marginTop: 32 }}>
              <button
                onClick={e => { e.stopPropagation(); setShowDropMsg(true); }}
                style={{
                  padding: "16px 40px",
                  background: "linear-gradient(135deg, #cc0000, #ff2222)",
                  border: "none", borderRadius: 4, cursor: "pointer",
                  fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: "0.3em",
                  color: "#fff", textTransform: "uppercase",
                  boxShadow: "0 0 30px rgba(220,0,0,0.4)",
                  display: "inline-flex", alignItems: "center", gap: 12,
                  transition: "all 0.3s",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 50px rgba(220,0,0,0.7)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 0 30px rgba(220,0,0,0.4)"; }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                DROP ME A MESSAGE
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Floating Drop Message Button */}
      <button
        onClick={e => { e.stopPropagation(); setShowDropMsg(true); }}
        style={{
          position: "fixed", bottom: 32, right: 32, zIndex: 200,
          display: "flex", alignItems: "center", gap: 10,
          padding: "14px 22px",
          background: "linear-gradient(135deg, #cc0000, #ff2222)",
          border: "none", borderRadius: 40, cursor: "pointer",
          fontFamily: "'Orbitron', monospace", fontSize: 10, letterSpacing: "0.2em",
          color: "#fff", textTransform: "uppercase",
          boxShadow: "0 0 30px rgba(220,0,0,0.5), 0 8px 24px rgba(0,0,0,0.6)",
          animation: "pulse-red 3s ease infinite",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px) scale(1.05)"; e.currentTarget.style.boxShadow = "0 0 50px rgba(220,0,0,0.7), 0 12px 32px rgba(0,0,0,0.7)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 0 30px rgba(220,0,0,0.5), 0 8px 24px rgba(0,0,0,0.6)"; }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        DROP ME A MSG
      </button>

      {/* Drop Message Modal */}
      {showDropMsg && <DropMessageModal onClose={() => setShowDropMsg(false)} />}

      {/* Footer */}
      <footer style={{
        position: "relative", zIndex: 2, textAlign: "center", padding: "24px",
        borderTop: "1px solid rgba(220,0,0,0.1)",
        fontFamily: "'Space Mono', monospace", fontSize: 10,
        color: "#333", letterSpacing: "0.2em",
      }}>
        © 2025 BEZZAM JESWIN HAZIEL &nbsp;·&nbsp; BUILT WITH PASSION
      </footer>
    </div>
  );
}
