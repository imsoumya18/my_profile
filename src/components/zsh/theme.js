// Shared stylesheet for the zsh/passport theme (home + beyond pages).
// Injected once per page via <ZshShell>.
export const ZSH_CSS = `
.z-root{--bg:#fff;--surface:#f6f8fa;--ink:#1f2328;--muted:#59636e;--accent:#1a7f37;--line:#d1d9e0;
  --card:#fff;--bar:rgba(255,255,255,.82);--cell0:#ebedf0;--c1:#bad9c3;--c2:#84ba93;--c3:#4c9b63;--glass:rgba(246,248,250,.82);
  --grid:rgba(26,127,55,.07);--glow:rgba(26,127,55,.16);--on-accent:#fff;
  --mono:'Geist Mono',ui-monospace,SFMono-Regular,Menlo,monospace;
  background:var(--bg);color:var(--ink);font-family:'Geist',ui-sans-serif,system-ui,sans-serif;font-size:16px;line-height:1.55;
  min-height:100vh;-webkit-font-smoothing:antialiased}
.z-root.z-dark{--bg:#0a1220;--surface:#0f1a2c;--ink:#e6edf3;--muted:#8b9bb4;--accent:#3fb950;--line:#1e2d45;
  --card:#0c1626;--bar:rgba(10,18,32,.78);--cell0:#16233a;--c1:#0e4429;--c2:#006d32;--c3:#26a641;--glass:rgba(15,26,44,.78);
  --grid:rgba(88,166,255,.06);--glow:rgba(47,129,247,.18);--on-accent:#04130a;
  background-image:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(47,129,247,.12),transparent 70%)}
.z-root{position:relative;transition:background-color .3s,color .3s}
.z-root *{box-sizing:border-box}
.z-bar,.z-hero,.z-root main,.z-foot{position:relative;z-index:1}
.z-bar{z-index:20}
.z-root a{color:inherit;text-decoration:none}
.z-wrap{max-width:1208px;margin:0 auto;padding:0 24px}
.z-mono{font-family:var(--mono)}
.z-accent{color:var(--accent)}.z-muted{color:var(--muted)}.z-ink{color:var(--ink)}
.z-small{font-size:15px}.z-tiny{font-size:13px}
.z-caret{display:inline-block;width:.55em;height:1em;background:var(--accent);vertical-align:-.12em;margin-left:2px;animation:zb 1s steps(1) infinite}
@keyframes zb{50%{opacity:0}}

/* status bar */
.z-bar{position:sticky;top:0;z-index:20;background:var(--bar);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.z-bar-in{display:flex;align-items:center;gap:14px;height:42px;font-family:var(--mono);font-size:13px}
.z-session{background:var(--accent);color:var(--on-accent);padding:2px 8px;border-radius:3px;font-weight:500}
.z-tabs{display:flex;gap:18px;overflow-x:auto;scrollbar-width:none}
.z-tabs a{color:var(--muted);white-space:nowrap}.z-tabs a:hover,.z-tabs a.on{color:var(--ink)}
.z-beyond{position:relative;margin-left:4px}
.z-beyond-btn{all:unset;cursor:pointer;color:var(--muted);white-space:nowrap;padding:4px 0}
.z-beyond:hover .z-beyond-btn,.z-beyond:focus-within .z-beyond-btn{color:var(--ink)}
.z-beyond-menu{position:absolute;top:100%;left:-12px;min-width:240px;padding:6px;border:1px solid var(--line);border-radius:8px;
  background:var(--card);box-shadow:0 16px 40px -16px rgba(0,0,0,.5);opacity:0;visibility:hidden;transform:translateY(4px);transition:all .15s}
.z-beyond:hover .z-beyond-menu,.z-beyond:focus-within .z-beyond-menu{opacity:1;visibility:visible;transform:none}
.z-beyond-menu a{display:flex;gap:8px;padding:7px 10px;border-radius:5px;white-space:nowrap}
.z-beyond-menu a:hover{background:var(--surface)}
.z-beyond-menu a .z-muted{margin-left:auto;padding-left:16px}
.z-open{margin-left:auto;display:flex;align-items:center;gap:6px;white-space:nowrap}
.z-dot{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 5px rgba(26,127,55,.12);animation:zp 2s infinite}
@keyframes zp{50%{box-shadow:0 0 0 8px rgba(26,127,55,0)}}

/* hero */
.z-hero{position:relative;padding:100px 0 40px;overflow:hidden}
.z-grid-bg{position:absolute;inset:-42px 0 0 0;pointer-events:none;
  background:linear-gradient(var(--grid) 1px,transparent 1px) 0 0/56px 56px,linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/56px 56px;
  mask-image:radial-gradient(ellipse 75% 85% at 100% 0%,#000 10%,transparent 78%)}
.z-grid-bg::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 50% 60% at 100% 0%,var(--glow),transparent 70%)}
.z-hero .z-wrap{position:relative}
.z-hero-cmd{font-size:16px;min-height:24px}
.z-name{font-size:clamp(44px,8.6vw,126px);font-weight:600;letter-spacing:-.05em;white-space:nowrap;line-height:1.05;margin:16px 0 0;min-height:1.1em}
.z-dash{width:50px;height:10px;background:var(--accent);margin:72px 0 84px 6px;transform-origin:left}
.z-hero-grid{display:grid;grid-template-columns:1fr 600px;gap:56px;align-items:start}
.z-lede{font-size:34px;font-weight:500;letter-spacing:-.02em;line-height:1.2;margin:0 0 24px}
.z-body{color:var(--muted);font-size:18px;line-height:1.55;margin:0 0 28px;max-width:560px}
.z-links{display:flex;flex-wrap:wrap;gap:8px}
.z-btn{display:inline-flex;align-items:center;gap:10px;padding:9px 14px;border:1px solid var(--line);border-radius:6px;
  font-family:var(--mono);font-size:13.5px;background:var(--card);transition:border-color .15s,background .15s}
.z-btn:hover{border-color:var(--muted);background:var(--surface)}
.z-arrow{color:var(--muted);font-size:12px}
.z-btn-solid{background:var(--accent);border-color:var(--accent);color:var(--on-accent)!important;font-family:inherit;font-weight:600;font-size:15px;padding:12px 20px}
.z-btn-solid .z-arrow{color:var(--on-accent)}.z-btn-solid:hover{filter:brightness(1.1)}
.z-btn-white{font-family:inherit;font-size:15px;padding:12px 18px}

/* ID card (passport) */
.z-card{width:640px;border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);overflow:hidden;box-shadow:0 1px 0 rgba(31,35,40,.04)}
.z-card-bar{display:grid;grid-template-columns:60px 1fr 60px;align-items:center;height:38px;padding:0 14px;border-bottom:1px solid var(--line);
  font-family:var(--mono);font-size:12.5px;color:var(--muted);text-align:center}
.z-lights{display:flex;gap:6px}.z-lights i{width:10px;height:10px;border-radius:50%;background:#d1d9e0;display:block}
.z-card-body{display:grid;grid-template-columns:168px 1fr 104px;gap:20px;padding:20px 18px 20px 20px}
.z-photo{position:relative;width:168px;height:212px;overflow:hidden;background:#fff}
.z-dark .z-photo-tint{mix-blend-mode:multiply;background:#3fb950}.z-dark .z-photo-lines{background:repeating-linear-gradient(0deg,rgba(10,18,32,.45) 0 1px,transparent 1px 3px)}
.z-photo img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.25) brightness(1.08);display:block}
.z-photo-tint{position:absolute;inset:0;background:#2f9e52;mix-blend-mode:screen}
.z-photo-lines{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.38) 0 1px,transparent 1px 3px)}
.z-card-data{position:relative;z-index:1;font-family:var(--mono);font-size:13px;line-height:1.65;min-width:0}
.z-ghost{align-self:end;margin-left:-28px;margin-bottom:-6px;pointer-events:none;opacity:.6}
.z-dark .z-ghost>canvas{opacity:.8}
.z-ghost>canvas{display:block}
.z-card-host{font-weight:600;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--line);display:inline-block}
.z-card-data dl{margin:0}
.z-kv{display:grid;grid-template-columns:76px 1fr}
.z-kv dt{color:var(--accent)}.z-kv dd{margin:0}
.z-swatch{display:flex;margin-top:16px}.z-swatch i{width:22px;height:12px;display:block}

/* sections */
.z-section{padding:112px 0 0;scroll-margin-top:60px}
.z-label{display:flex;align-items:center;gap:14px;font-family:var(--mono);font-size:13px;color:var(--muted);min-height:20px}
.z-rule{flex:1;height:1px;background:var(--line)}
.z-h2{font-size:56px;font-weight:600;letter-spacing:-.04em;line-height:1.05;margin:20px 0 44px}

/* activity */
.z-big-row{display:grid;grid-template-columns:auto 1fr auto;align-items:end;gap:20px;margin-top:8px}
.z-big{font-size:clamp(96px,13vw,176px);font-weight:700;letter-spacing:-.06em;line-height:.9;color:var(--accent);font-variant-numeric:tabular-nums}
.z-big-cap{font-size:32px;color:var(--muted);line-height:1.1;letter-spacing:-.02em;padding-bottom:6px}
.z-big-btn{padding-bottom:6px}
.z-heat-card{margin-top:44px;border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);padding:24px 28px 20px}
.z-heat{display:flex;gap:4px;overflow-x:auto}
.z-heat-col{display:flex;flex-direction:column;gap:4px;flex:1;min-width:12px}
.z-heat-m{height:22px;font-family:var(--mono);font-size:12px;color:var(--muted);white-space:nowrap;overflow:visible;width:0}
.z-cell{display:block;width:100%;aspect-ratio:1;border-radius:3px;background:var(--cell0)}
.z-cell[data-l="-1"]{background:transparent}
.z-cell[data-l="1"]{background:var(--c1)}.z-cell[data-l="2"]{background:var(--c2)}
.z-cell[data-l="3"]{background:var(--c3)}.z-cell[data-l="4"]{background:var(--accent)}
.z-heat-foot{display:flex;justify-content:space-between;margin-top:14px;font-size:12px;color:var(--muted)}
.z-legend{display:inline-flex;gap:4px;align-items:center}.z-legend .z-cell{width:11px}
.z-stats{display:grid;grid-template-columns:repeat(4,1fr);margin-top:44px;padding-top:20px;border-top:1px solid var(--line)}
.z-stat-k{font-size:12.5px;color:var(--ink)}
.z-stat-v{font-size:36px;font-weight:600;letter-spacing:-.03em;line-height:1.2}
.z-stat-u{font-size:12.5px;font-weight:400;color:var(--muted);letter-spacing:0}

/* repos */
.z-repos{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.z-repo{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);padding:20px 22px;transition:border-color .15s,transform .15s}
.z-repo:hover{border-color:var(--muted);transform:translateY(-2px)}
.z-repo-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.z-repo-name{color:var(--accent);font-weight:600;font-size:14.5px;word-break:break-all}
.z-repo-ico{color:var(--muted);margin-right:10px;font-weight:400}
.z-pill{font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:1px 9px;white-space:nowrap}
.z-repo-d{color:var(--muted);font-size:15px;margin:14px 0 18px;flex:1}
.z-repo-meta{display:flex;gap:20px;font-size:12.5px;color:var(--ink)}
.z-repo-meta i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px;vertical-align:-1px}

/* career */
.z-career-sec{display:grid;grid-template-columns:400px 1fr;column-gap:0}
.z-career-sec>.z-label{grid-column:1/-1}
.z-career-sec>.z-h2{grid-column:1;align-self:start;position:sticky;top:90px}
.z-career{grid-column:2;margin-top:20px}
.z-commit{display:grid;grid-template-columns:230px 1fr;position:relative;padding-bottom:56px}
.z-commit-rail{position:relative;padding-left:40px}
.z-commit-rail::before{content:'';position:absolute;left:8px;top:16px;bottom:-56px;width:1.5px;background:var(--line)}
.z-commit:first-child .z-commit-rail::before{background:linear-gradient(var(--accent),var(--line))}
.z-commit-root .z-commit-rail::before{display:none}
.z-node{position:absolute;left:2px;top:4px;width:14px;height:14px;border-radius:50%;border:2px solid var(--accent);background:var(--bg);z-index:1}
.z-node.head{background:var(--accent);box-shadow:0 0 0 6px rgba(26,127,55,.14)}
.z-node.root{border-style:dashed;border-color:var(--muted)}
.z-hash{font-size:12.5px}
.z-head{display:inline-block;margin-top:6px;background:var(--accent);color:var(--on-accent);font-size:11.5px;font-weight:600;padding:2px 7px;border-radius:3px}
.z-when{font-size:12px;margin-top:6px}
.z-co-row{display:grid;grid-template-columns:44px 1fr;align-items:start}
.z-logo{width:30px;height:30px;border:1px solid var(--line);border-radius:6px;background:var(--surface);display:grid;place-items:center;font-size:12px;color:var(--muted);margin-top:4px}
.z-role{font-size:26px;font-weight:600;letter-spacing:-.025em;line-height:1.25;margin:0}
.z-role .z-muted{font-weight:500}
.z-commit-body .z-body{margin:14px 0 0}
.z-root-t{font-size:19px;font-weight:500}

/* bench */
.z-bench{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.z-bench-col{padding:36px 28px 8px;border-left:1px solid var(--line)}
.z-bench-col:first-child{border-left:0;padding-left:0}
.z-bench-v{font-size:76px;font-weight:600;letter-spacing:-.06em;line-height:1;margin:26px 0 24px}
.z-bench-v.long{font-size:44px;color:var(--accent);letter-spacing:-.035em;line-height:1.05;min-height:76px;display:flex;align-items:center}
.z-bench-t{font-size:18px;font-weight:600;letter-spacing:-.01em;margin-bottom:8px}
.z-bench-col p{margin:0;line-height:1.55}

/* stack */
.z-stack{display:grid;grid-template-columns:repeat(auto-fill,153px);gap:14px}
.z-tile{height:122px;border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);padding:18px;display:flex;flex-direction:column;justify-content:space-between;transition:border-color .15s}
.z-tile:hover{border-color:var(--accent)}
.z-tile-ico{font-size:18px;font-weight:600;color:var(--ink)}

/* quote */
.z-quote{font-size:clamp(44px,6vw,76px);font-weight:500;letter-spacing:-.045em;line-height:1.08;margin:24px 0 28px;max-width:860px}

/* next */
.z-next{display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap;border:1px solid var(--line);border-radius:14px;padding:56px;
  background:radial-gradient(ellipse 45% 90% at 100% 100%,var(--glow),transparent 70%),var(--glass);backdrop-filter:blur(6px)}
.z-branch{display:inline-block;color:var(--accent);border:1px solid var(--line);background:var(--card);border-radius:999px;padding:3px 13px;font-size:13px}
.z-next-t{font-size:56px;font-weight:600;letter-spacing:-.04em;margin:18px 0 6px;line-height:1.1}
.z-next p{margin:0}
.z-next-btns{display:flex;gap:10px;flex-wrap:wrap}

/* footer */
.z-foot{margin-top:160px;border-top:1px solid var(--line);padding:44px 0 40px}
.z-foot-row{display:flex;justify-content:space-between;margin-top:64px}

@media (max-width:1100px){
  .z-hero-grid{grid-template-columns:1fr;gap:48px}
  .z-career-sec{display:block}.z-career-sec>.z-h2{position:static}
  .z-bench{grid-template-columns:repeat(2,1fr)}.z-bench-col:nth-child(3){border-left:0;padding-left:0}
  .z-repos{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:640px){
  .z-beyond-menu{left:auto;right:-60px}
  .z-name{white-space:normal}.z-stack{grid-template-columns:repeat(2,1fr)}
  .z-tabs{display:none}
  .pp{justify-self:stretch}.z-card{width:100%}.z-card-body{grid-template-columns:110px 1fr;gap:14px;padding:14px}.z-photo{width:110px;height:138px}
  .z-kv{grid-template-columns:66px 1fr}.z-card-data{font-size:11.5px}.z-ghost{display:none}
  .z-lede{font-size:28px}.z-h2{font-size:40px}.z-dash{margin:40px 0 48px 4px}
  .z-big-row{grid-template-columns:1fr}.z-big-cap{font-size:24px}
  .z-stats{grid-template-columns:1fr 1fr;row-gap:20px}
  .z-repos,.z-bench{grid-template-columns:1fr}.z-bench-col{border-left:0;padding-left:0}
  .z-commit{grid-template-columns:1fr}.z-commit-body{padding-left:40px;margin-top:10px}
  .z-next{padding:28px}.z-next-t{font-size:36px}
}

/* ── classic sections in the zsh theme ── */
.z-badge{display:inline-flex;align-items:center;gap:8px;margin:28px 0 64px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;font-size:13px;color:var(--muted);background:var(--glass)}
.z-hstats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--line)}
.z-hstat-n{font-size:34px;font-weight:600;letter-spacing:-.03em;line-height:1.1}
.z-hstat-l{font-size:11.5px;color:var(--muted);margin-top:4px;text-transform:lowercase}
.z-statement{font-size:clamp(26px,3.2vw,40px);font-weight:500;letter-spacing:-.025em;line-height:1.25;max-width:980px;margin:0 0 56px}
.z-facts{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.z-fact{padding:24px 24px 4px;border-left:1px solid var(--line)}.z-fact:first-child{border-left:0;padding-left:0}
.z-fact-v{font-size:19px;font-weight:600;letter-spacing:-.01em;margin:10px 0 4px;line-height:1.3}
.z-bul{margin:14px 0 0;padding:0;list-style:none;color:var(--muted);font-size:15px;line-height:1.55}
.z-bul li{position:relative;padding-left:22px;margin-bottom:6px}
.z-bul li::before{content:'›';position:absolute;left:4px;color:var(--accent);font-family:var(--mono)}
.z-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}
.z-chip{font-size:12px;padding:3px 10px;border:1px solid var(--line);border-radius:999px;color:var(--ink);background:var(--glass)}
.z-chip-ghost{border-style:dashed;color:var(--accent);background:transparent}
.z-marquees{display:flex;flex-direction:column;gap:6px;margin:0 0 48px;border-block:1px solid var(--line);padding:14px 0;
  mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.z-marquee{overflow:hidden;white-space:nowrap}
.z-marquee-in{display:inline-block;animation:zm 48s linear infinite;font-size:15px;color:var(--muted)}
.z-marquee-in.rev{animation-direction:reverse}
.z-marquee-in span{margin-right:18px}.z-marquee-in i{font-style:normal;color:var(--accent);margin-left:18px}
@keyframes zm{to{transform:translateX(-50%)}}
.z-skillgrid{display:grid;grid-template-columns:1fr 1fr;gap:36px 56px}
.z-exploring{margin-top:40px}
.z-projs{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media (max-width:1100px){.z-projs{grid-template-columns:1fr 1fr}}
.z-proj{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;background:var(--glass);backdrop-filter:blur(6px);padding:24px 26px}
.z-proj-top{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px}
.z-proj-name{color:var(--accent);word-break:break-all}
.z-proj-t{font-size:26px;font-weight:600;letter-spacing:-.025em;margin:16px 0 10px}
.z-metric{display:flex;align-items:baseline;gap:12px;margin-bottom:12px}
.z-metric-v{font-size:36px;font-weight:700;color:var(--accent);letter-spacing:-.04em;line-height:1}
.z-proj .z-body{margin:0}
.z-proj-links{display:flex;gap:8px;margin-top:auto;padding-top:22px}
.z-awards{margin-top:56px;border-top:1px solid var(--line)}
.z-award{display:grid;grid-template-columns:150px 1fr;gap:24px;padding:22px 0;border-bottom:1px solid var(--line)}
.z-tag{align-self:start;justify-self:start;font-size:12px;color:var(--accent);border:1px solid var(--line);border-radius:4px;padding:2px 8px;background:var(--glass)}
.z-award-t{font-size:20px;font-weight:600;letter-spacing:-.015em;margin:0 0 4px}
.z-award p{margin:0}
.z-contact-h{max-width:900px}
.z-grad{background:linear-gradient(120deg,var(--accent),#2f81f7);-webkit-background-clip:text;background-clip:text;color:transparent}
.z-contact-p{max-width:620px;margin:-16px 0 40px}
.z-contacts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.z-contact{display:grid;grid-template-columns:1fr auto;align-items:end;gap:4px 12px;padding:18px 20px;border:1px solid var(--line);border-radius:10px;background:var(--glass);transition:border-color .15s,transform .15s}
.z-contact:hover{border-color:var(--accent);transform:translateY(-2px)}
.z-contact .z-tiny{grid-column:1/-1}
.z-contact-h2{font-size:15px;word-break:break-all}
.z-bench-v{font-variant-numeric:tabular-nums}
@media (max-width:1100px){.z-facts{grid-template-columns:1fr 1fr}.z-fact:nth-child(3){border-left:0;padding-left:0}.z-contacts{grid-template-columns:1fr 1fr}}
@media (max-width:760px){
  .z-hstats{grid-template-columns:1fr 1fr}.z-skillgrid,.z-projs,.z-contacts{grid-template-columns:1fr}
  .z-facts{grid-template-columns:1fr}.z-fact{border-left:0;padding-left:0}
  .z-award{grid-template-columns:1fr;gap:10px}.z-badge{margin:20px 0 36px}
}

/* ── passport data page ── */
.pp{--ghost:#2f6cc0;position:relative;width:100%;max-width:640px;aspect-ratio:125/88;container-type:inline-size;justify-self:end;
  border-radius:2.2cqw;overflow:hidden;color:#1c2230;font-family:var(--mono);
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='36'%3E%3Cg fill='none' stroke='%237d93c4' stroke-opacity='.16' stroke-width='.6'%3E%3Cpath d='M0 18 Q20 4 40 18 T80 18 T120 18 T160 18'/%3E%3Cpath d='M0 24 Q20 10 40 24 T80 24 T120 24 T160 24'/%3E%3Cpath d='M0 12 Q20 -2 40 12 T80 12 T120 12 T160 12'/%3E%3C/g%3E%3C/svg%3E"),
    repeating-linear-gradient(118deg,rgba(120,140,190,.05) 0 1px,transparent 1px 5px),
    radial-gradient(ellipse 60% 70% at 78% 55%,rgba(170,195,235,.35),transparent 70%),
    linear-gradient(160deg,#f1f3f8 0%,#e6ebf3 55%,#dfe6f0 100%);
  box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 30px 60px -24px rgba(0,0,0,.55),0 8px 20px -10px rgba(0,0,0,.35)}
.pp::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;
  background:radial-gradient(circle at 50% 50%,transparent 60%,rgba(60,80,120,.08));mix-blend-mode:multiply}
.pp-rosette{position:absolute;left:-6cqw;top:-10cqw;width:42cqw;height:42cqw;border-radius:50%;pointer-events:none;
  background:repeating-conic-gradient(from 0deg,rgba(110,130,185,.16) 0deg .6deg,transparent .6deg 3deg),
             repeating-radial-gradient(circle,rgba(110,130,185,.14) 0 .25cqw,transparent .25cqw 1.1cqw);
  mask-image:radial-gradient(circle,#000 30%,transparent 70%)}
.pp-head{position:relative;text-align:center;padding:2.2cqw 0 1.4cqw;margin:0 3cqw;border-bottom:.2cqw solid rgba(90,110,160,.35);
  font-family:'Geist',sans-serif;font-size:2.9cqw;letter-spacing:.06em;color:#6b7fae;font-weight:500}
.pp-head-l{font-family:system-ui,sans-serif;letter-spacing:0}
.pp-top{position:relative;display:grid;grid-template-columns:7cqw 8cqw 1fr auto;gap:3cqw;padding:1.6cqw 4cqw 0 33cqw}
.pp-f{min-width:0}
.pp-k{font-family:'Geist',sans-serif;font-size:1.75cqw;color:#6f82ad;line-height:1.3;white-space:nowrap}
.pp-v{font-size:2.45cqw;font-weight:600;letter-spacing:.08em;line-height:1.25;color:#1c2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pp-top .pp-v{color:#3d4a66;font-weight:500}
.pp-no .pp-v{font-size:3.6cqw;font-weight:700;letter-spacing:.14em;color:#14181f}
.pp-main{position:relative;display:grid;grid-template-columns:30cqw 1fr;gap:3cqw;padding:0 4cqw;margin-top:-3.4cqw;height:41.5cqw}
.pp-left{display:flex;flex-direction:column;gap:1cqw}
.pp-photo{width:30cqw;aspect-ratio:35/45;overflow:hidden;background:#cfd6e2;box-shadow:0 0 0 .15cqw rgba(60,70,100,.15)}
.pp-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block;filter:saturate(.75) contrast(1.02) sepia(.06)}
.pp-fields{position:relative;z-index:1;display:flex;flex-direction:column;justify-content:space-between;padding:4.2cqw 0 1.2cqw}
.pp-row{display:grid;grid-template-columns:1fr 1fr;gap:3cqw}
.pp-photo-ghost{background:transparent;mix-blend-mode:multiply}
.pp-photo-ghost canvas{display:block}
.pp-mrz{position:absolute;left:0;right:0;bottom:0;padding:1.6cqw 3.6cqw 2cqw;background:rgba(255,255,255,.32);
  border-top:.15cqw solid rgba(90,110,160,.18);font-size:2.72cqw;letter-spacing:.135em;line-height:1.5;color:#1c2230;white-space:nowrap;overflow:hidden;font-weight:500}

/* dark security paper */
.z-dark .pp{--ghost:#8dbaff;--ghost-invert:1;color:#e3eaf5;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='36'%3E%3Cg fill='none' stroke='%238fb0ff' stroke-opacity='.10' stroke-width='.6'%3E%3Cpath d='M0 18 Q20 4 40 18 T80 18 T120 18 T160 18'/%3E%3Cpath d='M0 24 Q20 10 40 24 T80 24 T120 24 T160 24'/%3E%3Cpath d='M0 12 Q20 -2 40 12 T80 12 T120 12 T160 12'/%3E%3C/g%3E%3C/svg%3E"),
    repeating-linear-gradient(118deg,rgba(140,170,255,.035) 0 1px,transparent 1px 5px),
    radial-gradient(ellipse 60% 70% at 78% 55%,rgba(60,110,200,.22),transparent 70%),
    linear-gradient(160deg,#1a2740 0%,#141f34 55%,#101a2c 100%);
  box-shadow:0 0 0 1px rgba(140,170,255,.14) inset,0 30px 60px -24px rgba(0,0,0,.8),0 8px 20px -10px rgba(0,0,0,.6)}
.z-dark .pp::after{background:radial-gradient(circle at 50% 50%,transparent 55%,rgba(0,0,0,.28));mix-blend-mode:normal}
.z-dark .pp-rosette{background:repeating-conic-gradient(from 0deg,rgba(140,170,255,.13) 0deg .6deg,transparent .6deg 3deg),
  repeating-radial-gradient(circle,rgba(140,170,255,.11) 0 .25cqw,transparent .25cqw 1.1cqw)}
.z-dark .pp-head{color:#8ea6d8;border-bottom-color:rgba(140,170,255,.25)}
.z-dark .pp-k{color:#7d92bf}
.z-dark .pp-v{color:#e8eef8}
.z-dark .pp-top .pp-v{color:#b9c7e0}
.z-dark .pp-no .pp-v{color:#f3f6fb}
.z-dark .pp-photo{box-shadow:0 0 0 .15cqw rgba(140,170,255,.2)}
.z-dark .pp-photo img{filter:saturate(.7) contrast(1.02) brightness(.92)}
.z-dark .pp-photo-ghost{background:transparent;mix-blend-mode:screen}
.z-dark .pp-mrz{background:rgba(0,0,0,.22);border-top-color:rgba(140,170,255,.14);color:#dce5f3}

/* ── beyond pages ── */
.z-session{text-decoration:none}
.z-sub-hero{padding:96px 0 24px}
.z-sub-grid{display:grid;grid-template-columns:1fr auto;gap:64px;align-items:center;margin-top:20px}
.z-sub-title{font-size:clamp(52px,8vw,104px);font-weight:600;letter-spacing:-.05em;line-height:1;margin:0 0 24px}
.z-sub-title .z-accent{display:block}
.z-sub-tag{max-width:560px}
.z-sub-aside{justify-self:end}
.z-foot-note{margin-bottom:28px;font-size:14px}
.z-frame{position:relative;background:var(--glass);border:1px solid var(--line);border-radius:12px;padding:10px;backdrop-filter:blur(6px)}
.z-frame img{display:block;width:100%;border-radius:6px}
.z-frame-cap{display:flex;justify-content:space-between;gap:12px;font-family:var(--mono);font-size:12px;color:var(--muted);padding:10px 4px 2px}
.z-kicker{font-family:var(--mono);font-size:12px;color:var(--accent);letter-spacing:.04em}
.z-pillrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.z-pill-solid{font-family:var(--mono);font-size:11px;padding:2px 9px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-weight:600}
.z-pill-warn{font-family:var(--mono);font-size:11px;padding:1px 9px;border-radius:999px;border:1.5px dashed #f0883e;color:#f0883e}
@media (max-width:900px){.z-sub-grid{grid-template-columns:1fr;gap:40px}.z-sub-aside{justify-self:start}}
@media (max-width:640px){.z-sub-hero{padding-top:64px}}

/* treks */
.z-hstats-3{grid-template-columns:repeat(3,1fr)}
.z-hstat-n.small{font-size:22px;line-height:1.25}
.z-warn{color:#f0883e}
.z-hero-photo{width:min(320px,80vw);transform:rotate(-1.5deg)}
.z-hero-sq{width:min(300px,80vw)}
.z-diff{display:flex;align-items:center;gap:3px;margin-top:16px}
.z-diff span{width:14px;height:7px;border-radius:2px;background:var(--cell0)}
.z-diff span.on{background:var(--accent)}
.z-diff em{font-style:normal;font-size:12px;color:var(--muted);margin-left:8px}
.z-trek-alt{font-size:13px;color:var(--ink);margin-top:10px}
.z-trek{display:grid;grid-template-columns:1fr 210px;gap:32px;align-items:start}
.z-trek.nophoto{grid-template-columns:1fr}
.z-trek-meta{margin:10px 0 12px}
.z-trek .z-body{margin:0}
.z-trek-photo{transform:rotate(1.2deg)}
.z-trek-log .z-commit{grid-template-columns:220px 1fr}
.z-log-note{margin-top:8px;font-size:14px}
.z-wish-intro{margin:-24px 0 36px;max-width:640px}
.z-wishes{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.z-wish .z-proj-t{font-size:21px;margin:14px 0 8px}
.z-wish.planned{border-color:var(--accent)}
.z-wish-foot{margin-top:auto;padding-top:8px}
.z-pill-live{display:inline-flex;align-items:center;gap:6px;color:var(--accent);border-color:var(--accent)}
.z-pill-live i{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:zp 1.4s infinite}
/* clicking */
.z-gallery{display:flex;flex-wrap:wrap;justify-content:center;gap:20px}
.z-gallery-col{display:flex;flex-direction:column;gap:20px;flex:1 1 320px;max-width:400px}
.z-gallery-item{padding:8px}
/* reading */
.z-now{width:min(320px,86vw);padding:20px}
.z-now-body{display:grid;grid-template-columns:76px 1fr;gap:16px;margin-top:16px}
.z-cover{position:relative;border-radius:3px;overflow:hidden;background:linear-gradient(160deg,var(--accent),#2f81f7);box-shadow:0 6px 16px -6px rgba(0,0,0,.5)}
.z-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.z-cover span{position:absolute;inset:0;display:grid;place-items:center;font-size:30px;color:#fff;font-weight:600}
.z-now-f .z-kicker{margin-top:2px}
.z-now-t{font-size:20px;font-weight:600;letter-spacing:-.02em;line-height:1.25;padding-bottom:6px;margin-bottom:8px;border-bottom:1px solid var(--line)}
.z-hint{margin:0 0 12px}
/* watching */
.z-reels{display:flex;flex-direction:column;gap:48px}
.z-reel-h{font-size:24px;font-weight:600;letter-spacing:-.02em;margin:0 0 14px}
.z-reel-wrap{position:relative}
.z-reel-scroll{overflow-x:auto}
.z-reel{position:relative;display:inline-flex;background:#05090f;padding:18px 20px;border-radius:6px;border:1px solid var(--line)}
.z-reel-holes{height:6px;opacity:.55;background-image:repeating-linear-gradient(to right,var(--muted) 0 7px,transparent 7px 17px)}
.z-reel .z-reel-holes{position:absolute;left:0;right:0}
.z-reel-holes.top{top:6px}.z-reel-holes.bottom{bottom:6px}
.z-reel-row{position:relative;display:flex;gap:12px}
.z-film-frame{flex-shrink:0;width:280px;background:var(--card);border:1px solid var(--line);border-radius:4px;overflow:hidden}
.z-film-img{aspect-ratio:4/3;background:linear-gradient(160deg,var(--accent),#2f81f7) center/cover;display:grid;place-items:center;font-size:34px;color:#fff}
.z-film-body{padding:14px 16px 16px}
.z-film-t{font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.3;margin:10px 0 4px}
.z-film-note{font-size:13px;margin:8px 0 0}
.z-stars{display:inline-flex;gap:2px;margin-top:8px;font-size:12px;color:var(--line)}.z-stars i{font-style:normal}.z-stars i.on{color:var(--accent)}
.z-reel-btn{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:36px;height:36px;border-radius:50%;
  display:grid;place-items:center;background:var(--card);border:1px solid var(--line);color:var(--ink);font-size:20px;line-height:1}
.z-reel-btn:hover{border-color:var(--accent)}
.z-reel-btn.left{left:-18px}.z-reel-btn.right{right:-18px}
.z-reel-fade{position:absolute;top:0;bottom:0;width:32px;pointer-events:none}
.z-reel-fade.left{left:0;background:linear-gradient(to right,var(--bg),transparent)}
.z-reel-fade.right{right:0;background:linear-gradient(to left,var(--bg),transparent)}
.z-nowwatch-list{display:flex;flex-wrap:wrap;gap:20px;justify-content:flex-end}
.z-nowwatch{display:block;width:min(260px,80vw);padding:0;overflow:hidden;background:#05090f}
.z-nowwatch .z-reel-holes{margin:5px 0}
.z-nowwatch-img{position:relative;aspect-ratio:16/10;background:#101a2c center/cover;display:grid;place-items:center}
.z-play{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);color:#fff;font-size:15px;backdrop-filter:blur(4px)}
.z-nowwatch-body{padding:12px 16px 16px;background:var(--card)}
@media (max-width:1100px){.z-wishes{grid-template-columns:1fr 1fr}}
@media (max-width:760px){
  .z-trek{grid-template-columns:1fr}.z-trek-photo{max-width:240px}.z-trek-log .z-commit{grid-template-columns:1fr}
  .z-wishes{grid-template-columns:1fr}.z-hstats-3{grid-template-columns:1fr 1fr 1fr}.z-reel-btn{display:none}
  .z-nowwatch-list{justify-content:flex-start}
}

/* reading: books as files */
.z-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:36px 28px;margin:8px 0 40px}
.z-file{display:flex;flex-direction:column;align-items:center;text-align:center;cursor:default}
.z-file-doc{position:relative;width:118px;aspect-ratio:3/4;background:var(--card);overflow:hidden;
  clip-path:polygon(0 0,calc(100% - 26px) 0,100% 26px,100% 100%,0 100%);
  border-radius:4px;transition:transform .2s;filter:drop-shadow(0 10px 18px rgba(0,0,0,.35))}
.z-file-doc::after{content:'';position:absolute;top:0;right:0;width:26px;height:26px;
  background:linear-gradient(225deg,transparent 50%,#c9d2df 50%,#eef2f7 100%);box-shadow:-2px 2px 4px rgba(0,0,0,.25)}
.z-file-doc img{width:100%;height:100%;object-fit:cover;display:block}
.z-file-doc>span{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;font-weight:600;color:#fff;
  background:linear-gradient(160deg,var(--accent),#2f81f7)}
.z-file-ext{position:absolute;left:0;bottom:10px;padding:2px 7px;font:600 9.5px/1.4 var(--mono);letter-spacing:.08em;font-style:normal;
  background:var(--accent);color:var(--on-accent);border-radius:0 3px 3px 0}
.z-file:hover .z-file-doc{transform:translateY(-4px)}
.z-file-name{margin-top:14px;font-size:13px;color:var(--ink);word-break:break-all;padding:2px 6px;border-radius:4px}
.z-file:hover .z-file-name{background:var(--accent);color:var(--on-accent)}
.z-file-meta{font-size:12.5px;color:var(--muted);margin-top:3px}
.z-file-meta.z-mono{font-size:11.5px}
.z-bench-sub{margin-top:6px}
.z-neural{position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none}

/* keyboard hint */
.z-keys{order:3;margin-left:auto;font-size:11px;color:var(--faint,var(--muted));white-space:nowrap;opacity:.8}
.z-keys kbd{font:inherit;padding:0 5px;border:1px solid var(--line);border-bottom-width:2px;border-radius:4px;margin:0 2px}
.z-bar-in .z-beyond{order:2}
@media (max-width:760px){.z-keys{display:none}}
/* 404 */
.z-nf-err{color:#f85149;margin:18px 0 28px;font-size:15px;word-break:break-all}
.z-nf-list{display:flex;flex-direction:column;gap:6px;margin-top:28px;font-size:15px}
.z-nf-list a{display:flex;gap:10px;align-items:baseline;width:fit-content;padding:4px 10px;margin-left:-10px;border-radius:6px}
.z-nf-list a:hover{background:var(--surface)}
.z-nf-list .z-muted{margin-left:14px;font-size:13px}
.z-nf-title .z-accent{display:inline}
.z-root .z-session{color:var(--on-accent)}
/* expandable project cards */
.z-projs{align-items:start}
.z-proj-d.clamped{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.z-more{all:unset;cursor:pointer;align-self:flex-start;margin-top:10px;font-size:12.5px;color:var(--accent);padding:2px 0}
.z-more:hover{text-decoration:underline}
.z-more:focus-visible{outline:1px solid var(--accent);outline-offset:3px;border-radius:3px}
.z-proj .z-chips{margin-top:14px}
`
