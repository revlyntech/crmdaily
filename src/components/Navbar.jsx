'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { INDUSTRIES } from "@/data/industriesData";

const navLinks = [
  { label: "News",       to: "/news" },
  { label: "Guides",     to: "/guides" },
  { label: "Tools",      to: "/tools" },
  { label: "Newsletter", to: "/newsletter" },{ label: "Glossary", to: "/glossary" },
  { label: "About",      to: "/about" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const linkStyle = (active) => ({
    color: active ? "#E85D3A" : "#0F172A",
    fontSize: 11, fontFamily: "'Space Mono',monospace", fontWeight: 700,
    letterSpacing: "0.1em", textTransform: "uppercase",
    padding: "0 clamp(7px, 1.1vw, 18px)", whiteSpace: "nowrap", opacity: active ? 1 : 0.65,
    transition: "all 0.2s", textDecoration: "none",
    height: 68, display: "flex", alignItems: "center",
  });

  return (
    <>
      <style>{`
        .nav-desktop { display: flex; align-items: center; gap: 0; height: 68px; }
        .nav-hamburger { display: none; background: none; border: none; cursor: pointer; padding: 4px; flex-direction: column; gap: 5px; }
        .nav-dropdown-wrap { position: relative; height: 68px; display: flex; align-items: center; }
        .nav-dropdown-panel {
          position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
          background: #FAFBFC; border: 1px solid rgba(15,23,42,0.1); border-top: 2px solid #E85D3A;
          box-shadow: 0 20px 40px -12px rgba(15,23,42,0.25); padding: 18px;
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px 20px;
          width: 480px; max-width: calc(100vw - 48px); z-index: 200;
        }
        .nav-dropdown-item {
          font-family: 'Inter',sans-serif; font-size: 12.5px; color: #0F172A; text-decoration: none;
          padding: 8px 6px; display: block; border-radius: 2px; transition: background 0.15s, color 0.15s;
        }
        .nav-dropdown-item:hover { background: rgba(232,93,58,0.08); color: #E85D3A; }
        .nav-dropdown-viewall {
          grid-column: 1 / -1; margin-top: 10px; padding-top: 14px; border-top: 1px solid rgba(15,23,42,0.08);
          font-family: 'Space Mono',monospace; font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
          color: #E85D3A; text-decoration: none;
        }
        @media (max-width: 1100px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
          .nav-header-inner { padding: 0 16px !important; }
        }
      `}</style>
      <header style={{ background:"#FAFBFC", borderBottom:"1px solid rgba(0,0,0,0.1)", position:"sticky", top:0, zIndex:100, boxShadow:scrolled?"0 2px 20px rgba(0,0,0,0.08)":"none", transition:"box-shadow 0.3s ease" }}>
        <div className="nav-header-inner" style={{ maxWidth:1400, margin:"0 auto", padding:"0 32px", display:"flex", alignItems:"center", justifyContent:"space-between", height:68 }}>

          <Link href="/" style={{ display:"flex", flexDirection:"column", textDecoration:"none", gap:2 }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:1 }}>
              <span style={{ fontFamily:"'DM Serif Display',serif", fontSize:26, fontWeight:400, color:"#0F172A", letterSpacing:"-0.03em", lineHeight:1 }}>crm</span>
              <span style={{ fontFamily:"'DM Serif Display',serif", fontSize:26, fontWeight:400, color:"#E85D3A", letterSpacing:"-0.03em", lineHeight:1 }}>daily</span>
              <span style={{ width:7, height:7, background:"#E85D3A", borderRadius:"50%", marginLeft:2, marginBottom:3, flexShrink:0 }} className="pulse" />
            </div>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:7, color:"rgba(0,0,0,0.3)", letterSpacing:"0.18em", textTransform:"uppercase" }}>CRM & GTM Intelligence Daily</span>
          </Link>

          {/* Desktop nav */}
          <nav className="nav-desktop">
            {navLinks.map(l => {
              const active = pathname === l.to;
              return (
                <span key={l.to} style={{ display: "contents" }}>
                  <Link href={l.to} style={linkStyle(active)}
                    onMouseEnter={e => { e.currentTarget.style.opacity="1"; e.currentTarget.style.color="#E85D3A"; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity=active?"1":"0.65"; e.currentTarget.style.color=active?"#E85D3A":"#0F172A"; }}>
                    {l.label}
                  </Link>
                  {l.label === "Tools" && (
                    <div
                      className="nav-dropdown-wrap"
                      onMouseEnter={() => setIndustriesOpen(true)}
                      onMouseLeave={() => setIndustriesOpen(false)}
                    >
                      <Link href="/industries" style={linkStyle(pathname.startsWith("/industries"))}
                        onMouseEnter={e => { e.currentTarget.style.opacity="1"; e.currentTarget.style.color="#E85D3A"; }}
                        onMouseLeave={e => { e.currentTarget.style.opacity=pathname.startsWith("/industries")?"1":"0.65"; e.currentTarget.style.color=pathname.startsWith("/industries")?"#E85D3A":"#0F172A"; }}>
                        Industries {industriesOpen ? "▲" : "▼"}
                      </Link>
                      <AnimatePresence>
                        {industriesOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.15 }}
                            className="nav-dropdown-panel"
                          >
                            {INDUSTRIES.map((ind) => (
                              <Link key={ind.slug} href={`/industries/${ind.slug}`} className="nav-dropdown-item">
                                {ind.name}
                              </Link>
                            ))}
                            <Link href="/industries" className="nav-dropdown-viewall">
                              VIEW ALL INDUSTRIES →
                            </Link>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </span>
              );
            })}
            <Link href="/crm-tools" style={linkStyle(pathname==="/crm-tools")}
              onMouseEnter={e => { e.currentTarget.style.opacity="1"; e.currentTarget.style.color="#E85D3A"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity=pathname==="/crm-tools"?"1":"0.65"; e.currentTarget.style.color=pathname==="/crm-tools"?"#E85D3A":"#0F172A"; }}>
              CRM Tools
            </Link>
            <Link href="/contact" style={linkStyle(pathname==="/contact")}
              onMouseEnter={e => { e.currentTarget.style.opacity="1"; e.currentTarget.style.color="#E85D3A"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity="0.65"; e.currentTarget.style.color="#0F172A"; }}>
              Contact
            </Link>
            <Link href="/newsletter"
              style={{ marginLeft:12, whiteSpace:"nowrap", flexShrink:0, background:"#E85D3A", color:"#fff", padding:"0 18px", height:42, display:"flex", alignItems:"center", fontFamily:"'Space Mono',monospace", fontSize:10, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", transition:"background 0.2s", textDecoration:"none" }}
              onMouseEnter={e => e.currentTarget.style.background="#0F172A"}
              onMouseLeave={e => e.currentTarget.style.background="#E85D3A"}>
              SUBSCRIBE FREE
            </Link>
          </nav>

          {/* Hamburger */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="nav-hamburger" aria-label="Menu">
            {[0,1,2].map(i => (
              <span key={i} style={{ display:"block", width:22, height:2, background:"#0F172A", transition:"all 0.2s",
                transform:mobileOpen&&i===0?"rotate(45deg) translateY(7px)":mobileOpen&&i===2?"rotate(-45deg) translateY(-7px)":"none",
                opacity:mobileOpen&&i===1?0:1 }} />
            ))}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}
              style={{ borderTop:"1px solid rgba(0,0,0,0.08)", background:"#FAFBFC", overflow:"hidden" }}>
              <div style={{ padding:"16px 20px 24px" }}>
                {navLinks.map(l => (
                  <span key={l.to} style={{ display: "contents" }}>
                    <Link href={l.to}
                      style={{ display:"block", padding:"14px 0", fontFamily:"'Space Mono',monospace", fontSize:13, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", borderBottom:"1px solid rgba(0,0,0,0.06)", color:"#0F172A", textDecoration:"none" }}>
                      {l.label}
                    </Link>
                    {l.label === "Tools" && (
                      <>
                        <button
                          onClick={() => setIndustriesOpen(!industriesOpen)}
                          style={{ display:"flex", justifyContent:"space-between", alignItems:"center", width:"100%", padding:"14px 0", fontFamily:"'Space Mono',monospace", fontSize:13, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", borderBottom:"1px solid rgba(0,0,0,0.06)", color:"#0F172A", background:"none", border:"none", borderBottomColor:"rgba(0,0,0,0.06)", borderBottomWidth:1, borderBottomStyle:"solid", cursor:"pointer" }}>
                          Industries <span>{industriesOpen ? "▲" : "▼"}</span>
                        </button>
                        <AnimatePresence>
                          {industriesOpen && (
                            <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} style={{ overflow:"hidden" }}>
                              <div style={{ padding:"8px 0 8px 16px" }}>
                                {INDUSTRIES.map(ind => (
                                  <Link key={ind.slug} href={`/industries/${ind.slug}`}
                                    style={{ display:"block", padding:"8px 0", fontFamily:"'Inter',sans-serif", fontSize:13, color:"rgba(15,23,42,0.7)", textDecoration:"none" }}>
                                    {ind.name}
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    )}
                  </span>
                ))}
                {[{label:"CRM Tools",to:"/crm-tools"},{label:"Contact",to:"/contact"}].map(l => (
                  <Link key={l.to} href={l.to}
                    style={{ display:"block", padding:"14px 0", fontFamily:"'Space Mono',monospace", fontSize:13, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", borderBottom:"1px solid rgba(0,0,0,0.06)", color:"#0F172A", textDecoration:"none" }}>
                    {l.label}
                  </Link>
                ))}
                <Link href="/newsletter"
                  style={{ display:"block", marginTop:16, background:"#E85D3A", color:"#fff", padding:"14px 20px", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:"0.1em", textAlign:"center", textDecoration:"none" }}>
                  SUBSCRIBE FREE →
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}