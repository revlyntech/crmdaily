'use client';

// Shown when WordPress cannot be reached and no saved copy exists.
export default function ArticleError({ reset }) {
  return (
    <div style={{ maxWidth:640, margin:'80px auto', padding:'0 32px', textAlign:'center' }}>
      <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:36, color:'#0F172A', margin:'16px 0' }}>This article did not load</h1>
      <p style={{ fontFamily:"'Inter',sans-serif", fontSize:16, color:'#64748B', lineHeight:1.7, marginBottom:24 }}>The problem is on our side and is usually brief.</p>
      <button onClick={() => reset()} style={{ background:'#0F172A', color:'#fff', border:'none', padding:'14px 28px', fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, letterSpacing:'0.1em', cursor:'pointer' }}>TRY AGAIN</button>
    </div>
  );
}
