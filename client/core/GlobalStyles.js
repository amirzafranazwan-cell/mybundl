import React from 'react'

// Site-wide MyBundl styles. Colors live in the :root variables below,
// so changing the brand color is a one-line change.
const css = `
:root{
  --ink:#111111;
  --ink-2:#3a3a3a;
  --muted:#77746c;
  --line:#e8e5dd;
  --bg:#f7f6f2;
  --card:#ffffff;
  --tile:#efede7;
  --green:#1f3d2b;
  --green-2:#2f5a40;
  --green-soft:#e3ebe2;
  --cream:#f3efe4;
  --sale:#c8553d;
  --star:#f2a93b;
  --radius:18px;
  --serif:"DM Serif Display", Georgia, serif;
  --sans:"Inter", "Roboto", "Helvetica", Arial, sans-serif;
}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}

.mb-container{max-width:1240px;margin:0 auto;padding:0 24px}
.mb-page{padding:28px 0 64px}
.mb-serif{font-family:var(--serif);font-weight:400;letter-spacing:-.01em}
.mb-muted{color:var(--muted)}

/* ---------- buttons ---------- */
.mb-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 20px;border-radius:999px;border:1px solid var(--ink);background:var(--ink);color:#fff;font:600 14px var(--sans);cursor:pointer;transition:transform .15s ease,background .15s ease,opacity .15s;white-space:nowrap}
.mb-btn:hover{transform:translateY(-1px);background:#2b2b2b}
.mb-btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
.mb-btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.mb-btn.ghost:hover{background:#fff;border-color:var(--ink)}
.mb-btn.green{background:var(--green);border-color:var(--green)}
.mb-btn.green:hover{background:var(--green-2)}
.mb-btn.light{background:var(--cream);color:var(--green);border-color:var(--cream)}
.mb-btn.light:hover{background:#fff}
.mb-btn.sm{height:34px;padding:0 14px;font-size:13px}
.mb-btn.block{width:100%}
.mb-icon-btn{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;position:relative;color:var(--ink)}
.mb-icon-btn:hover{border-color:var(--ink)}
.mb-badge{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--green);color:#fff;font:700 11px/18px var(--sans);text-align:center}

/* ---------- pills / chips ---------- */
.mb-chip{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:#fff;font:500 14px var(--sans);color:var(--ink);cursor:pointer;white-space:nowrap}
.mb-chip:hover{border-color:var(--ink)}
.mb-chip.active{background:var(--ink);border-color:var(--ink);color:#fff}
.mb-chips{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.mb-chips::-webkit-scrollbar{display:none}
.mb-tag{display:inline-block;padding:4px 10px;border-radius:999px;background:#fff;font:600 11px var(--sans);color:var(--ink-2);box-shadow:0 1px 2px rgba(0,0,0,.06)}
.mb-tag.dark{background:var(--ink);color:#fff}
.mb-tag.green{background:var(--green);color:#fff}
.mb-tag.sale{background:var(--sale);color:#fff}

/* ---------- header ---------- */
.mb-topbar{background:var(--green);color:#e9efe6;font:500 12.5px var(--sans)}
.mb-topbar .mb-container{display:flex;justify-content:center;gap:36px;height:36px;align-items:center;flex-wrap:wrap}
.mb-topbar span{display:inline-flex;align-items:center;gap:6px}
.mb-header{background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:50}
.mb-header-main{display:grid;grid-template-columns:auto 1fr auto;gap:28px;align-items:center;height:76px}
.mb-logo{display:flex;align-items:center;gap:10px;color:var(--green)}
.mb-logo-mark{width:38px;height:38px;border-radius:12px;background:var(--green);display:flex;align-items:center;justify-content:center;color:#fff}
.mb-logo-text{font-family:var(--serif);font-size:26px;line-height:1;color:var(--ink)}
.mb-logo-text small{display:block;font:600 9.5px var(--sans);letter-spacing:.18em;color:var(--muted);margin-top:3px;text-transform:uppercase}
.mb-search{display:flex;align-items:center;height:46px;border-radius:999px;background:var(--bg);border:1px solid var(--line);padding:0 6px 0 18px;max-width:560px;width:100%;justify-self:center}
.mb-search input{flex:1;border:0;background:transparent;outline:none;font:14px var(--sans);color:var(--ink);min-width:0}
.mb-search button{height:36px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:#fff;display:flex;align-items:center;gap:6px;cursor:pointer;font:600 13px var(--sans)}
.mb-header-actions{display:flex;align-items:center;gap:10px}
.mb-user-pill{display:flex;align-items:center;gap:8px;height:42px;padding:0 14px 0 4px;border-radius:999px;border:1px solid var(--line);font:600 13px var(--sans)}
.mb-user-pill:hover{border-color:var(--ink)}
.mb-nav{display:flex;align-items:center;gap:6px;height:54px}
.mb-nav a, .mb-nav button{height:36px;padding:0 16px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font:500 14px var(--sans);color:var(--ink-2);border:0;background:transparent;cursor:pointer}
.mb-nav a:hover, .mb-nav button:hover{background:var(--bg);color:var(--ink)}
.mb-nav a.active{background:var(--ink);color:#fff}
.mb-nav .spacer{flex:1}
.mb-nav .sell{background:var(--green-soft);color:var(--green)}

/* ---------- avatar & stars ---------- */
.mb-avatar{border-radius:50%;background:var(--green);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0;text-transform:uppercase}
.mb-stars{display:inline-flex;align-items:center;gap:1px;color:var(--star)}
.mb-stars.input button{background:none;border:0;padding:2px;cursor:pointer;color:inherit;line-height:0}
.mb-stars.input button:hover{transform:scale(1.15)}
.mb-stars .off{color:#d9d5cb}

/* ---------- sections ---------- */
.mb-section{margin-top:48px}
.mb-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:20px}
.mb-section-head h2{font-family:var(--serif);font-weight:400;font-size:34px;margin:0;line-height:1.1}
.mb-section-head p{margin:6px 0 0;color:var(--muted);font-size:14px}
.mb-page-title{font-family:var(--serif);font-weight:400;font-size:clamp(40px,6vw,64px);margin:0;line-height:1}

/* ---------- grids ---------- */
.mb-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
.mb-grid.three{grid-template-columns:repeat(3,minmax(0,1fr))}

/* ---------- product card ---------- */
.mb-card{background:var(--card);border-radius:var(--radius);padding:10px 10px 14px;border:1px solid var(--line);display:flex;flex-direction:column;transition:box-shadow .2s ease,transform .2s ease}
.mb-card:hover{box-shadow:0 14px 30px -18px rgba(0,0,0,.35);transform:translateY(-2px)}
.mb-card-media{position:relative;border-radius:14px;overflow:hidden;background:var(--tile);aspect-ratio:4/5}
.mb-card-media img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
.mb-card:hover .mb-card-media img{transform:scale(1.04)}
.mb-card-media .mb-tag{position:absolute;top:10px;right:10px}
.mb-card-media .mb-tag.left{right:auto;left:10px}
.mb-card-body{padding:12px 4px 0;display:flex;flex-direction:column;gap:6px;flex:1}
.mb-card-title{font:600 15px var(--sans);margin:0;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mb-card-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mb-price{font:700 17px var(--sans);color:var(--ink)}
.mb-seller{display:inline-flex;align-items:center;gap:6px;font:500 12.5px var(--sans);color:var(--muted)}
.mb-seller:hover{color:var(--ink)}
.mb-card-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.mb-soldout .mb-card-media img{filter:grayscale(1);opacity:.6}

/* ---------- hero ---------- */
.mb-hero{display:grid;grid-template-columns:1.1fr 1fr;border-radius:28px;overflow:hidden;background:var(--green);color:var(--cream);min-height:420px}
.mb-hero-copy{padding:56px 52px;display:flex;flex-direction:column;justify-content:center;gap:22px;position:relative}
.mb-hero-copy h1{font-family:var(--serif);font-weight:400;font-size:clamp(40px,5vw,64px);line-height:1.02;margin:0;color:#fff}
.mb-hero-copy h1 em{font-style:italic;color:#cfe0c3}
.mb-hero-copy p{margin:0;max-width:420px;font-size:16px;line-height:1.6;color:#d6dfd2}
.mb-hero-ctas{display:flex;gap:12px;flex-wrap:wrap}
.mb-hero-trust{display:flex;gap:22px;flex-wrap:wrap;font:500 12.5px var(--sans);color:#c5d2c0;margin-top:6px}
.mb-hero-trust span{display:inline-flex;align-items:center;gap:6px}
.mb-hero-art{position:relative;background:linear-gradient(160deg,#2c5039,#1a3324);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:22px}
.mb-hero-art .tile{border-radius:18px;overflow:hidden;background:rgba(255,255,255,.08);position:relative}
.mb-hero-art .tile img{width:100%;height:100%;object-fit:cover}
.mb-hero-art .tile.big{grid-row:span 2}
.mb-hero-art .tile .placeholder{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.35)}
.mb-hero-badge{position:absolute;top:22px;right:22px;background:var(--cream);color:var(--green);border-radius:16px;padding:12px 16px;text-align:center;box-shadow:0 10px 24px -12px rgba(0,0,0,.5)}
.mb-hero-badge b{display:block;font-family:var(--serif);font-size:30px;font-weight:400;line-height:1}
.mb-hero-badge small{font:700 10px var(--sans);letter-spacing:.12em;text-transform:uppercase}

/* ---------- promo trio ---------- */
.mb-promos{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.mb-promo{border-radius:var(--radius);padding:26px;min-height:170px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.mb-promo small{font:600 12px var(--sans);text-transform:uppercase;letter-spacing:.1em;opacity:.75}
.mb-promo h3{font-family:var(--serif);font-weight:400;font-size:28px;margin:8px 0 0;line-height:1.1}
.mb-promo .go{display:inline-flex;align-items:center;gap:6px;font:600 13px var(--sans)}
.mb-promo .art{position:absolute;right:18px;bottom:14px;opacity:.9}
.mb-promo.sell{background:var(--green-soft);color:var(--green)}
.mb-promo.bid{background:#f3e6da;color:#6b3b1f}
.mb-promo.give{background:#e5e9f1;color:#2d3a56}

/* ---------- dark CTA band ---------- */
.mb-band{margin-top:56px;border-radius:24px;background:var(--ink);color:#fff;padding:44px 48px;display:grid;grid-template-columns:1.2fr 1fr;gap:32px;align-items:center}
.mb-band h2{font-family:var(--serif);font-weight:400;font-size:42px;line-height:1.05;margin:0}
.mb-band p{color:#b9b6ae;margin:0 0 18px;line-height:1.6}

/* ---------- shops (sellers) ---------- */
.mb-shop-card{background:#fff;border:1px solid var(--line);border-radius:22px;overflow:hidden;display:flex;flex-direction:column;transition:box-shadow .2s,transform .2s}
.mb-shop-card:hover{box-shadow:0 16px 34px -20px rgba(0,0,0,.4);transform:translateY(-2px)}
.mb-shop-banner{height:110px;background-size:cover;background-position:center}
.mb-shop-info{padding:0 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.mb-shop-info .mb-avatar{margin-top:-34px;border:4px solid #fff}
.mb-shop-name{font:700 18px var(--sans);margin:0}
.mb-shop-meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--muted);align-items:center}
.mb-shop-about{font-size:13.5px;color:var(--ink-2);line-height:1.5;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:40px}
.mb-shop-preview{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mb-shop-preview div{aspect-ratio:1;border-radius:10px;overflow:hidden;background:var(--tile)}
.mb-shop-preview img{width:100%;height:100%;object-fit:cover}

/* banner fallback pattern */
.mb-pattern{background-color:var(--green);background-image:radial-gradient(circle at 20% 30%,rgba(255,255,255,.10) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.08) 0 2px,transparent 3px),linear-gradient(135deg,#1f3d2b 0%,#2f5a40 55%,#47704f 100%);background-size:26px 26px,34px 34px,cover}

/* ---------- auctions ---------- */
.mb-live{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:var(--sale);color:#fff;font:700 11px var(--sans);letter-spacing:.06em}
.mb-live i{width:7px;height:7px;border-radius:50%;background:#fff;animation:mbpulse 1.4s infinite}
.mb-live.soon{background:var(--ink)}
.mb-live.soon i{display:none}
@keyframes mbpulse{0%{opacity:1}50%{opacity:.25}100%{opacity:1}}
.mb-countdown{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:center;gap:6px}
.mb-countdown div{background:rgba(17,17,17,.78);backdrop-filter:blur(4px);color:#fff;border-radius:10px;padding:6px 8px;min-width:46px;text-align:center;font:700 15px var(--sans);line-height:1.1}
.mb-countdown small{display:block;font:500 9.5px var(--sans);opacity:.75;text-transform:uppercase;letter-spacing:.08em}
.mb-bid-box{display:flex;justify-content:space-between;align-items:flex-end;background:var(--bg);border-radius:12px;padding:10px 12px;margin-top:4px}
.mb-bid-box small{display:block;font-size:11.5px;color:var(--muted)}

/* ---------- profile ---------- */
.mb-profile-banner{height:280px;border-radius:26px;background-size:cover;background-position:center;position:relative;overflow:hidden}
.mb-profile-banner .edit{position:absolute;right:16px;bottom:16px}
.mb-profile-head{display:grid;grid-template-columns:auto 1fr auto;gap:24px;align-items:end;padding:0 28px;margin-top:-58px;position:relative}
.mb-profile-head .mb-avatar{border:6px solid var(--bg)}
.mb-profile-name{font-family:var(--serif);font-weight:400;font-size:40px;margin:0;line-height:1.05}
.mb-profile-sub{color:var(--muted);font-size:14px;margin-top:4px;display:flex;gap:14px;flex-wrap:wrap;align-items:center}
.mb-profile-actions{display:flex;gap:10px;flex-wrap:wrap;padding-bottom:6px}
.mb-profile-about{padding:18px 28px 0;max-width:720px;line-height:1.6;color:var(--ink-2);margin:0;white-space:pre-line}
.mb-stats{display:flex;gap:0;margin:24px 28px 0;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.mb-stats > div{flex:1;padding:16px 18px;border-right:1px solid var(--line)}
.mb-stats > div:last-child{border-right:0}
.mb-stats b{display:flex;align-items:center;gap:6px;font:700 22px var(--sans)}
.mb-stats span{font-size:12.5px;color:var(--muted)}
.mb-rate{display:flex;align-items:center;gap:10px;margin:14px 28px 0;padding:12px 16px;background:#fff;border:1px dashed var(--line);border-radius:14px;width:fit-content;font-size:13.5px}
.mb-tabs{display:flex;gap:6px;border-bottom:1px solid var(--line);margin:36px 0 24px;padding:0 4px}
.mb-tabs button{border:0;background:none;padding:14px 16px;font:600 14px var(--sans);color:var(--muted);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;display:inline-flex;gap:8px;align-items:center}
.mb-tabs button.active{color:var(--ink);border-bottom-color:var(--ink)}
.mb-tabs button em{font-style:normal;background:var(--tile);border-radius:999px;padding:1px 8px;font-size:12px}
.mb-ig{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mb-ig a{position:relative;aspect-ratio:1;overflow:hidden;border-radius:12px;background:var(--tile);display:block}
.mb-ig img{width:100%;height:100%;object-fit:cover;transition:transform .35s}
.mb-ig a:hover img{transform:scale(1.05)}
.mb-ig .over{position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(0,0,0,.7));color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:14px;opacity:0;transition:opacity .2s}
.mb-ig a:hover .over{opacity:1}
.mb-ig .over b{font:700 16px var(--sans)}
.mb-ig .over span{font-size:13px;opacity:.9}
.mb-ig .sold{position:absolute;top:10px;left:10px}
.mb-panel{background:#fff;border:1px solid var(--line);border-radius:20px;padding:22px}

/* ---------- empty state ---------- */
.mb-empty{text-align:center;padding:56px 20px;border:1px dashed var(--line);border-radius:22px;background:#fff;color:var(--muted)}
.mb-empty h3{font-family:var(--serif);font-weight:400;font-size:26px;color:var(--ink);margin:12px 0 6px}
.mb-empty p{margin:0 0 18px}

/* ---------- footer ---------- */
.mb-footer{background:var(--green);color:#cfd9cb;margin-top:72px}
.mb-footer-grid{display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:32px;padding:52px 0 36px}
.mb-footer h4{color:#fff;font:600 14px var(--sans);margin:0 0 14px}
.mb-footer a{display:block;font-size:13.5px;margin-bottom:9px;color:#cfd9cb}
.mb-footer a:hover{color:#fff}
.mb-footer .mb-logo-text{color:#fff}
.mb-footer-bottom{border-top:1px solid rgba(255,255,255,.12);padding:18px 0;font-size:12.5px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}

/* ---------- forms ---------- */
.mb-form-card{max-width:620px;margin:0 auto;background:#fff;border:1px solid var(--line);border-radius:24px;padding:32px}
.mb-banner-pick{height:140px;border-radius:16px;background-size:cover;background-position:center;display:flex;align-items:flex-end;justify-content:flex-end;padding:12px;margin-top:8px}

/* =========================================================
   FRONT PAGE (streetwear / minimalist, black & off-white)
   ========================================================= */
.mbx{--x-black:#0d0d0d;--x-off:#ecebe6;--x-tile:#e2e0da;--x-grey:#8a877f;--x-font:"Archivo","Inter",Arial,sans-serif;background:var(--x-off);color:var(--x-black);font-family:var(--x-font)}
.mbx-wrap{max-width:1320px;margin:0 auto;padding:0 32px}
.mbx-label{font:600 11.5px var(--x-font);letter-spacing:.22em;text-transform:uppercase}
.mbx-btn{display:inline-flex;align-items:center;gap:14px;height:46px;padding:0 24px;font:700 12px var(--x-font);letter-spacing:.18em;text-transform:uppercase;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;transition:background .2s,color .2s}
.mbx-btn:hover{background:#fff;color:var(--x-black);border-color:#fff}
.mbx-btn.solid{background:var(--x-black);color:#fff;border-color:var(--x-black)}
.mbx-btn.solid:hover{background:#333;border-color:#333;color:#fff}
.mbx-link{display:inline-flex;align-items:center;gap:8px;font:600 11.5px var(--x-font);letter-spacing:.18em;text-transform:uppercase}
.mbx-link:hover{opacity:.6}

/* hero */
.mbx-hero{position:relative;background:#111;color:#fff;overflow:hidden;min-height:560px}
.mbx-hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 60% 40%,#3a3936 0%,#1a1a19 55%,#0d0d0d 100%)}
.mbx-hero-bg:after{content:"";position:absolute;inset:0;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 1px,transparent 1px 140px)}
.mbx-hero-photo{position:absolute;top:0;bottom:0;left:30%;width:34%;overflow:hidden}
.mbx-hero-photo img{width:100%;height:100%;object-fit:cover;filter:grayscale(.25) contrast(1.05) brightness(.85)}
.mbx-hero-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#141414 0%,transparent 22%,transparent 78%,#141414 100%),linear-gradient(0deg,rgba(0,0,0,.55),transparent 40%)}
.mbx-hero-word{position:absolute;right:28px;top:50%;transform:translateY(-38%);font:900 clamp(64px,11vw,168px)/.85 var(--x-font);letter-spacing:-.04em;color:#efede8;mix-blend-mode:screen;opacity:.92;pointer-events:none;white-space:nowrap}
.mbx-hero-word sup{font-size:.14em;vertical-align:top;margin-left:4px;letter-spacing:0}
.mbx-hero-inner{position:relative;z-index:2;min-height:560px;display:flex;flex-direction:column;justify-content:center;gap:22px;max-width:340px}
.mbx-hero h1{font:800 clamp(38px,4.2vw,56px)/.98 var(--x-font);letter-spacing:-.01em;text-transform:uppercase;margin:0}
.mbx-hero p{margin:0;font:400 14.5px/1.6 var(--x-font);color:#cfcdc7;max-width:250px}
.mbx-hero-meta{position:absolute;right:32px;bottom:30px;z-index:2;text-align:right;font:600 11px/1.8 var(--x-font);letter-spacing:.14em;color:#d8d6d0;display:flex;align-items:flex-end;gap:22px}
.mbx-hero-meta hr{width:70px;border:0;border-top:1px solid #8a877f;margin:0 0 8px}

/* category tiles */
.mbx-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:16px 0}
.mbx-tile{position:relative;aspect-ratio:1.22;overflow:hidden;background:#1a1a19;color:#fff;display:block}
.mbx-tile img{width:100%;height:100%;object-fit:cover;filter:grayscale(.35) brightness(.7);transition:transform .5s,filter .3s}
.mbx-tile:hover img{transform:scale(1.05);filter:grayscale(0) brightness(.8)}
.mbx-tile .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.18)}
.mbx-tile:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.7),transparent 55%)}
.mbx-tile-text{position:absolute;left:14px;bottom:14px;z-index:2}
.mbx-tile-text b{display:block;font:700 15px var(--x-font);letter-spacing:.12em;text-transform:uppercase}
.mbx-tile-text span{font:500 11.5px var(--x-font);display:inline-flex;align-items:center;gap:6px;margin-top:4px;color:#ddd}

/* fresh drops */
.mbx-drops{display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:stretch;background:linear-gradient(90deg,#e9e8e3,#d9d7d1 50%,#e9e8e3);min-height:420px;margin-top:6px}
.mbx-drops-copy{padding:56px 0 56px 32px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.mbx-drops-copy h2{font:800 clamp(40px,4.4vw,58px)/.95 var(--x-font);text-transform:uppercase;margin:0;letter-spacing:-.01em}
.mbx-drops-copy p{margin:0;font:400 14.5px/1.6 var(--x-font);color:#3b3a37;max-width:250px}
.mbx-drops-photo{position:relative;overflow:hidden}
.mbx-drops-photo img{width:100%;height:100%;object-fit:cover;filter:grayscale(.2)}
.mbx-drops-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#e3e2dd 0%,transparent 18%,transparent 82%,#dcdad4 100%)}
.mbx-drops-photo .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#b9b6ae}
.mbx-drops-side{padding:56px 32px 56px 24px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.mbx-drops-side p{margin:0;font:600 13.5px/1.9 var(--x-font);letter-spacing:.2em;text-transform:uppercase}
.mbx-drops-side hr{width:60px;border:0;border-top:2px solid var(--x-black);margin:0}
.mbx-script{font-family:"Mrs Saint Delafield",cursive;font-size:56px;line-height:1;transform:rotate(-8deg);margin-top:10px}

/* trust strip */
.mbx-trust{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding:30px 0;border-bottom:1px solid #d6d4cd}
.mbx-trust div{display:flex;align-items:center;gap:14px}
.mbx-trust b{display:block;font:700 11.5px var(--x-font);letter-spacing:.14em;text-transform:uppercase}
.mbx-trust small{font:400 12px var(--x-font);color:#5b5952}

/* products */
.mbx-head{display:flex;justify-content:space-between;align-items:center;gap:16px;margin:40px 0 18px;flex-wrap:wrap}
.mbx-filters{display:flex;gap:6px;flex-wrap:wrap}
.mbx-filters button{background:none;border:1px solid transparent;padding:7px 12px;font:600 11px var(--x-font);letter-spacing:.14em;text-transform:uppercase;cursor:pointer;color:#5b5952}
.mbx-filters button:hover{color:var(--x-black)}
.mbx-filters button.active{border-color:var(--x-black);color:var(--x-black)}
.mbx-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px 14px}
.mbx-item{display:block}
.mbx-item-media{position:relative;aspect-ratio:1.1;background:var(--x-tile);overflow:hidden}
.mbx-item-media img{width:100%;height:100%;object-fit:cover;transition:transform .45s}
.mbx-item:hover .mbx-item-media img{transform:scale(1.05)}
.mbx-item-media .flag{position:absolute;top:10px;left:10px;background:var(--x-black);color:#fff;font:700 10px var(--x-font);letter-spacing:.14em;padding:5px 8px;text-transform:uppercase}
.mbx-item-media .flag.light{background:#fff;color:var(--x-black)}
.mbx-item-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-top:12px}
.mbx-item-name{font:600 13px/1.35 var(--x-font);margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbx-item-sub{font:500 12px var(--x-font);color:#5b5952;margin-top:3px;display:flex;gap:8px;flex-wrap:wrap}
.mbx-item-sub .price{color:var(--x-black)}
.mbx-item.out .mbx-item-media img{filter:grayscale(1);opacity:.55}
.mbx-empty{border:1px dashed #c9c6be;padding:56px 20px;text-align:center}
.mbx-empty h3{font:800 24px var(--x-font);text-transform:uppercase;margin:12px 0 8px}
.mbx-empty p{margin:0 0 20px;color:#5b5952}

/* closing band */
.mbx-band{background:var(--x-black);color:#fff;margin-top:64px;position:relative;overflow:hidden}
.mbx-band:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 70% 120%,#3a3936,transparent 60%)}
.mbx-band .mbx-wrap{position:relative;display:grid;grid-template-columns:auto 1fr auto;gap:36px;align-items:center;min-height:150px}
.mbx-band-brand{display:flex;align-items:center;gap:22px;font:600 14px var(--x-font);letter-spacing:.32em;text-transform:uppercase}
.mbx-band-brand .mark{font:900 44px var(--x-font);letter-spacing:-.04em;padding-right:22px;border-right:1px solid #555}
.mbx-band p{margin:0;padding-left:36px;border-left:1px solid #444;font:600 12px/1.8 var(--x-font);letter-spacing:.2em;text-transform:uppercase;color:#cfcdc7}

.mbx ~ .mb-footer{margin-top:0;background:#000}

/* dark header on the front page */
.mb-topbar.dark{background:#000;color:#cfcdc7;letter-spacing:.14em;text-transform:uppercase;font-size:10.5px}
.mb-header.dark{background:#111;border-bottom-color:#111;color:#fff}
.mb-header.dark .mb-logo-text,.mb-header.dark .mb-logo{color:#fff}
.mb-header.dark .mb-logo-mark{background:#fff;color:#111}
.mb-header.dark .mb-logo-text small{color:#8a877f}
.mb-header.dark .mb-search{background:#1d1d1c;border-color:#2c2c2a}
.mb-header.dark .mb-search input{color:#fff}
.mb-header.dark .mb-search button{background:#fff;color:#111}
.mb-header.dark .mb-icon-btn,.mb-header.dark .mb-user-pill{background:transparent;border-color:#333;color:#fff}
.mb-header.dark .mb-btn.ghost{color:#fff;border-color:#444}
.mb-header.dark .mb-btn:not(.ghost){background:#fff;color:#111;border-color:#fff}
.mb-header.dark .mb-nav a,.mb-header.dark .mb-nav button{color:#bdbab3;font:600 11.5px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase;border-radius:0}
.mb-header.dark .mb-nav a:hover{background:transparent;color:#fff}
.mb-header.dark .mb-nav a.active{background:transparent;color:#fff;box-shadow:inset 0 -2px 0 #fff}
.mb-header.dark .mb-nav .sell{background:#fff;color:#111}

@media (max-width:1024px){
  .mbx-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .mbx-hero-photo{left:38%;width:62%}
  .mbx-hero-word{font-size:clamp(56px,13vw,120px);top:auto;bottom:70px;transform:none}
  .mbx-drops{grid-template-columns:1fr 1fr}
  .mbx-drops-side{display:none}
  .mbx-trust{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:760px){
  .mbx-wrap{padding:0 16px}
  .mbx-hero,.mbx-hero-inner{min-height:520px}
  .mbx-hero-photo{left:0;width:100%;opacity:.45}
  .mbx-hero-meta{display:none}
  .mbx-tiles{grid-template-columns:repeat(2,1fr);gap:10px}
  .mbx-drops{grid-template-columns:1fr}
  .mbx-drops-copy{padding:40px 16px}
  .mbx-drops-photo{height:320px}
  .mbx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mbx-band .mbx-wrap{grid-template-columns:1fr;padding-top:32px;padding-bottom:32px;gap:20px}
  .mbx-band p{border-left:0;padding-left:0}
}

/* ---------- responsive ---------- */
@media (max-width:1024px){
  .mb-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .mb-hero{grid-template-columns:1fr}
  .mb-hero-art{min-height:300px}
}
@media (max-width:760px){
  .mb-container{padding:0 16px}
  .mb-topbar .mb-container{gap:14px;font-size:11px}
  .mb-topbar span:nth-child(n+2){display:none}
  .mb-header-main{grid-template-columns:auto auto;height:auto;padding:12px 0;gap:12px}
  .mb-search{grid-column:1 / -1;order:3;max-width:none}
  .mb-header-actions{justify-content:flex-end}
  .mb-user-pill .name{display:none}
  .mb-nav{overflow-x:auto}
  .mb-grid,.mb-grid.three{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .mb-promos{grid-template-columns:1fr}
  .mb-band{grid-template-columns:1fr;padding:32px 24px}
  .mb-hero-copy{padding:36px 24px}
  .mb-card-actions{grid-template-columns:1fr}
  .mb-profile-banner{height:180px}
  .mb-profile-head{grid-template-columns:1fr;padding:0 12px;margin-top:-48px}
  .mb-profile-about,.mb-rate{margin-left:12px;margin-right:12px;padding-left:0}
  .mb-stats{margin:20px 12px 0;flex-wrap:wrap}
  .mb-stats > div{flex:1 1 45%}
  .mb-footer-grid{grid-template-columns:1fr 1fr}
}
@media (max-width:480px){
  .mb-grid.three{grid-template-columns:1fr}
}
`

export default function GlobalStyles() {
  return <style dangerouslySetInnerHTML={{__html: css}}/>
}
