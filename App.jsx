import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, useScroll, useTransform, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const BG      = "#1A1510";
const BG2     = "#211C16";
const TERRA   = "#E8704A";
const SAGE    = "#7A9E7E";
const AMBER   = "#D4A847";
const CREAM   = "#F5F0E8";
const DIM     = "rgba(245,240,232,0.55)";
const DIM3    = "rgba(245,240,232,0.3)";
const DIM1    = "rgba(245,240,232,0.12)";
const S       = { fontFamily: "'Cormorant Garamond', serif" };
const N       = { fontFamily: "'Nunito Sans', sans-serif" };
const ease    = [0.16, 1, 0.3, 1];
const easeOut = [0.0, 0.0, 0.2, 1.0];

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,600&family=Nunito+Sans:wght@300;400;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: ${BG}; cursor: none; -webkit-font-smoothing: antialiased; overflow-x: hidden; color: ${CREAM}; }
  a, button, [data-hover] { cursor: none !important; }
  ::selection { background: rgba(232,112,74,0.25); color: #fff; }
  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: ${BG}; }
  ::-webkit-scrollbar-thumb { background: rgba(232,112,74,0.3); border-radius: 2px; }

  @keyframes pulse-soft { 0%,100%{opacity:0.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.08)} }
  @keyframes float { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-10px)} }
  @keyframes grain {
    0%,100%{transform:translate(0,0)} 10%{transform:translate(-2%,-3%)} 20%{transform:translate(2%,1%)}
    30%{transform:translate(-1%,2%)} 40%{transform:translate(3%,-1%)} 50%{transform:translate(-1%,3%)}
    60%{transform:translate(2%,-2%)} 70%{transform:translate(-3%,1%)} 80%{transform:translate(1%,-1%)} 90%{transform:translate(-2%,2%)}
  }
  .grain-overlay {
    position:fixed; inset:-50%; width:200%; height:200%;
    background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size:180px; opacity:0.035; pointer-events:none; z-index:9999;
    animation:grain 8s steps(10) infinite; mix-blend-mode:overlay;
  }
  @media (max-width:900px) { body{cursor:auto!important} a,button,[data-hover]{cursor:pointer!important} }
  @media (max-width:768px) {
    .nav-desktop { display: none !important; }
    .hero-btns { flex-direction: column !important; }
    .hero-row { flex-direction: column !important; gap: 2rem !important; }
    .grid4-mobile { grid-template-columns: 1fr 1fr !important; }
    .grid2-mobile { grid-template-columns: 1fr !important; }
    .grid3-mobile { grid-template-columns: 1fr !important; }
    .mission-grid-mobile { grid-template-columns: 1fr !important; }
    .stats-mobile { grid-template-columns: 1fr 1fr !important; }
    .two-col-mobile { grid-template-columns: 1fr !important; gap: 3rem !important; }
    .roadmap-mobile { grid-template-columns: 1fr !important; gap: 1.5rem !important; }
    .phase-items-mobile { grid-template-columns: 1fr !important; }
    .footer-mobile { grid-template-columns: 1fr 1fr !important; }
    .contact-mobile { grid-template-columns: 1fr !important; gap: 3rem !important; }
    section { padding: 5rem 5vw !important; }
  }
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function useReveal(threshold = 0.08) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); obs.disconnect(); } }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, v];
}

function Reveal({ children, delay = 0, y = 36, style, className }) {
  const [ref, v] = useReveal(0.08);
  return (
    <motion.div ref={ref} className={className} style={style}
      initial={{ opacity: 0, y }} animate={v ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1, delay, ease }}>
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "", prefix = "" }) {
  const [val, setVal] = useState(0);
  const [ref, v] = useReveal(0.5);
  useEffect(() => {
    if (!v) return;
    const start = Date.now(), dur = 2200;
    const tick = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.floor(eased * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [v, to]);
  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>;
}

// ─── LOGO MARK ────────────────────────────────────────────────────────────────
function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="28" r="4" fill={TERRA}/>
      <path d="M13 28 Q20 14 27 28" fill="none" stroke={SAGE} strokeWidth="2" strokeLinecap="round"/>
      <path d="M8 28 Q20 6 32 28" fill="none" stroke={AMBER} strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
      <path d="M4 28 Q20 0 36 28" fill="none" stroke={TERRA} strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    </svg>
  );
}

// ─── CURSOR ───────────────────────────────────────────────────────────────────
function Cursor() {
  const mx = useMotionValue(-200), my = useMotionValue(-200);
  const [isHover, setIsHover] = useState(false);
  const [isClick, setIsClick] = useState(false);
  const dotX  = useSpring(mx, { stiffness: 700, damping: 40 });
  const dotY  = useSpring(my, { stiffness: 700, damping: 40 });
  const ringX = useSpring(mx, { stiffness: 130, damping: 22 });
  const ringY = useSpring(my, { stiffness: 130, damping: 22 });

  useEffect(() => {
    const move = e => { mx.set(e.clientX); my.set(e.clientY); };
    const over = e => { if (e.target.closest("[data-hover],a,button")) setIsHover(true); };
    const out  = e => { if (e.target.closest("[data-hover],a,button")) setIsHover(false); };
    const down = () => setIsClick(true), up = () => setIsClick(false);
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", over);
    document.addEventListener("mouseout", out);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", over);
      document.removeEventListener("mouseout", out);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
    };
  }, []);

  const size = isHover ? 48 : isClick ? 16 : 28;
  const arm = 7;
  const corners = [
    { top: 0, left: 0,    bt: arm, bl: arm, bb: 0, br: 0 },
    { top: 0, right: 0,   bt: arm, br: arm, bb: 0, bl: 0 },
    { bottom: 0, left: 0, bb: arm, bl: arm, bt: 0, br: 0 },
    { bottom: 0, right: 0,bb: arm, br: arm, bt: 0, bl: 0 },
  ];
  const stroke = isHover ? `rgba(232,112,74,0.95)` : `rgba(212,168,71,0.55)`;

  return (
    <>
      <motion.div style={{ position:"fixed", top:0, left:0, pointerEvents:"none", zIndex:9998, x:ringX, y:ringY, translateX:-size/2, translateY:-size/2, width:size, height:size, transition:"width 0.2s ease,height 0.2s ease,translate 0.2s ease" }}>
        {corners.map((c, i) => (
          <div key={i} style={{ position:"absolute", top:c.top, left:c.left, right:c.right, bottom:c.bottom, width:arm+1, height:arm+1, borderTop:c.bt?`1.5px solid ${stroke}`:"none", borderLeft:c.bl?`1.5px solid ${stroke}`:"none", borderBottom:c.bb?`1.5px solid ${stroke}`:"none", borderRight:c.br?`1.5px solid ${stroke}`:"none", transition:"border-color 0.25s" }} />
        ))}
      </motion.div>
      <motion.div style={{ position:"fixed", top:0, left:0, pointerEvents:"none", zIndex:9999, x:dotX, y:dotY, translateX:-2.5, translateY:-2.5, width:5, height:5, borderRadius:"50%", background:isHover?TERRA:AMBER, opacity:isClick?0:1, transition:"background 0.15s,opacity 0.1s" }} />
    </>
  );
}

// ─── SCROLL BAR ───────────────────────────────────────────────────────────────
function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return <motion.div style={{ position:"fixed", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg, ${TERRA}, ${AMBER})`, transformOrigin:"0%", scaleX, zIndex:10001 }} />;
}

// ─── MARQUEE ─────────────────────────────────────────────────────────────────
function Marquee({ items, speed = 40 }) {
  const quad = [...items, ...items, ...items, ...items];
  return (
    <div style={{ overflow:"hidden" }}>
      <motion.div style={{ display:"flex", gap:0, whiteSpace:"nowrap" }} animate={{ x:[0,"-25%"] }} transition={{ duration:speed, repeat:Infinity, ease:"linear" }}>
        {quad.map((item, i) => (
          <span key={i} style={{ ...N, fontSize:11, fontWeight:600, letterSpacing:"0.28em", textTransform:"uppercase", color:"rgba(245,240,232,0.2)", padding:"0 3rem", display:"inline-flex", alignItems:"center", gap:"3rem" }}>
            <span style={{ color:TERRA, opacity:0.5, fontSize:9 }}>&#x25CF;</span>{item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  ["home","Home"],["how-it-works","How It Works"],["tokenomics","Tokenomics"],
  ["governance","Governance"],["use-cases","Use Cases"],["roadmap","Roadmap"],
  ["about","About"],["contact","Join Us"],
];

function Nav({ page, setPage }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => { const fn = () => setScrolled(window.scrollY > 50); window.addEventListener("scroll", fn); return () => window.removeEventListener("scroll", fn); }, []);

  const leftItems = [["home","Home"],["how-it-works","How It Works"],["tokenomics","Tokenomics"],["governance","Governance"]];
  const rightItems = [["use-cases","Use Cases"],["roadmap","Roadmap"],["about","About"]];

  return (
    <motion.nav initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} transition={{ duration:1, ease }}
      style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000, padding:"0 5vw", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", background:scrolled?"rgba(26,21,16,0.92)":"transparent", backdropFilter:scrolled?"blur(20px) saturate(180%)":"none", borderBottom:scrolled?"1px solid rgba(232,112,74,0.08)":"none", transition:"all 0.5s ease" }}>

      {/* Left nav */}
      <div style={{ display:"flex", gap:"2rem", alignItems:"center" }}>
        {leftItems.map(([key,label]) => (
          <button key={key} onClick={() => setPage(key)} data-hover
            style={{ background:"none", border:"none", ...N, fontSize:11, fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase", color:page===key?TERRA:"rgba(245,240,232,0.45)", transition:"color 0.2s", padding:"4px 0", position:"relative" }}>
            {label}
            {page===key && <motion.div layoutId="nav-line" style={{ position:"absolute", bottom:-2, left:0, right:0, height:1, background:TERRA }} transition={{ type:"spring", stiffness:400, damping:30 }} />}
          </button>
        ))}
      </div>

      {/* Center logo */}
      <button onClick={() => setPage("home")} data-hover style={{ background:"none", border:"none", display:"flex", alignItems:"center", gap:10, padding:0 }}>
        <LogoMark size={40} />
        <span style={{ ...S, fontWeight:600, fontSize:28, color:CREAM, letterSpacing:"-0.02em", fontStyle:"italic" }}>elevate<span style={{ color:TERRA }}>anima</span></span>
      </button>

      {/* Right nav */}
      <div style={{ display:"flex", gap:"2rem", alignItems:"center" }}>
        {rightItems.map(([key,label]) => (
          <button key={key} onClick={() => setPage(key)} data-hover
            style={{ background:"none", border:"none", ...N, fontSize:11, fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase", color:page===key?TERRA:"rgba(245,240,232,0.45)", transition:"color 0.2s", padding:"4px 0", position:"relative" }}>
            {label}
            {page===key && <motion.div layoutId="nav-line" style={{ position:"absolute", bottom:-2, left:0, right:0, height:1, background:TERRA }} transition={{ type:"spring", stiffness:400, damping:30 }} />}
          </button>
        ))}
        <button onClick={() => setPage("contact")} data-hover
          style={{ background:"transparent", border:`1.5px solid ${TERRA}`, color:TERRA, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", padding:"9px 22px", transition:"all 0.25s" }}
          onMouseEnter={e => { e.currentTarget.style.background=TERRA; e.currentTarget.style.color=BG; }}
          onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color=TERRA; }}>
          Join the Movement
        </button>
      </div>
    </motion.nav>
  );
}

// ─── PAGE HERO ────────────────────────────────────────────────────────────────
function PageHero({ kicker, headline, sub, accent = TERRA }) {
  const [ref, v] = useReveal(0.05);
  return (
    <div ref={ref} style={{ padding:"9rem 5vw 5rem", borderBottom:`1px solid rgba(232,112,74,0.1)`, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:"50%", right:"5vw", transform:"translateY(-50%)", ...S, fontWeight:300, fontSize:"clamp(5rem,18vw,20rem)", color:"transparent", WebkitTextStroke:`1px rgba(232,112,74,0.06)`, lineHeight:0.85, userSelect:"none", fontStyle:"italic", letterSpacing:"-0.03em" }}>
        EY
      </div>
      <div style={{ maxWidth:1200, margin:"0 auto", position:"relative", zIndex:1 }}>
        <motion.div initial={{ opacity:0, y:20 }} animate={v?{opacity:1,y:0}:{}} transition={{ duration:0.8, ease }}>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:accent, marginBottom:"1.5rem" }}>{kicker}</div>
          <h1 style={{ ...S, fontWeight:600, fontSize:"clamp(4rem,9vw,12rem)", color:CREAM, lineHeight:0.9, letterSpacing:"-0.02em", margin:0, fontStyle:"italic" }}>
            {headline}
          </h1>
          {sub && <p style={{ ...N, fontSize:18, fontWeight:400, color:DIM, maxWidth:580, lineHeight:1.85, marginTop:"2rem" }}>{sub}</p>}
        </motion.div>
      </div>
    </div>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer({ setPage }) {
  return (
    <footer style={{ borderTop:`1px solid rgba(232,112,74,0.08)`, padding:"5rem 5vw 3rem", background:BG2 }}>
      <div style={{ maxWidth:1200, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:"3rem", marginBottom:"4rem" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:"1rem" }}>
              <LogoMark size={28} />
              <span style={{ ...S, fontWeight:600, fontSize:20, color:CREAM, fontStyle:"italic" }}>elevate<span style={{ color:TERRA }}>anima</span></span>
            </div>
            <p style={{ ...N, fontSize:13, fontWeight:400, color:"rgba(245,240,232,0.35)", lineHeight:1.9 }}>
              Tokenizing Compassion for a More Conscious World.
            </p>
            <p style={{ ...N, fontSize:11, fontWeight:600, letterSpacing:"0.1em", color:SAGE, marginTop:"1rem" }}>Non-Profit Organization</p>
          </div>
          {[
            ["Platform",[["How It Works","how-it-works"],["Tokenomics","tokenomics"],["Core Features","how-it-works"],["Governance","governance"]]],
            ["Engage",[["Use Cases","use-cases"],["Roadmap","roadmap"],["Connect Wallet","contact"],["Download App","contact"]]],
            ["About",[["Who We Are","about"],["Non-Profit Structure","nonprofit"],["Future Vision","vision"],["Contact","contact"]]],
          ].map(([title,items]) => (
            <div key={title}>
              <div style={{ ...N, fontSize:9, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:"rgba(232,112,74,0.5)", marginBottom:"1.5rem" }}>{title}</div>
              {items.map(([label,key]) => (
                <div key={label} style={{ marginBottom:"0.65rem" }}>
                  <button onClick={() => setPage(key)} data-hover style={{ ...N, fontSize:13, color:"rgba(245,240,232,0.38)", background:"none", border:"none", padding:0, transition:"color 0.2s", textAlign:"left" }} onMouseEnter={e=>e.target.style.color=CREAM} onMouseLeave={e=>e.target.style.color="rgba(245,240,232,0.38)"}>{label}</button>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:`1px solid rgba(245,240,232,0.04)`, paddingTop:"2rem" }}>
          <span style={{ ...N, fontSize:11, color:"rgba(245,240,232,0.2)" }}>&#169; 2024 ElevateAnima Foundation. All rights reserved.</span>
          <div style={{ display:"flex", gap:"2rem" }}>
            {[["Built on","Base / Ethereum"],["Token","HEART ♥ MIND ☁"]].map(([l,v]) => (
              <span key={l} style={{ ...N, fontSize:11, color:"rgba(245,240,232,0.2)" }} dangerouslySetInnerHTML={{ __html:`${l}: <span style="color:rgba(232,112,74,0.4)">${v}</span>` }} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════════════════════════════════════════
function HomePage({ setPage }) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target:heroRef, offset:["start start","end start"] });
  const heroY = useTransform(scrollYProgress, [0,1], ["0%","25%"]);
  const heroOp = useTransform(scrollYProgress, [0,0.7], [1,0]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 120); return () => clearTimeout(t); }, []);

  return (
    <div style={{ background:BG }}>
      {/* ── HERO ── */}
      <section ref={heroRef} style={{ position:"relative", minHeight:"100svh", display:"flex", flexDirection:"column", justifyContent:"center", padding:"72px 5vw 6vh", overflow:"visible" }}>
        {/* Organic orb background */}
        <div style={{ position:"absolute", top:"20%", right:"8%", width:500, height:500, borderRadius:"60% 40% 55% 45% / 45% 55% 40% 60%", background:`radial-gradient(ellipse, rgba(122,158,126,0.08), transparent 70%)`, pointerEvents:"none", animation:"float 8s ease-in-out infinite" }} />
        <div style={{ position:"absolute", bottom:"15%", left:"5%", width:350, height:350, borderRadius:"40% 60% 45% 55% / 55% 45% 60% 40%", background:`radial-gradient(ellipse, rgba(232,112,74,0.06), transparent 70%)`, pointerEvents:"none", animation:"float 11s ease-in-out infinite 2s" }} />

        {/* Fine dot grid */}
        <div style={{ position:"absolute", inset:0, backgroundImage:`radial-gradient(circle, rgba(212,168,71,0.08) 1px, transparent 1px)`, backgroundSize:"40px 40px", pointerEvents:"none", zIndex:0 }} />

        {/* Ghost text */}
        <div style={{ position:"absolute", top:"50%", right:"3vw", transform:"translateY(-50%)", ...S, fontWeight:300, fontSize:"clamp(8rem,28vw,32rem)", color:"transparent", WebkitTextStroke:`1px rgba(232,112,74,0.04)`, lineHeight:0.8, textAlign:"right", userSelect:"none", zIndex:0, fontStyle:"italic" }}>EY</div>

        <motion.div style={{ position:"relative", zIndex:1, y:heroY, opacity:heroOp, maxWidth:900 }}>
          {/* Kicker */}
          <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.9, delay:0.3, ease }}
            style={{ display:"flex", alignItems:"center", gap:"1rem", marginBottom:"2rem" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:TERRA, animation:"pulse-soft 2.5s ease-in-out infinite" }} />
              <span style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA }}>Decentralized Consciousness Platform</span>
            </div>
          </motion.div>

          {/* Headline */}
          <div style={{ overflow:"visible" }}>
            {["Elevating Human","Consciousness,","One Action at a Time."].map((line, i) => (
              <div key={i} style={{ overflow:"hidden", paddingBottom:"0.15em" }}>
                <motion.h1 initial={{ y:"110%" }} animate={{ y:loaded?"0%":"110%" }} transition={{ duration:1.1, delay:0.5+i*0.12, ease }}
                  style={{ ...S, margin:0, lineHeight:1.05, fontWeight:600, fontSize:"clamp(4.5rem,10vw,13rem)", letterSpacing:"-0.02em", color:i===1?TERRA:CREAM, fontStyle:i===0?"italic":"normal" }}>
                  {line}
                </motion.h1>
              </div>
            ))}
          </div>

          {/* Sub + CTAs */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.9, delay:1.5, ease }}
            style={{ display:"flex", alignItems:"flex-start", gap:"3rem", marginTop:"3rem", flexWrap:"wrap" }}>
            <div style={{ maxWidth:480 }}>
              <p style={{ ...N, fontSize:17, fontWeight:400, color:DIM, lineHeight:1.9 }}>
                ElevateAnima rewards conscious actions with Compassion tokens — aligning economic incentives with kindness, sustainability, and personal growth.
              </p>
              <p style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.85, marginTop:"0.8rem" }}>
                Built on the Base blockchain. Powered by Ethereum. Governed by community.
              </p>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:"1rem", paddingTop:"0.4rem" }}>
              <button onClick={() => setPage("how-it-works")} data-hover style={{ background:TERRA, border:"none", color:BG, ...N, fontSize:12, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", padding:"16px 36px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
                Explore the Platform
              </button>
              <button onClick={() => setPage("contact")} data-hover style={{ background:"transparent", border:`1.5px solid rgba(232,112,74,0.35)`, color:TERRA, ...N, fontSize:12, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", padding:"15px 36px", transition:"all 0.25s" }} onMouseEnter={e=>{e.currentTarget.style.borderColor=TERRA;}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(232,112,74,0.35)";}}>
                Join the Movement
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.5 }}
          style={{ position:"absolute", right:"5vw", bottom:"6vh", display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
          <motion.div animate={{ scaleY:[0,1,0], originY:"top" }} transition={{ duration:2.2, repeat:Infinity, ease:"easeInOut", repeatDelay:0.8 }}
            style={{ width:1, height:55, background:`linear-gradient(to bottom, transparent, ${AMBER})` }} />
          <span style={{ ...N, fontSize:8, letterSpacing:"0.4em", textTransform:"uppercase", color:"rgba(245,240,232,0.2)", writingMode:"vertical-rl" }}>discover more</span>
        </motion.div>
      </section>

      {/* ── MARQUEE ── */}
      <div style={{ borderTop:`1px solid rgba(232,112,74,0.07)`, borderBottom:`1px solid rgba(232,112,74,0.07)`, padding:"16px 0", overflow:"hidden" }}>
        <Marquee items={["Compassion Tokens","Consciousness Platform","Base Network","Ethereum Security","Decentralized Governance","Global Impact","DAO Community","Verified Actions","Awareness Tokens","Tokenizing Kindness"]} />
      </div>

      {/* ── MISSION STATEMENT ── */}
      <section style={{ padding:"12rem 5vw", position:"relative" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:"8rem", alignItems:"center" }}>
            <Reveal>
              <div>
                <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:SAGE, marginBottom:"2rem" }}>Our Mission</div>
                <div style={{ width:36, height:2, background:SAGE, opacity:0.4 }} />
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <blockquote style={{ ...S, fontWeight:400, fontSize:"clamp(1.8rem, 3.5vw, 3.2rem)", color:CREAM, lineHeight:1.35, letterSpacing:"-0.01em", borderLeft:`3px solid ${TERRA}`, paddingLeft:"3rem", margin:0, fontStyle:"italic" }}>
                We believe humanity's greatest resource is each other. ElevateAnima creates a world where{" "}
                <span style={{ color:TERRA }}>compassion is the currency that matters most.</span>
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS PREVIEW ── */}
      <section style={{ padding:"0 5vw 14rem", background:BG2 }}>
        <div style={{ maxWidth:1200, margin:"0 auto", paddingTop:"10rem" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:"5rem" }}>
              <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA, marginBottom:"1.5rem" }}>How It Works</div>
              <h2 style={{ ...S, fontWeight:600, fontSize:"clamp(2.5rem, 5vw, 5rem)", color:CREAM, lineHeight:0.95, letterSpacing:"-0.02em", fontStyle:"italic" }}>
                Act. Verify. Earn.{" "}<span style={{ color:SAGE }}>Elevate.</span>
              </h2>
            </div>
          </Reveal>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:"1px", background:"rgba(232,112,74,0.07)" }}>
            {[
              { n:"01", icon:"&#9670;", t:"Perform a Conscious Action", d:"Log acts of kindness, sustainability, community service, or personal growth through the ElevateAnima app.", color:TERRA },
              { n:"02", icon:"&#9650;", t:"AI & Peer Verification", d:"Multi-layered verification via AI models, peer review, and smart device integration ensures authenticity.", color:AMBER },
              { n:"03", icon:"&#9825;", t:"Earn Compassion Tokens", d:"Verified actions reward you with HEART tokens. More impactful actions earn more tokens.", color:SAGE },
              { n:"04", icon:"&#9728;", t:"Shape the Future", d:"Stake HEART tokens to earn MIND governance tokens and vote on the platform's direction through the DAO.", color:TERRA },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i*0.09}>
                <div style={{ background:BG2, padding:"3.5rem 2.8rem", height:"100%" }}>
                  <div style={{ ...N, fontWeight:800, fontSize:11, color:"rgba(232,112,74,0.3)", letterSpacing:"0.2em", marginBottom:"1.5rem" }}>{s.n}</div>
                  <div style={{ fontSize:22, color:s.color, marginBottom:"1.2rem" }} dangerouslySetInnerHTML={{ __html:s.icon }} />
                  <h3 style={{ ...S, fontWeight:600, fontSize:20, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>{s.t}</h3>
                  <p style={{ ...N, fontWeight:400, fontSize:13, color:DIM3, lineHeight:1.9 }}>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} style={{ textAlign:"center", paddingTop:"4rem" }}>
            <button onClick={() => setPage("how-it-works")} data-hover style={{ background:"none", border:`1.5px solid ${TERRA}`, color:TERRA, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"14px 36px", transition:"all 0.25s" }} onMouseEnter={e=>{e.currentTarget.style.background=TERRA;e.currentTarget.style.color=BG;}} onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color=TERRA;}}>
              Learn more &#8594;
            </button>
          </Reveal>
        </div>
      </section>

      {/* ── TOKENS ── */}
      <section style={{ padding:"12rem 5vw" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <Reveal>
            <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:AMBER, marginBottom:"4rem", textAlign:"center" }}>Dual Token System</div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1px", background:"rgba(212,168,71,0.08)" }}>
            {[
              { sym:"&#9825;", code:"HEART", name:"Compassion Tokens", sub:"Everyday utility token", color:TERRA, items:["Earned through verified conscious actions","Used for platform features and challenges","Donate to NGOs and global causes","Participate in community events","Stake to earn Awareness Tokens"] },
              { sym:"&#9728;", code:"MIND", name:"Awareness Tokens", sub:"Governance token", color:SAGE, items:["Vote on platform decisions through the DAO","Propose new features and initiatives","Delegate voting power to trusted members","Access governance rewards and badges","Shape the future of ElevateAnima"] },
            ].map((t, i) => (
              <Reveal key={t.code} delay={i*0.15}>
                <div style={{ background:BG, padding:"4.5rem 4rem" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"1rem", marginBottom:"2rem" }}>
                    <span style={{ fontSize:36, color:t.color }} dangerouslySetInnerHTML={{ __html:t.sym }} />
                    <div>
                      <div style={{ ...N, fontWeight:800, fontSize:20, color:t.color, letterSpacing:"0.05em" }}>{t.code}</div>
                      <div style={{ ...N, fontSize:11, fontWeight:600, color:"rgba(245,240,232,0.4)", letterSpacing:"0.1em", textTransform:"uppercase" }}>{t.sub}</div>
                    </div>
                  </div>
                  <h3 style={{ ...S, fontWeight:600, fontSize:28, color:CREAM, marginBottom:"2rem", fontStyle:"italic" }}>{t.name}</h3>
                  <div style={{ display:"flex", flexDirection:"column", gap:"0.8rem" }}>
                    {t.items.map(item => (
                      <div key={item} style={{ display:"flex", alignItems:"flex-start", gap:"0.8rem" }}>
                        <span style={{ color:t.color, opacity:0.5, fontSize:9, marginTop:"0.4rem", flexShrink:0 }}>&#9670;</span>
                        <span style={{ ...N, fontSize:14, fontWeight:400, color:DIM3, lineHeight:1.8 }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2} style={{ textAlign:"center", paddingTop:"4rem" }}>
            <button onClick={() => setPage("tokenomics")} data-hover style={{ background:AMBER, border:"none", color:BG, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"14px 36px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
              View Full Tokenomics &#8594;
            </button>
          </Reveal>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding:"6rem 5vw 12rem", background:BG2 }}>
        <div style={{ maxWidth:1200, margin:"0 auto", borderTop:`1px solid rgba(232,112,74,0.1)` }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)" }}>
            {[
              { to:1000000000, suffix:"", prefix:"", label:"Compassion Tokens Initial Supply", val:"1B" },
              { val:"Phase 1", label:"Beta: 1,000 testers" },
              { val:"50K+", label:"Target active users at launch" },
              { val:"5+", label:"Major NGO partnerships planned" },
            ].map((s, i) => (
              <Reveal key={i} delay={i*0.09}>
                <div style={{ padding:"4rem 3rem 4rem 0", borderRight:i<3?`1px solid rgba(232,112,74,0.08)`:"none" }}>
                  <div style={{ ...S, fontWeight:600, fontSize:"clamp(2.5rem, 4.5vw, 4.5rem)", color:CREAM, lineHeight:1, letterSpacing:"-0.02em", marginBottom:"0.8rem", fontStyle:"italic" }}>
                    {s.val}
                  </div>
                  <div style={{ ...N, fontSize:11, fontWeight:600, letterSpacing:"0.15em", textTransform:"uppercase", color:"rgba(212,168,71,0.55)" }}>{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── USE CASES PREVIEW ── */}
      <section style={{ padding:"0 5vw 14rem" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <Reveal>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"4rem" }}>
              <div>
                <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA, marginBottom:"1.5rem" }}>Who It's For</div>
                <h2 style={{ ...S, fontWeight:600, fontSize:"clamp(2.5rem, 4.5vw, 4.5rem)", color:CREAM, lineHeight:0.95, fontStyle:"italic" }}>
                  Everyone who wants<br /><span style={{ color:SAGE }}>to make a difference.</span>
                </h2>
              </div>
              <button onClick={() => setPage("use-cases")} data-hover style={{ ...N, fontSize:11, fontWeight:600, letterSpacing:"0.15em", color:TERRA, background:"none", border:"none", display:"flex", alignItems:"center", gap:8, transition:"gap 0.2s" }} onMouseEnter={e=>e.currentTarget.style.gap="16px"} onMouseLeave={e=>e.currentTarget.style.gap="8px"}>
                All use cases &#8594;
              </button>
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:"1px", background:`rgba(122,158,126,0.08)` }}>
            {[
              { t:"Individual Growth", d:"Track your conscious actions, earn HEART tokens, and watch your personal consciousness grow — while contributing to something bigger than yourself.", color:TERRA },
              { t:"Corporate Social Responsibility", d:"Integrate ElevateAnima into your CSR programs. Reward employees for conscious actions, measure impact, and build a purpose-driven workforce.", color:AMBER },
              { t:"NGO Collaboration", d:"Partner with ElevateAnima to create global challenges aligned with your mission — from environmental conservation to mental health awareness.", color:SAGE },
            ].map((uc, i) => (
              <Reveal key={uc.t} delay={i*0.1}>
                <motion.div data-hover onClick={() => setPage("use-cases")} whileHover={{ background:"rgba(255,255,255,0.02)" }}
                  style={{ background:BG, padding:"3.5rem 3rem", cursor:"pointer", height:"100%" }}>
                  <div style={{ width:36, height:2, background:uc.color, marginBottom:"2rem", opacity:0.6 }} />
                  <h3 style={{ ...S, fontWeight:600, fontSize:22, color:CREAM, marginBottom:"1.2rem", fontStyle:"italic" }}>{uc.t}</h3>
                  <p style={{ ...N, fontWeight:400, fontSize:13, color:DIM3, lineHeight:1.9, marginBottom:"2rem" }}>{uc.d}</p>
                  <span style={{ ...N, fontSize:11, fontWeight:600, letterSpacing:"0.15em", color:uc.color }}>Learn more &#8594;</span>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:"12rem 5vw", background:BG2, position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:800, height:800, borderRadius:"50%", background:`radial-gradient(ellipse, rgba(122,158,126,0.05), transparent 70%)`, pointerEvents:"none" }} />
        <div style={{ maxWidth:700, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
          <Reveal>
            <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:SAGE, marginBottom:"2rem" }}>Join the Movement</div>
            <h2 style={{ ...S, fontWeight:600, fontSize:"clamp(3rem, 6vw, 6.5rem)", color:CREAM, marginBottom:"2rem", letterSpacing:"-0.02em", lineHeight:0.95, fontStyle:"italic" }}>
              Be part of the<br /><span style={{ color:TERRA }}>consciousness revolution.</span>
            </h2>
            <p style={{ ...N, fontSize:17, fontWeight:400, color:DIM, lineHeight:1.9, marginBottom:"3.5rem" }}>
              Every conscious action matters. Download the app, earn your first Compassion tokens, and start contributing to a more aware world — together.
            </p>
            <div style={{ display:"flex", gap:"1.2rem", justifyContent:"center", flexWrap:"wrap" }}>
              <button onClick={() => setPage("contact")} data-hover style={{ background:TERRA, border:"none", color:BG, ...N, fontSize:12, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", padding:"18px 44px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                Download the App
              </button>
              <button onClick={() => setPage("how-it-works")} data-hover style={{ background:"transparent", border:`1.5px solid rgba(122,158,126,0.4)`, color:SAGE, ...N, fontSize:12, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", padding:"17px 44px", transition:"all 0.25s" }} onMouseEnter={e=>{e.currentTarget.style.borderColor=SAGE;}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(122,158,126,0.4)";}}>
                Read the Whitepaper
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOW IT WORKS
// ═══════════════════════════════════════════════════════════════════════════════
function HowItWorksPage({ setPage }) {
  const [open, setOpen] = useState(null);

  const features = [
    { t:"Action Tracking", d:"Users can log and track their conscious actions across various areas like sustainability, personal growth, and community service, helping them stay mindful of their contributions. The app supports manual logging, wearable device integration, and smart home system connections for automatic tracking." },
    { t:"Verification", d:"Each action is verified using a multi-layered system — AI-driven models, peer review from other users, witness confirmations, and smart device integration. All verified actions are stored immutably on the blockchain, ensuring transparency and authenticity." },
    { t:"Gamification", d:"Earn Compassion Tokens for completing actions, participate in community challenges, and climb leaderboards. Badges, levels, and achievement systems keep you engaged while you improve yourself and the world around you." },
    { t:"Real-World Impact", d:"Compassion Tokens can be donated to partner NGOs, used for global initiatives, or spent on personal growth resources. Every token directly connects your actions with positive global change, verified through our partner network." },
    { t:"Personalized AI Suggestions", d:"Our AI engine provides personalized action recommendations based on your history, preferences, and global consciousness needs. Educational content accompanies each action type, giving you deeper insight into its impact." },
    { t:"Community Engagement", d:"Form groups, share experiences, and support each other's growth journeys. Community challenges focus on specific consciousness-raising goals, from local sustainability drives to global kindness initiatives." },
  ];

  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="How It Works" headline={<>Act. Verify.<br /><em style={{ color:TERRA }}>Earn. Elevate.</em></>} sub="A four-step journey from conscious action to global impact — powered by blockchain, verified by community, rewarded in HEART tokens." />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {/* Steps */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2, 1fr)", gap:"1px", background:"rgba(232,112,74,0.07)", marginBottom:"10rem" }}>
          {[
            { n:"01", t:"Submit a Conscious Action", d:"Log acts of kindness, sustainability, community service, or personal growth through the mobile app or connected wearable. Actions range from helping a neighbor to reducing your carbon footprint.", col:TERRA },
            { n:"02", t:"Multi-Layer Verification", d:"AI models, peer reviewers, and witness confirmations validate your action. Smart devices can auto-submit certain actions. All verified data is stored immutably on the Base blockchain.", col:AMBER },
            { n:"03", t:"Earn Compassion Tokens", d:"Verified actions reward you with HEART tokens proportional to their impact. More challenging or meaningful actions earn more. Stake HEART tokens to earn MIND governance tokens.", col:SAGE },
            { n:"04", t:"Drive Global Change", d:"Spend, donate, or stake your tokens. Vote on platform decisions. Participate in global challenges. Watch your actions ripple out — from personal growth to planetary consciousness.", col:TERRA },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i*0.08}>
              <div style={{ background:BG, padding:"4rem 3.5rem" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"1.5rem", marginBottom:"1.5rem" }}>
                  <span style={{ ...N, fontWeight:900, fontSize:11, color:"rgba(232,112,74,0.3)", letterSpacing:"0.2em" }}>{s.n}</span>
                  <div style={{ flex:1, height:1, background:`linear-gradient(90deg, ${s.col}, transparent)`, opacity:0.3 }} />
                </div>
                <h3 style={{ ...S, fontWeight:600, fontSize:24, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>{s.t}</h3>
                <p style={{ ...N, fontSize:14, fontWeight:400, color:DIM3, lineHeight:1.9 }}>{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Core Features Accordion */}
        <Reveal>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA, marginBottom:"1.5rem" }}>Core Features</div>
          <h2 style={{ ...S, fontWeight:600, fontSize:"clamp(2rem, 4vw, 3.5rem)", color:CREAM, marginBottom:"4rem", fontStyle:"italic" }}>
            Everything you need to elevate.
          </h2>
        </Reveal>

        {features.map((f, i) => (
          <Reveal key={f.t} delay={0.04*i}>
            <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }}>
              <button data-hover onClick={() => setOpen(open===i?null:i)}
                style={{ width:"100%", background:"none", border:"none", padding:"2rem 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ ...S, fontWeight:600, fontSize:20, color:open===i?TERRA:CREAM, transition:"color 0.2s", fontStyle:"italic" }}>
                  <span style={{ ...N, fontWeight:700, fontSize:11, color:"rgba(232,112,74,0.35)", marginRight:"1.5rem", letterSpacing:"0.1em", fontStyle:"normal" }}>0{i+1}</span>
                  {f.t}
                </span>
                <motion.div animate={{ rotate:open===i?45:0 }}
                  style={{ width:30, height:30, border:`1px solid ${open===i?TERRA:"rgba(232,112,74,0.2)"}`, display:"flex", alignItems:"center", justifyContent:"center", color:TERRA, fontSize:20, flexShrink:0, transition:"border-color 0.2s" }}>+</motion.div>
              </button>
              <AnimatePresence>
                {open===i && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.35, ease:easeOut }} style={{ overflow:"hidden" }}>
                    <div style={{ paddingBottom:"2.5rem", paddingLeft:"4rem" }}>
                      <p style={{ ...N, fontSize:15, fontWeight:400, color:DIM, lineHeight:1.95, maxWidth:700 }}>{f.d}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        ))}
        <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }} />

        <Reveal delay={0.2} style={{ paddingTop:"5rem" }}>
          <button onClick={() => setPage("contact")} data-hover style={{ background:TERRA, border:"none", color:BG, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"16px 40px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            Download the App
          </button>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TOKENOMICS
// ═══════════════════════════════════════════════════════════════════════════════
function TokenomicsPage({ setPage }) {
  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="Tokenomics" headline={<>Two tokens.<br /><em style={{ color:AMBER }}>One mission.</em></>} sub="ElevateAnima operates on a dual-token system designed to incentivize conscious action and community governance." accent={AMBER} />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {/* Token cards */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3rem", marginBottom:"10rem" }}>
          {[
            { sym:"&#9825;", code:"HEART", name:"Compassion Tokens", color:TERRA, supply:"1 Billion initial supply", model:"Deflationary — tokens burned as consciousness rises", desc:"Primary utility tokens within the ElevateAnima platform. Earned by completing verified conscious actions that positively impact the individual or the world.",
              uses:["Participate in conscious action challenges","Unlock platform features or services","Donate to partner NGOs and global causes","Participate in exclusive community events","Stake to earn Awareness Tokens"] },
            { sym:"&#9728;", code:"MIND", name:"Awareness Tokens", color:SAGE, supply:"Earned through staking and governance", model:"Distributed via engagement and contribution", desc:"Governance tokens providing voting rights in the platform's Decentralized Autonomous Organization. Shape the future of ElevateAnima.",
              uses:["Vote in the DAO on platform decisions","Propose new features, updates, or partnerships","Delegate voting power to community members","Access governance-related rewards or incentives","Increased power during periods of lower consciousness"] },
          ].map((t, i) => (
            <Reveal key={t.code} delay={i*0.15}>
              <div style={{ border:`1px solid rgba(${t.color===TERRA?"232,112,74":"122,158,126"},0.15)`, padding:"3.5rem" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"1.2rem", marginBottom:"2rem" }}>
                  <span style={{ fontSize:40, color:t.color }} dangerouslySetInnerHTML={{ __html:t.sym }} />
                  <div>
                    <div style={{ ...N, fontWeight:800, fontSize:22, color:t.color }}>{t.code}</div>
                    <div style={{ ...S, fontSize:16, fontWeight:600, color:"rgba(245,240,232,0.5)", fontStyle:"italic" }}>{t.name}</div>
                  </div>
                </div>
                <p style={{ ...N, fontSize:14, fontWeight:400, color:DIM3, lineHeight:1.85, marginBottom:"2rem" }}>{t.desc}</p>
                <div style={{ background:`rgba(${t.color===TERRA?"232,112,74":"122,158,126"},0.06)`, padding:"1.2rem 1.5rem", marginBottom:"2rem" }}>
                  <div style={{ ...N, fontSize:11, fontWeight:700, color:"rgba(245,240,232,0.4)", letterSpacing:"0.15em", marginBottom:"0.4rem" }}>SUPPLY MODEL</div>
                  <div style={{ ...N, fontSize:13, fontWeight:600, color:t.color }}>{t.model}</div>
                </div>
                <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:"rgba(245,240,232,0.3)", marginBottom:"1rem" }}>Utility</div>
                {t.uses.map(u => (
                  <div key={u} style={{ display:"flex", alignItems:"flex-start", gap:"0.8rem", marginBottom:"0.7rem" }}>
                    <span style={{ color:t.color, opacity:0.5, fontSize:8, marginTop:"0.45rem", flexShrink:0 }}>&#9670;</span>
                    <span style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.7 }}>{u}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Distribution */}
        <Reveal>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:AMBER, marginBottom:"1.5rem" }}>Token Distribution</div>
          <h2 style={{ ...S, fontWeight:600, fontSize:"clamp(2rem, 4vw, 3.5rem)", color:CREAM, marginBottom:"4rem", fontStyle:"italic" }}>HEART Token Allocation</h2>
        </Reveal>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:"1px", background:"rgba(212,168,71,0.08)", marginBottom:"8rem" }}>
          {[
            { pct:"50%", label:"Public Sale", d:"Widespread community ownership" },
            { pct:"25%", label:"Partnerships & Initiatives", d:"Consciousness-raising programs" },
            { pct:"15%", label:"Team & Advisors", d:"5-year vesting period" },
            { pct:"10%", label:"Platform Reserve", d:"Future development & contingencies" },
          ].map((d, i) => (
            <Reveal key={d.label} delay={i*0.09}>
              <div style={{ background:BG, padding:"3rem 2.5rem" }}>
                <div style={{ ...S, fontWeight:600, fontSize:"clamp(2.5rem, 5vw, 5.5rem)", color:AMBER, lineHeight:1, marginBottom:"1rem", fontStyle:"italic" }}>{d.pct}</div>
                <div style={{ ...N, fontWeight:700, fontSize:14, color:CREAM, marginBottom:"0.5rem" }}>{d.label}</div>
                <div style={{ ...N, fontSize:12, fontWeight:400, color:DIM3 }}>{d.d}</div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Burn mechanism */}
        <Reveal>
          <div style={{ border:`1px solid rgba(232,112,74,0.12)`, padding:"4rem", background:"rgba(232,112,74,0.02)" }}>
            <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA, marginBottom:"1.5rem" }}>Dynamic Supply Mechanism</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4rem" }}>
              <div>
                <h3 style={{ ...S, fontWeight:600, fontSize:22, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>When consciousness rises &#8593;</h3>
                <p style={{ ...N, fontSize:14, fontWeight:400, color:DIM3, lineHeight:1.85 }}>HEART tokens are burned, reducing the total supply and increasing scarcity. As positive collective behavior grows, token value appreciates — aligning economic incentives with human progress.</p>
              </div>
              <div>
                <h3 style={{ ...S, fontWeight:600, fontSize:22, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>When consciousness falls &#8595;</h3>
                <p style={{ ...N, fontSize:14, fontWeight:400, color:DIM3, lineHeight:1.85 }}>New tokens are minted to incentivize more conscious action. The community is empowered through increased MIND governance power to implement corrective measures and drive positive change.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOVERNANCE
// ═══════════════════════════════════════════════════════════════════════════════
function GovernancePage({ setPage }) {
  const [open, setOpen] = useState(null);
  const items = [
    { t:"Proposal Process", d:"Any verified user with sufficient Awareness Tokens can submit proposals for platform changes, new features, or partnerships. Proposals are reviewed and discussed by the community before voting begins, ensuring a collaborative and thoughtful decision-making process." },
    { t:"Voting Mechanics", d:"Once proposals are submitted, the community votes using Awareness Tokens. Voting power is proportional to tokens held, with quadratic voting to prevent whale domination. All votes are transparently recorded on the blockchain for full accountability. Voting periods are predefined with minimum threshold requirements." },
    { t:"Tiered Proposal System", d:"Proposals are categorized into levels — minor changes, major updates, and critical decisions — each with different requirements and voting periods. This ensures appropriate community engagement for decisions of varying impact and complexity." },
    { t:"Delegation System", d:"Users can delegate voting power to trusted community members or subject matter experts. This enables users who lack time or expertise to still have their interests represented, creating a more informed and effective governance process." },
    { t:"Anti-Whale Measures", d:"A quadratic voting system enhances the influence of smaller token holders relative to larger ones, ensuring a more democratic decision-making process. No single entity can dominate platform governance." },
    { t:"Community Transparency", d:"All governance actions, including proposal submissions and voting outcomes, are publicly visible and stored immutably on the blockchain. A user-friendly interface translates blockchain data into accessible formats for all users." },
  ];

  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="Decentralized Governance" headline={<>Power to the<br /><em style={{ color:SAGE }}>community.</em></>} sub="ElevateAnima's governance is decentralized, empowering every user to shape the platform through our DAO structure." accent={SAGE} />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {/* Intro */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8rem", marginBottom:"10rem" }}>
          <Reveal>
            <p style={{ ...N, fontSize:17, fontWeight:400, color:DIM, lineHeight:1.9 }}>
              ElevateAnima operates through a Decentralized Autonomous Organization (DAO), where holders of <strong style={{ color:SAGE }}>Awareness (MIND) tokens</strong> have the power to vote on key decisions.
            </p>
            <p style={{ ...N, fontSize:17, fontWeight:400, color:DIM, lineHeight:1.9, marginTop:"1.5rem" }}>
              This structure ensures the platform evolves in alignment with the collective values of its user base — not the interests of a central authority.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <blockquote style={{ ...S, fontWeight:400, fontSize:"clamp(1.4rem, 2.5vw, 2rem)", color:CREAM, lineHeight:1.4, borderLeft:`2px solid ${SAGE}`, paddingLeft:"2.5rem", fontStyle:"italic" }}>
              "From new features to global impact initiatives, the ElevateAnima community has the power to guide the platform's future. Every voice matters."
            </blockquote>
          </Reveal>
        </div>

        {/* Governance accordion */}
        <Reveal>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:SAGE, marginBottom:"4rem" }}>How Governance Works</div>
        </Reveal>
        {items.map((f, i) => (
          <Reveal key={f.t} delay={0.04*i}>
            <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }}>
              <button data-hover onClick={() => setOpen(open===i?null:i)}
                style={{ width:"100%", background:"none", border:"none", padding:"2rem 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ ...S, fontWeight:600, fontSize:20, color:open===i?SAGE:CREAM, transition:"color 0.2s", fontStyle:"italic", textAlign:"left" }}>
                  <span style={{ ...N, fontWeight:700, fontSize:11, color:"rgba(122,158,126,0.4)", marginRight:"1.5rem", letterSpacing:"0.1em", fontStyle:"normal" }}>0{i+1}</span>
                  {f.t}
                </span>
                <motion.div animate={{ rotate:open===i?45:0 }} style={{ width:30, height:30, border:`1px solid ${open===i?SAGE:"rgba(122,158,126,0.2)"}`, display:"flex", alignItems:"center", justifyContent:"center", color:SAGE, fontSize:20, flexShrink:0, transition:"border-color 0.2s" }}>+</motion.div>
              </button>
              <AnimatePresence>
                {open===i && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.35, ease:easeOut }} style={{ overflow:"hidden" }}>
                    <div style={{ paddingBottom:"2.5rem", paddingLeft:"4rem" }}>
                      <p style={{ ...N, fontSize:15, fontWeight:400, color:DIM, lineHeight:1.95, maxWidth:700 }}>{f.d}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        ))}
        <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }} />

        {/* Earn governance */}
        <Reveal style={{ marginTop:"8rem" }}>
          <div style={{ background:BG2, padding:"4rem", border:`1px solid rgba(122,158,126,0.1)` }}>
            <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:SAGE, marginBottom:"1.5rem" }}>How to Participate</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:"3rem" }}>
              {[
                { n:"01", t:"Earn HEART tokens", d:"Perform and verify conscious actions through the app to earn Compassion tokens." },
                { n:"02", t:"Stake for MIND tokens", d:"Stake your HEART tokens to receive Awareness governance tokens proportional to your contribution." },
                { n:"03", t:"Vote and propose", d:"Use your MIND tokens to vote on proposals, submit your own ideas, or delegate to trusted members." },
              ].map(s => (
                <div key={s.n}>
                  <div style={{ ...N, fontWeight:900, fontSize:11, color:"rgba(122,158,126,0.3)", letterSpacing:"0.2em", marginBottom:"1rem" }}>{s.n}</div>
                  <h3 style={{ ...S, fontWeight:600, fontSize:18, color:CREAM, marginBottom:"0.8rem", fontStyle:"italic" }}>{s.t}</h3>
                  <p style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.85 }}>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// USE CASES
// ═══════════════════════════════════════════════════════════════════════════════
function UseCasesPage({ setPage }) {
  const [open, setOpen] = useState(null);
  const cases = [
    { t:"Individual Growth", col:TERRA, d:"ElevateAnima empowers users to track and improve their personal consciousness journey. Through conscious actions — from daily mindfulness to community service — users earn HEART tokens while fostering positive habits that enhance well-being, purpose, and awareness. Personalized AI recommendations guide your growth based on your unique patterns and goals." },
    { t:"Corporate Social Responsibility (CSR)", col:AMBER, d:"Businesses can integrate ElevateAnima to promote positive employee actions, contributing to corporate social responsibility goals. Companies can track and reward conscious behaviors, create inter-company challenges, and demonstrate measurable ESG impact — creating a more engaged, purpose-driven workforce while genuinely contributing to global well-being." },
    { t:"NGO Collaborations", col:SAGE, d:"Partnering with nonprofits, ElevateAnima creates global impact challenges that align individual actions with larger missions — environmental conservation, mental health awareness, social justice, and more. Users can donate tokens directly to partner NGOs, creating a direct link between personal action and organizational impact." },
    { t:"Educational Institutions", col:TERRA, d:"Schools and universities can integrate ElevateAnima into their curriculum, encouraging students to participate in conscious living challenges and promoting sustainability and social responsibility. Inter-school competitions and student challenges foster an environment of growth, awareness, and real-world impact for future generations." },
    { t:"Healthcare Integration", col:AMBER, d:"By partnering with healthcare providers, ElevateAnima encourages users to engage in conscious actions that promote physical, mental, and emotional well-being. Wellness challenges, mindfulness practices, stress reduction programs, and healthy lifestyle tracking all connect to the token economy — rewarding health as a form of conscious living." },
    { t:"Government Collaboration", col:SAGE, d:"Working with local and national governments to create city-wide or national initiatives focused on raising collective consciousness. Aggregated, anonymized platform data helps inform policy decisions on sustainability, community well-being, and social impact, while citizens are rewarded for actions benefiting their communities." },
    { t:"Research Partnerships", col:TERRA, d:"Collaboration with academic institutions to study the long-term effects of increased consciousness on individuals and communities. Platform data contributes to research on human behavior, social impact, and the benefits of conscious actions — open-source tools allow global researchers to analyze anonymized data." },
  ];

  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="Use Cases" headline={<>Who it's<br /><em style={{ color:TERRA }}>built for.</em></>} sub="ElevateAnima creates opportunities for change across multiple dimensions — empowering individuals, businesses, and communities worldwide." />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {cases.map((c, i) => (
          <Reveal key={c.t} delay={i*0.04}>
            <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }}>
              <button data-hover onClick={() => setOpen(open===i?null:i)}
                style={{ width:"100%", background:"none", border:"none", padding:"2.2rem 0", display:"flex", justifyContent:"space-between", alignItems:"center", gap:"2rem" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"2.5rem", textAlign:"left" }}>
                  <span style={{ ...N, fontWeight:900, fontSize:11, color:"rgba(232,112,74,0.3)", letterSpacing:"0.15em", flexShrink:0 }}>{String(i+1).padStart(2,"0")}</span>
                  <span style={{ ...S, fontWeight:600, fontSize:"clamp(16px,1.6vw,20px)", color:open===i?c.col:CREAM, transition:"color 0.2s", fontStyle:"italic" }}>{c.t}</span>
                </div>
                <motion.div animate={{ rotate:open===i?45:0 }} style={{ width:32, height:32, flexShrink:0, border:`1px solid ${open===i?c.col:"rgba(232,112,74,0.15)"}`, display:"flex", alignItems:"center", justifyContent:"center", color:c.col, fontSize:20, transition:"border-color 0.2s" }}>+</motion.div>
              </button>
              <AnimatePresence>
                {open===i && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.35, ease:easeOut }} style={{ overflow:"hidden" }}>
                    <div style={{ paddingBottom:"3rem", paddingLeft:"calc(2.5rem + 11px + 2.5rem)" }}>
                      <p style={{ ...N, fontWeight:400, fontSize:15, color:DIM, lineHeight:1.95, maxWidth:720 }}>{c.d}</p>
                      <div style={{ marginTop:"1.5rem" }}>
                        <button data-hover onClick={() => setPage("contact")} style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:c.col, background:"none", border:"none", display:"flex", alignItems:"center", gap:"0.6rem", transition:"gap 0.2s" }} onMouseEnter={e=>e.currentTarget.style.gap="1.2rem"} onMouseLeave={e=>e.currentTarget.style.gap="0.6rem"}>
                          Get involved &#8594;
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        ))}
        <div style={{ borderTop:`1px solid rgba(245,240,232,0.06)` }} />
        <Reveal delay={0.2} style={{ paddingTop:"6rem", textAlign:"center" }}>
          <p style={{ ...N, fontSize:16, color:DIM3, marginBottom:"2rem" }}>Don't see your use case? We'd love to hear it.</p>
          <button onClick={() => setPage("contact")} data-hover style={{ background:TERRA, border:"none", color:BG, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"16px 40px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            Start a Conversation
          </button>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROADMAP
// ═══════════════════════════════════════════════════════════════════════════════
function RoadmapPage({ setPage }) {
  const phases = [
    { phase:"Phase 1", title:"Initial Setup", dur:"Months 1–3", status:"upcoming", col:TERRA, items:["Finalize platform architecture on Base blockchain","Build ElevateAnima app prototype with core features","Complete smart contract development and initial audit","Form advisory board of 5–7 members","Develop first AI verification models","Secure seed funding of $20M"] },
    { phase:"Phase 2", title:"Beta Launch", dur:"Month 4", status:"upcoming", col:AMBER, items:["Release beta to 1,000 diverse testers","Stress test blockchain integration — target 100 TPS","Complete comprehensive third-party security audit","Achieve 80% user satisfaction among beta testers","Implement analytics: DAU, action rates, token circulation"] },
    { phase:"Phase 3", title:"Full Launch", dur:"Month 6+", status:"upcoming", col:SAGE, items:["Introduce complete platform with all core features","Reach 50,000 active users within first month","Launch first DAO governance vote","Marketing campaign targeting 1M downloads by month 8","Secure 5 major NGO and 10 corporate CSR partnerships"] },
    { phase:"Phase 4", title:"Ecosystem Expansion", dur:"Months 9–12", status:"upcoming", col:TERRA, items:["Launch developer APIs for third-party integrations","Implement cross-chain interoperability","Reach 250,000 active users and 1,000 corporate accounts","First annual token burn based on consciousness metrics","Impact dashboards for corporate partners"] },
    { phase:"Phase 5", title:"Global Scaling", dur:"Year 2", status:"upcoming", col:AMBER, items:["Launch in 5 new countries with localized apps","Global challenge with 1 million participants","Advanced AI-driven personalized growth recommendations","Reach 1 million active users globally","Achieve financial break-even by Q4 Year 2"] },
  ];

  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="Roadmap" headline={<>The path<br /><em style={{ color:AMBER }}>forward.</em></>} sub="Our phased approach to building the world's first Base-powered decentralized consciousness ecosystem." accent={AMBER} />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {phases.map((p, i) => (
          <Reveal key={p.phase} delay={i*0.08}>
            <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:"4rem", borderTop:`1px solid rgba(245,240,232,0.05)`, padding:"4rem 0", alignItems:"start" }}>
              <div>
                <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:"rgba(245,240,232,0.25)", marginBottom:"0.5rem" }}>{p.phase}</div>
                <div style={{ ...S, fontWeight:600, fontSize:26, color:p.col, fontStyle:"italic", marginBottom:"0.5rem" }}>{p.title}</div>
                <div style={{ ...N, fontSize:12, fontWeight:600, color:"rgba(245,240,232,0.35)", letterSpacing:"0.05em" }}>{p.dur}</div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.7rem" }}>
                {p.items.map(item => (
                  <div key={item} style={{ display:"flex", alignItems:"flex-start", gap:"0.8rem" }}>
                    <span style={{ color:p.col, opacity:0.45, fontSize:8, marginTop:"0.45rem", flexShrink:0 }}>&#9670;</span>
                    <span style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.75 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
        <div style={{ borderTop:`1px solid rgba(245,240,232,0.05)` }} />
        <Reveal delay={0.2} style={{ paddingTop:"5rem" }}>
          <button onClick={() => setPage("contact")} data-hover style={{ background:AMBER, border:"none", color:BG, ...N, fontSize:11, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"16px 40px", transition:"all 0.25s" }} onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            Join Early Access
          </button>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ABOUT / WHO WE ARE
// ═══════════════════════════════════════════════════════════════════════════════
function AboutPage({ setPage }) {
  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="About ElevateAnima" headline={<>Builder-led.<br /><em style={{ color:SAGE }}>Heart-driven.</em></>} sub="We're a non-profit organization building the infrastructure for a more conscious world." accent={SAGE} />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        {/* Mission */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8rem", marginBottom:"10rem" }}>
          <Reveal>
            <p style={{ ...N, fontSize:18, fontWeight:400, color:DIM, lineHeight:1.9 }}>
              ElevateAnima is a decentralized platform built on the <strong style={{ color:CREAM }}>Base blockchain</strong>, built for accessibility and low fees — making conscious action rewards available to global consciousness and positive social impact.
            </p>
            <p style={{ ...N, fontSize:18, fontWeight:400, color:DIM, lineHeight:1.9, marginTop:"1.5rem" }}>
              We incentivize individuals and communities to engage in conscious actions — acts of kindness, sustainability efforts, and self-improvement — by rewarding them with Compassion and Awareness tokens.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p style={{ ...N, fontSize:16, fontWeight:400, color:DIM3, lineHeight:1.9 }}>
              Led by <strong style={{ color:CREAM }}>Rama Ituarte</strong>, ElevateAnima brings together blockchain rigor and a genuine belief in human potential. We're not chasing trends — we're building the infrastructure for humanity's next leap.
            </p>
            <p style={{ ...N, fontSize:16, fontWeight:400, color:DIM3, lineHeight:1.9, marginTop:"1.5rem" }}>
              As a transparent non-profit, all proceeds are reinvested into the platform and consciousness-raising initiatives. No profit-sharing. No hidden agendas.
            </p>
            <div style={{ marginTop:"2rem", padding:"1.5rem", border:`1px solid rgba(122,158,126,0.15)`, background:"rgba(122,158,126,0.03)" }}>
              <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:SAGE, marginBottom:"0.5rem" }}>Non-Profit Status</div>
              <div style={{ ...N, fontSize:14, fontWeight:600, color:CREAM }}>Transparent. Community-owned. Mission-driven.</div>
            </div>
          </Reveal>
        </div>

        {/* Core Values */}
        <Reveal>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:TERRA, marginBottom:"4rem" }}>Core Values</div>
        </Reveal>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:"1px", background:"rgba(232,112,74,0.07)", marginBottom:"10rem" }}>
          {[
            { v:"Compassion", d:"At the heart of ElevateAnima is a commitment to kindness and empathy. All platform features and rewards encourage empathetic actions and understanding.", col:TERRA },
            { v:"Transparency", d:"All actions, tokens, and governance are verified through blockchain technology, ensuring immutable transparency. Regular, clear communication about platform operations.", col:AMBER },
            { v:"Decentralization", d:"Built on Base and Ethereum, ensuring trustless governance, ensuring trustless governance. Our DAO structure puts the power in the hands of our users.", col:SAGE },
            { v:"Environmental Stewardship", d:"We recognize the intrinsic link between human consciousness and planetary health. ElevateAnima actively promotes and rewards environmental sustainability.", col:TERRA },
            { v:"Continuous Growth", d:"We believe in the power of ongoing personal and collective evolution. Our platform encourages continuous learning, self-improvement, and expansion of consciousness.", col:AMBER },
            { v:"Inclusivity", d:"Seamless onboarding makes ElevateAnima accessible to all — empowering individuals and organizations to contribute to global well-being without barriers.", col:SAGE },
          ].map((v, i) => (
            <Reveal key={v.v} delay={i*0.08}>
              <div style={{ background:BG, padding:"3.5rem 3rem" }}>
                <div style={{ width:32, height:2, background:v.col, marginBottom:"1.5rem", opacity:0.5 }} />
                <h3 style={{ ...S, fontWeight:600, fontSize:20, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>{v.v}</h3>
                <p style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.9 }}>{v.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Leadership */}
        <Reveal>
          <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", color:SAGE, marginBottom:"3rem" }}>Leadership</div>
        </Reveal>
        <Reveal delay={0.1}>
          <div style={{ border:`1px solid rgba(122,158,126,0.1)`, padding:"4rem" }}>
            <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:"4rem", alignItems:"start" }}>
              <div style={{ width:80, height:80, border:`1px solid rgba(122,158,126,0.2)`, background:"rgba(122,158,126,0.05)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <img src="/rama-headshot.png" alt="Rama Ituarte" style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:"top" }}/>
              </div>
              <div>
                <div style={{ ...S, fontWeight:600, fontSize:24, color:CREAM, fontStyle:"italic", marginBottom:"0.3rem" }}>Rama Ituarte</div>
                <div style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.25em", textTransform:"uppercase", color:SAGE, marginBottom:"1.5rem" }}>Founder &amp; Vision Lead</div>
                <p style={{ ...N, fontSize:15, fontWeight:400, color:DIM3, lineHeight:1.9, maxWidth:600, marginBottom:"2rem" }}>
                  Entrepreneur and consciousness explorer building ElevateAnima as a transparent non-profit to align economic incentives with humanity's collective evolution. Combining blockchain expertise with a deep belief in the power of compassion as a force for change.
                </p>
                <div style={{ display:"flex", gap:"2rem" }}>
                  {[["LinkedIn","https://www.linkedin.com/in/rama-ituarte/"],["X / Twitter","https://x.com/rama_ituarte"]].map(([l,h]) => (
                    <a key={l} href={h} target="_blank" rel="noopener noreferrer" data-hover style={{ ...N, fontSize:10, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:SAGE, textDecoration:"none", borderBottom:`1px solid rgba(122,158,126,0.25)`, paddingBottom:2, transition:"border-color 0.2s" }} onMouseEnter={e=>e.target.style.borderColor=SAGE} onMouseLeave={e=>e.target.style.borderColor="rgba(122,158,126,0.25)"}>
                      {l}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTACT / JOIN
// ═══════════════════════════════════════════════════════════════════════════════
function ContactPage() {
  const [form, setForm] = useState({ name:"", email:"", interest:"", message:"" });
  const [sent, setSent] = useState(false);
  const [focus, setFocus] = useState(null);

  const fieldStyle = (key) => ({ width:"100%", background:"transparent", border:"none", borderBottom:`1px solid ${focus===key?TERRA:"rgba(245,240,232,0.1)"}`, padding:"14px 0", ...N, fontSize:15, color:CREAM, outline:"none", transition:"border-color 0.25s", caretColor:TERRA });

  return (
    <div style={{ background:BG, minHeight:"100vh", paddingTop:56 }}>
      <PageHero kicker="Join the Movement" headline={<>Be part of<br /><em style={{ color:TERRA }}>something bigger.</em></>} glowX="50%" />
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"8rem 5vw 12rem" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1.5fr", gap:"10rem" }}>
          <Reveal>
            <p style={{ ...N, fontSize:16, fontWeight:400, color:DIM3, lineHeight:1.95, marginBottom:"4rem" }}>
              Whether you're an individual ready to start your consciousness journey, a company exploring CSR partnerships, or an NGO looking to amplify your impact — we'd love to connect.
            </p>
            <div style={{ display:"flex", flexDirection:"column", gap:"2.5rem" }}>
              {[["Email","rituarte@3clifestyle.com"],["Website","elevateanima.org"],["Built on","Base / Ethereum Blockchain"]].map(([l,v]) => (
                <div key={l}>
                  <div style={{ ...N, fontSize:9, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:"rgba(232,112,74,0.45)", marginBottom:"0.4rem" }}>{l}</div>
                  <div style={{ ...N, fontSize:14, fontWeight:500, color:DIM }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:"3rem", padding:"2rem", background:"rgba(122,158,126,0.04)", border:`1px solid rgba(122,158,126,0.1)` }}>
              <div style={{ ...N, fontSize:11, fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:SAGE, marginBottom:"0.8rem" }}>Non-Profit Commitment</div>
              <p style={{ ...N, fontSize:13, fontWeight:400, color:DIM3, lineHeight:1.8 }}>All proceeds reinvested into platform development and consciousness-raising initiatives. Team compensation is fixed, reasonable, and publicly reported.</p>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            {sent ? (
              <motion.div initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} style={{ border:`1px solid rgba(122,158,126,0.15)`, padding:"5rem 4rem", textAlign:"center" }}>
                <div style={{ fontSize:48, marginBottom:"2rem", color:SAGE }}>&#9825;</div>
                <h3 style={{ ...S, fontWeight:600, fontSize:26, color:CREAM, marginBottom:"1rem", fontStyle:"italic" }}>Thank you for reaching out.</h3>
                <p style={{ ...N, fontSize:15, color:DIM3, lineHeight:1.9 }}>We'll be in touch soon. Together, we're building a more conscious world — one action at a time.</p>
              </motion.div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:"2.8rem" }}>
                {[{ k:"name",l:"Your Name",t:"text" },{ k:"email",l:"Email Address",t:"email" },{ k:"interest",l:"I am a... (Individual / Company / NGO / Researcher)",t:"text" }].map(({ k,l,t }) => (
                  <div key={k}>
                    <label style={{ ...N, fontSize:9, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:"rgba(232,112,74,0.5)", display:"block", marginBottom:"0.6rem" }}>{l}</label>
                    <input type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} onFocus={()=>setFocus(k)} onBlur={()=>setFocus(null)} style={fieldStyle(k)} />
                  </div>
                ))}
                <div>
                  <label style={{ ...N, fontSize:9, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", color:"rgba(232,112,74,0.5)", display:"block", marginBottom:"0.6rem" }}>How would you like to be involved?</label>
                  <textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} onFocus={()=>setFocus("message")} onBlur={()=>setFocus(null)} rows={5} style={{ ...fieldStyle("message"), resize:"none" }} />
                </div>
                <button onClick={() => { if(form.email&&form.name) setSent(true); }} data-hover
                  style={{ background:TERRA, border:"none", color:BG, ...N, fontSize:12, fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", padding:"18px", width:"100%", transition:"all 0.25s" }}
                  onMouseEnter={e=>e.currentTarget.style.opacity="0.88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                  Join the Movement
                </button>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("home");
  const go = useCallback((p) => { setPage(p); window.scrollTo({ top:0, behavior:"instant" }); }, []);

  const Page = useMemo(() => {
    switch(page) {
      case "home":         return <HomePage setPage={go} />;
      case "how-it-works": return <HowItWorksPage setPage={go} />;
      case "tokenomics":   return <TokenomicsPage setPage={go} />;
      case "governance":   return <GovernancePage setPage={go} />;
      case "use-cases":    return <UseCasesPage setPage={go} />;
      case "roadmap":      return <RoadmapPage setPage={go} />;
      case "about":        return <AboutPage setPage={go} />;
      case "nonprofit":    return <AboutPage setPage={go} />;
      case "vision":       return <AboutPage setPage={go} />;
      case "contact":      return <ContactPage />;
      default:             return <HomePage setPage={go} />;
    }
  }, [page, go]);

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="grain-overlay" />
      <ScrollBar />
      <Cursor />
      <Nav page={page} setPage={go} />
      <AnimatePresence mode="wait">
        <motion.main key={page} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.38, ease:[0.16,1,0.3,1] }}>
          {Page}
        </motion.main>
      </AnimatePresence>
    </>
  );
}