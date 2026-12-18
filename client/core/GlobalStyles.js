import React from 'react'

// Site-wide MyBundl styles. Colors live in the :root variables below,
// so changing the brand color is a one-line change.
const css = `
:root{
  /* streetwear / minimalist: black + off-white (same as the front page) */
  --ink:#0d0d0d;
  --ink-2:#3b3a37;
  --muted:#6f6c65;
  --line:#d6d4cd;
  --bg:#ecebe6;
  --card:#f4f3ef;
  --tile:#e2e0da;
  --green:#0d0d0d;      /* accent (was green) */
  --green-2:#333333;
  --green-soft:#e2e0da;
  --cream:#ecebe6;
  --sale:#b23a2a;
  --star:#0d0d0d;
  --radius:0px;
  --serif:"Archivo", "Inter", Arial, sans-serif;
  --sans:"Archivo", "Inter", "Roboto", Arial, sans-serif;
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
/* tags that share one row (free item cards) */
.mb-card-media .mb-card-tags{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;pointer-events:none;z-index:1}
.mb-card-media .mb-card-tags .mb-tag{position:static;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mb-card-media .mb-card-tags .mb-tag.status{flex-shrink:0}
@media (max-width:600px){
  .mb-card-media .mb-card-tags{top:8px;left:8px;right:8px;gap:4px}
  .mb-card-media .mb-card-tags .mb-tag{padding:4px 6px;letter-spacing:.08em;font-size:9.5px}
}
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
/* profile item cards: framed photo, name, short text, price box */
.mb-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px}
.mb-pcard{display:flex;flex-direction:column;background:var(--card);border:1.5px solid var(--ink);padding:10px;color:var(--ink);text-decoration:none;transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s cubic-bezier(.2,.8,.2,1)}
.mb-pcard:hover{transform:translate(-4px,-4px);box-shadow:6px 6px 0 var(--ink)}
.mb-pcard:active{transform:translate(0,0);box-shadow:0 0 0 var(--ink)}
.mb-pcard-media{position:relative;aspect-ratio:4/5;overflow:hidden;background:var(--tile);border:1px solid var(--line)}
.mb-pcard-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s}
.mb-pcard:hover .mb-pcard-media img{transform:scale(1.05)}
.mb-pcard-tags{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;pointer-events:none}
.mb-pcard-tags span{background:var(--ink);color:#fff;font:700 9.5px var(--sans);letter-spacing:.16em;text-transform:uppercase;padding:5px 8px;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mb-pcard-tags span.light{background:rgba(255,255,255,.94);color:var(--ink)}
.mb-pcard-body{display:flex;flex-direction:column;gap:6px;flex:1;padding:14px 4px 4px}
.mb-pcard-body h3{margin:0;font:800 17px var(--sans);letter-spacing:-.01em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mb-pcard-body p{margin:0;font-size:12.5px;line-height:1.45;color:var(--muted);min-height:2.9em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mb-pcard-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:10px;border-top:1px dashed var(--line)}
.mb-pcard-price{border:1.5px solid var(--ink);background:#fff;padding:7px 12px;font:800 13px var(--sans);letter-spacing:.04em}
.mb-pcard-go{width:36px;height:36px;border:1.5px solid var(--ink);display:grid;place-items:center;transition:background .2s,color .2s}
.mb-pcard-go svg{font-size:18px}
.mb-pcard:hover .mb-pcard-go{background:var(--ink);color:#fff}
.mb-pcard.sold .mb-pcard-media img{filter:grayscale(1);opacity:.55}
.mb-pcard.sold .mb-pcard-price{text-decoration:line-through;color:var(--muted);border-color:var(--line);background:transparent}
@media (max-width:600px){
  /* minmax(0,1fr): long item names must not push the second column off screen */
  .mb-pgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .mb-pcard{padding:6px;min-width:0}
  .mb-pcard:hover{transform:none;box-shadow:none}
  .mb-pcard-tags span{max-width:100%;letter-spacing:.1em;padding:4px 6px}
  .mb-pcard-body{padding:10px 2px 2px}
  .mb-pcard-body h3{font-size:14px}
  .mb-pcard-body p{display:none}
  .mb-pcard-price{padding:5px 8px;font-size:12px}
  .mb-pcard-go{width:30px;height:30px}
}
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

/* sign up form */
.mbs{max-width:520px}
.mbs-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
.mbs-field label{font:700 11px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--ink)}
.mbs-field input{height:48px;padding:0 14px;border:1px solid #bdbab3;background:#fff;font:400 15px "Archivo",var(--sans);color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s;width:100%}
.mbs-field input:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(13,13,13,.08)}
.mbs-field.invalid input{border-color:var(--sale)}
.mbs-field small{color:var(--sale);font-size:12.5px}
.mbs-pass{position:relative}
.mbs-pass input{padding-right:48px}
.mbs-pass button{position:absolute;right:4px;top:4px;width:40px;height:40px;border:0;background:none;cursor:pointer;color:var(--muted);display:flex;align-items:center;justify-content:center;transition:color .2s,transform .12s}
.mbs-pass button:hover{color:var(--ink)}
.mbs-pass button:active{transform:scale(.9)}
.mbs-meter{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:-6px 0 6px}
.mbs-meter span{height:4px;background:#dcdad4;transition:background .3s}
.mbs-meter span.on.s1{background:#b23a2a}
.mbs-meter span.on.s2{background:#d18b2c}
.mbs-meter span.on.s3,.mbs-meter span.on.s4{background:#2f7a43}
.mbs-meter-text{font:600 11px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.mbs-rules{list-style:none;margin:0 0 18px;padding:12px 14px;background:var(--tile);display:grid;gap:6px}
.mbs-rules li{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);transition:color .2s}
.mbs-rules li svg{font-size:16px;flex-shrink:0;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.mbs-rules li.ok{color:#2f7a43}
.mbs-rules li.ok svg{transform:scale(1.15)}
.mbs-match{display:flex;align-items:center;gap:6px;margin:-8px 0 8px;font-size:13px;color:var(--sale)}
.mbs-match.ok{color:#2f7a43}
.mbs-match svg{font-size:16px}
.mbs-error{background:#f6e3df;color:var(--sale);padding:10px 14px;margin:8px 0 0;font-size:14px}

/* sell / edit listing form */
.mbf{max-width:760px}
.mbf-h{font:800 15px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase;margin:26px 0 14px;padding-top:18px;border-top:1px solid var(--line)}
.mbf-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.mbs-field select,.mbs-field textarea{width:100%;border:1px solid #bdbab3;background:#fff;font:400 15px "Archivo",var(--sans);color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s}
.mbs-field select{height:48px;padding:0 12px;appearance:auto}
.mbs-field textarea{padding:12px 14px;resize:vertical;min-height:110px;line-height:1.5}
.mbs-field select:focus,.mbs-field textarea:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(13,13,13,.08)}
.mbf-unit{position:relative}
.mbf-unit span{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:13px;pointer-events:none}
.mbf-choice{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mbf-choice button,.mbf-chips button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 14px;border:1px solid #bdbab3;background:#fff;color:var(--ink);font:600 13px "Archivo",var(--sans);cursor:pointer;transition:background .2s,color .2s,border-color .2s,transform .12s}
.mbf-choice button svg{font-size:18px}
.mbf-choice button:hover,.mbf-chips button:hover{border-color:var(--ink)}
.mbf-choice button.on,.mbf-chips button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.mbf-choice button:active,.mbf-chips button:active{transform:scale(.97)}
.mbf-chips{display:flex;flex-wrap:wrap;gap:8px}
.mbf-chips button{min-height:40px}
.mbf-photos{border:1px solid var(--line);background:#fff;padding:14px;margin-bottom:12px}
.mbf-photos.needs{border-style:dashed;border-color:#a8a59e}
.mbf-photos-head{display:flex;flex-direction:column;gap:4px;margin-bottom:12px}
.mbf-photos-head b{font:700 14px "Archivo",var(--sans);display:flex;align-items:center;gap:8px}
.mbf-photos-head small{color:var(--muted);font-size:12.5px;line-height:1.5}
.mbf-photos-head .req{font:700 9.5px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;background:var(--ink);color:#fff;padding:3px 6px}
.mbf-photos-head .opt{font:700 9.5px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;border:1px solid #bdbab3;color:var(--muted);padding:2px 6px}
.mbf-thumbs{display:flex;flex-wrap:wrap;gap:10px}
.mbf-thumb{position:relative;width:118px;height:148px;background:var(--tile);overflow:hidden;cursor:grab}
.mbf-thumb img{width:100%;height:100%;object-fit:contain;background:#efeee9}
.mbf-thumb .tag{position:absolute;left:6px;top:6px;background:rgba(13,13,13,.82);color:#fff;font:700 9.5px "Archivo",var(--sans);letter-spacing:.1em;text-transform:uppercase;padding:3px 6px}
.mbf-thumb .tools{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:2px;padding:4px;background:linear-gradient(0deg,rgba(0,0,0,.6),transparent)}
.mbf-thumb .tools button{width:26px;height:26px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#111;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .12s,background .2s}
.mbf-thumb .tools button svg{font-size:16px}
.mbf-thumb .tools button:hover{background:#fff;transform:scale(1.08)}
.mbf-thumb .tools button:disabled{opacity:.35;cursor:default;transform:none}
.mbf-thumb .tools button.del:hover{background:#b23a2a;color:#fff}
.mbf-add{width:118px;height:148px;border:1.5px dashed #a8a59e;background:#faf9f6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:var(--ink);font:600 12px "Archivo",var(--sans);transition:border-color .2s,background .2s,transform .12s}
.mbf-add:hover{border-color:var(--ink);background:#fff}
.mbf-add:active{transform:scale(.97)}
.mbf-add svg{font-size:26px}
.mbf-add small{color:var(--muted);font-weight:500}
.mbf-check{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--line);background:#fff;margin-bottom:12px;cursor:pointer;font:600 14px "Archivo",var(--sans)}
.mbf-check input{width:18px;height:18px;accent-color:#0d0d0d}
.mbf-locked{margin:0 0 14px;padding:10px 14px;border-left:3px solid #0d0d0d;background:#f4f3f0;font-size:13px;line-height:1.5}
.mbf input:disabled{opacity:.55;cursor:not-allowed}
.mbf-review-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-bottom:22px}
.mbf-review-photos figure{margin:0;background:var(--tile)}
.mbf-review-photos img{width:100%;aspect-ratio:4/5;object-fit:contain;background:#efeee9;display:block}
.mbf-review-photos figcaption{font:700 10px "Archivo",var(--sans);letter-spacing:.1em;text-transform:uppercase;padding:6px 8px}
.mbf-review{display:grid;grid-template-columns:140px 1fr;gap:10px 16px;margin:0;padding:16px;background:#fff;border:1px solid var(--line)}
.mbf-review dt{font:700 11px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding-top:2px}
.mbf-review dd{margin:0;font-size:14.5px}
.mbf-progress{position:relative;height:30px;background:var(--tile);margin-top:18px;overflow:hidden}
.mbf-progress span{position:absolute;left:0;top:0;bottom:0;background:var(--ink);transition:width .25s}
.mbf-progress small{position:relative;z-index:1;display:block;text-align:center;line-height:30px;font:700 11px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;color:#fff;mix-blend-mode:difference}
@media (max-width:600px){
  .mbf-2,.mbf-choice{grid-template-columns:1fr}
  .mbf-thumb,.mbf-add{width:calc(50% - 5px);height:180px}
  .mbf-review{grid-template-columns:1fr}
}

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

/* model photo (cut-out PNG) in the hero and in Fresh drops */
.mbx-hero-spot{position:absolute;left:24%;top:-10%;width:46%;height:130%;background:radial-gradient(ellipse at 50% 35%,rgba(255,255,255,.16),rgba(255,255,255,0) 62%);pointer-events:none}
.mbx-hero-model{position:absolute;top:34px;left:31%;height:172%;width:auto;max-width:none;filter:drop-shadow(0 30px 40px rgba(0,0,0,.55)) contrast(1.04);animation:mbmodel .9s cubic-bezier(.2,.8,.2,1) both;pointer-events:none}
@keyframes mbmodel{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.mbx-drops-photo.model{display:block}
.mbx-drops-photo.model:after{display:none}
.mbx-drops-photo.model img{position:absolute;left:0;right:0;bottom:4%;margin:0 auto;width:auto;height:92%;object-fit:contain;filter:none;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.mbx-drops-photo.model:hover img{transform:translateX(10px) scale(1.02)}
.mbx-drops-photo.model .floor{position:absolute;left:50%;bottom:3%;width:62%;height:26px;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(0,0,0,.22),rgba(0,0,0,0) 70%)}
@media (max-width:1024px){.mbx-hero-model{left:42%;height:150%}}
@media (max-width:760px){.mbx-hero-model{left:auto;right:-18%;height:125%;opacity:.55}.mbx-hero-spot{display:none}}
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

.mbx ~ .mb-footer{margin-top:0}

/* =========================================================
   SITE-WIDE STREETWEAR THEME (applies the front page look
   to every other page)
   ========================================================= */
body{background:var(--bg)}
/* headings: heavy uppercase grotesk instead of serif */
.mb-serif,.mb-page-title,.mb-section-head h2,.mb-profile-name,.mb-empty h3,.mb-band h2,.mb-promo h3{font-family:"Archivo",var(--sans);font-weight:800;text-transform:uppercase;letter-spacing:-.01em}
.mb-page-title{font-size:clamp(44px,6vw,76px);line-height:.92}
.mb-section-head h2{font-size:30px}
.mb-section-head p,.mb-muted{color:var(--muted)}
.mb-profile-name{font-size:42px;line-height:.95}
/* buttons: square, uppercase, letter-spaced */
.mb-btn{border-radius:0;height:44px;padding:0 22px;font:700 11.5px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase}
.mb-btn.sm{height:36px;padding:0 14px;font-size:10.5px}
.mb-btn:hover{transform:none;background:#333}
.mb-btn.ghost{border-color:var(--ink);color:var(--ink)}
.mb-btn.ghost:hover{background:var(--ink);color:#fff}
.mb-btn.light{background:#fff;color:var(--ink);border-color:#fff}
.mb-btn.light:hover{background:transparent;color:#fff}
.mb-icon-btn{border-radius:0}
.mb-badge{border-radius:0;background:#fff;color:#0d0d0d}
/* chips become thin outlined filters */
.mb-chip{border-radius:0;background:transparent;border-color:transparent;height:34px;padding:0 12px;font:600 11px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.mb-chip:hover{color:var(--ink);border-color:transparent}
.mb-chip.active{background:transparent;color:var(--ink);border-color:var(--ink)}
.mb-tag{border-radius:0;box-shadow:none;font:700 10px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase;padding:5px 8px}
.mb-tag.green,.mb-tag.dark{background:var(--ink);color:#fff}
/* inputs */
.mb-search{border-radius:0;background:#fff}
.mb-search button{border-radius:0;font:700 10.5px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase}
/* cards: flat, image on a grey tile, no rounded corners */
.mb-card{background:transparent;border:0;padding:0;border-radius:0}
.mb-card:hover{box-shadow:none;transform:none}
.mb-card-media{border-radius:0;background:var(--tile)}
.mb-card-body{padding:12px 0 0}
.mb-card-title{font:600 13.5px "Archivo",var(--sans)}
.mb-price{font:700 14px "Archivo",var(--sans)}
.mb-bid-box{border-radius:0;background:var(--tile)}
.mb-countdown div{border-radius:0;background:rgba(13,13,13,.85)}
.mb-live{border-radius:0}
.mb-live.soon{background:#fff;color:var(--ink)}
/* shops */
.mb-shop-card{border-radius:0;background:var(--card);border-color:var(--line)}
.mb-shop-card:hover{box-shadow:none;transform:none;border-color:var(--ink)}
.mb-shop-preview div{border-radius:0}
.mb-shop-name{font:800 17px "Archivo",var(--sans);text-transform:uppercase;letter-spacing:.02em}
/* banners & patterns: dark concrete instead of green */
.mb-pattern{background-color:#141414;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 120px),radial-gradient(ellipse at 65% 35%,#3a3936 0%,#1a1a19 55%,#0d0d0d 100%);background-size:auto,cover}
.mb-profile-banner,.mb-banner-pick{border-radius:0}
.mb-profile-head .mb-avatar{border-color:var(--bg)}
.mb-avatar{background:var(--ink)}
/* profile parts */
.mb-stats{border-radius:0;background:var(--card)}
.mb-stats b{font-family:"Archivo",var(--sans);font-weight:800}
.mb-stats span{text-transform:uppercase;letter-spacing:.12em;font-size:10.5px;font-weight:600}
.mb-rate{border-radius:0;background:var(--card)}
.mb-tabs button{font:700 11.5px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase}
.mb-tabs button em{border-radius:0;background:var(--ink);color:#fff}
.mb-panel{border-radius:0;background:var(--card)}
.mb-empty{border-radius:0;background:transparent;border-color:#c9c6be}
.mb-form-card{border-radius:0;background:var(--card)}
.mb-band{border-radius:0;background:var(--ink)}
.mb-promo{border-radius:0}
/* header & footer always dark, like the front page */
.mb-footer{background:#000;color:#bdbab3}
.mb-footer a{color:#bdbab3}
.mb-footer h4{font:700 11px "Archivo",var(--sans);letter-spacing:.2em;text-transform:uppercase}
.mb-footer .mb-logo-mark{background:#fff!important;color:#000!important;border-radius:0}
.mb-logo-mark{border-radius:0}
.mb-logo-text{font-family:"Archivo",var(--sans);font-weight:800;letter-spacing:.2em;text-transform:uppercase;font-size:18px}
.mb-user-pill{border-radius:0}

/* ---------- older Material-UI pages (product, cart, sign in, seller) ---------- */
.MuiPaper-root{background:var(--card);box-shadow:none!important;border:1px solid var(--line);border-radius:0}
.MuiCardMedia-root{background-color:var(--tile)}
.MuiTypography-h5,.MuiTypography-h6,.MuiCardHeader-title{font-family:"Archivo",var(--sans);font-weight:800;text-transform:uppercase;letter-spacing:.02em;color:var(--ink)}
.MuiButton-root{border-radius:0;letter-spacing:.14em;text-transform:uppercase;font-size:11.5px;box-shadow:none}
.MuiButton-containedPrimary{background:var(--ink);color:#fff}
.MuiOutlinedInput-root,.MuiInputBase-root{border-radius:0}
.MuiGridListTile-tile,.MuiAvatar-root.MuiAvatar-square{border-radius:0}
.MuiDivider-root{background-color:var(--line)}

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

/* =========================================================
   INTERACTIONS: hover + click animations
   ========================================================= */
@keyframes mbpop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.25);opacity:1}100%{transform:scale(1)}}
@keyframes mbfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes mbnudge{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
.mb-pop{animation:mbpop .38s cubic-bezier(.2,.8,.2,1)}
.mb-page,.mbx{animation:mbfade .45s ease both}

/* buttons: colour sweeps in from the left, icon slides, button presses down on click */
.mb-btn,.mbx-btn{--bg-c:var(--ink);--sweep:#fff;--sweep-text:var(--ink);position:relative;background:var(--bg-c);box-shadow:inset 0 0 0 0 var(--sweep);transition:box-shadow .45s cubic-bezier(.2,.8,.2,1),color .3s ease,border-color .3s ease,transform .12s ease,opacity .2s}
.mb-btn:hover:not(:disabled),.mbx-btn:hover{background:var(--bg-c);box-shadow:inset 1200px 0 0 0 var(--sweep);color:var(--sweep-text);border-color:var(--ink);transform:none}
.mb-btn:active:not(:disabled),.mbx-btn:active{transform:scale(.95)}
.mb-btn svg,.mbx-btn svg,.mbx-link svg{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mb-btn:hover:not(:disabled) svg,.mbx-btn:hover svg,.mbx-link:hover svg{transform:translateX(4px)}
.mb-btn.ghost{--bg-c:transparent;--sweep:var(--ink);--sweep-text:#fff}
.mb-btn.light{--bg-c:#fff;--sweep:var(--ink);--sweep-text:#fff;border-color:#fff}
.mb-btn.light:hover{border-color:#fff}
.mbx-btn{--bg-c:transparent;--sweep:#fff;--sweep-text:#0d0d0d}
.mbx-btn:hover{border-color:#fff}
.mbx-btn.solid{--bg-c:#0d0d0d;--sweep:#fff;--sweep-text:#0d0d0d}
.mbx-btn.solid:hover{border-color:#0d0d0d}
.mb-header.dark .mb-btn:not(.ghost){--bg-c:#fff;--sweep:#2c2c2a;--sweep-text:#fff;background:var(--bg-c)}
.mb-header.dark .mb-btn:not(.ghost):hover{border-color:#fff}
.mb-header.dark .mb-btn.ghost{--bg-c:transparent;--sweep:#fff;--sweep-text:#111}
.mb-header.dark .mb-btn.ghost:hover{border-color:#fff}
.mb-header.dark .mb-search button{transition:background .25s,color .25s,transform .12s}
.mb-header.dark .mb-search button:hover{background:#cfcdc7}
.mb-search button:active{transform:scale(.94)}
.mb-search{transition:border-color .25s,box-shadow .25s}
.mb-search:focus-within{border-color:#8a877f;box-shadow:0 0 0 3px rgba(138,135,127,.25)}

/* text links with arrows */
.mbx-link{transition:opacity .2s,letter-spacing .3s}
.mbx-link:hover{opacity:1;letter-spacing:.22em}

/* header: nav underline grows from the centre */
.mb-header.dark .mb-nav a{position:relative;transition:color .25s}
.mb-header.dark .mb-nav a:not(.sell):after{content:"";position:absolute;left:16px;right:16px;bottom:4px;height:2px;background:#fff;transform:scaleX(0);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.mb-header.dark .mb-nav a:not(.sell):hover:after,.mb-header.dark .mb-nav a.active:after{transform:scaleX(1)}
.mb-header.dark .mb-nav a.active{box-shadow:none}
.mb-header.dark .mb-nav .sell{transition:background .25s,transform .12s}
.mb-header.dark .mb-nav .sell:hover{background:#cfcdc7;color:#111}
.mb-nav a:active{transform:scale(.95)}
.mb-icon-btn{transition:transform .2s cubic-bezier(.2,.8,.2,1),border-color .25s,background .25s}
.mb-icon-btn:hover{transform:translateY(-2px);border-color:#fff}
.mb-icon-btn:active{transform:scale(.9)}
.mb-icon-btn:hover .mb-badge{animation:mbpop .4s}
.mb-user-pill{transition:border-color .25s}
.mb-user-pill:hover{border-color:#fff!important}
.mb-user-pill .mb-avatar,.mb-logo-mark{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mb-user-pill:hover .mb-avatar{transform:scale(1.08)}
.mb-logo:hover .mb-logo-mark{transform:rotate(-10deg) scale(1.05)}

/* filters / chips / tabs: underline slides in */
.mb-chip,.mbx-filters button{background-image:linear-gradient(currentColor,currentColor);background-repeat:no-repeat;background-position:50% calc(100% - 6px);background-size:0 1px;transition:background-size .3s cubic-bezier(.2,.8,.2,1),color .2s,border-color .2s,transform .12s}
.mb-chip:hover,.mbx-filters button:hover{background-size:calc(100% - 24px) 1px}
.mb-chip.active,.mbx-filters button.active{background-size:0 1px}
.mb-chip:active,.mbx-filters button:active{transform:scale(.94)}
.mb-tabs button{transition:color .2s,border-color .3s}
.mb-tabs button:hover{color:var(--ink);border-bottom-color:#bdbab3}
.mb-tabs button.active:hover{border-bottom-color:var(--ink)}
.mb-tabs button:active{transform:translateY(1px)}

/* product cards & tiles */
.mb-card-media:after,.mbx-item-media:after{content:"";position:absolute;inset:0;background:rgba(13,13,13,0);transition:background .3s;pointer-events:none}
.mb-card:hover .mb-card-media:after,.mbx-item:hover .mbx-item-media:after{background:rgba(13,13,13,.06)}
.mbx-item-row svg{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mbx-item:hover .mbx-item-row svg{transform:translateX(5px)}
.mbx-item:active .mbx-item-media img,.mb-card-media:active img{transform:scale(.98)}
.mbx-tile-text b{transition:letter-spacing .35s cubic-bezier(.2,.8,.2,1)}
.mbx-tile:hover .mbx-tile-text b{letter-spacing:.2em}
.mbx-tile-text span svg{transition:transform .35s}
.mbx-tile:hover .mbx-tile-text span svg{animation:mbnudge .8s ease infinite}
.mbx-tile:active{transform:scale(.985)}
.mbx-tile{transition:transform .12s}
.mb-shop-card .mb-avatar{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.mb-shop-card:hover .mb-avatar{transform:scale(1.06) rotate(-4deg)}
.mb-shop-card:hover .mb-btn{box-shadow:inset 1200px 0 0 0 var(--sweep);color:var(--sweep-text)}
.mb-shop-card:active{transform:scale(.99)}
.mb-shop-preview img{transition:transform .4s}
.mb-shop-card:hover .mb-shop-preview img{transform:scale(1.08)}
.mb-stars.input button{transition:transform .15s cubic-bezier(.2,.8,.2,1)}
.mb-stars.input button:active{transform:scale(.8)}
.mb-hero-trust span,.mbx-trust div svg{transition:transform .3s}
.mbx-trust div:hover svg{transform:translateY(-3px) rotate(-6deg)}

/* footer links slide right */
.mb-footer a{transition:color .2s,transform .25s}
.mb-footer a:hover{transform:translateX(4px)}

/* older Material-UI buttons */
.MuiButton-root,.MuiIconButton-root{transition:background-color .25s,color .25s,transform .12s!important}
.MuiButton-root:active,.MuiIconButton-root:active{transform:scale(.94)}
.MuiButton-containedPrimary:hover{background:#333}
.MuiIconButton-root:hover{transform:translateY(-1px)}

/* keyboard focus stays visible */
.mb-btn:focus-visible,.mbx-btn:focus-visible,.mb-chip:focus-visible,.mbx-filters button:focus-visible,.mb-icon-btn:focus-visible,.mb-nav a:focus-visible,.mb-tabs button:focus-visible{outline:2px solid #8a877f;outline-offset:3px}

/* people who turn off animations in their system settings get none */
@media (prefers-reduced-motion:reduce){
  *,*:before,*:after{animation:none!important;transition:none!important}
}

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

/* =========================================================
   HEADER v2: black strip + light bar, logo in the middle
   ========================================================= */
.mbh-strip{background:#0d0d0d;color:#d9d7d1;font:600 10px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase}
.mbh-strip .mbx-wrap{display:flex;justify-content:space-between;align-items:center;height:32px;gap:16px}
.mbh-strip a{color:#d9d7d1;transition:color .2s}
.mbh-strip a:hover{color:#fff}
.mbh-strip i{font-style:normal;margin:0 12px;color:#555}
.mbh{background:#e9e8e5;position:sticky;top:0;z-index:50;border-bottom:1px solid #d6d4cd}
.mbh-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:74px;gap:20px}
.mbh-nav{display:flex;gap:28px}
.mbh-nav a{position:relative;padding:6px 0;font:600 11px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase;color:#0d0d0d}
.mbh-nav a:after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:#0d0d0d;transform:scaleX(0);transform-origin:left;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.mbh-nav a:hover:after,.mbh-nav a.active:after{transform:scaleX(1)}
.mbh-nav a:active{transform:translateY(1px)}
.mbh-logo{font:500 32px/1 "Jost","Archivo",sans-serif;letter-spacing:.06em;color:#0d0d0d;transition:letter-spacing .4s cubic-bezier(.2,.8,.2,1)}
.mbh-logo:hover{letter-spacing:.14em}
.mbh-actions{display:flex;justify-content:flex-end;align-items:center;gap:24px}
.mbh-act{display:inline-flex;align-items:center;gap:8px;padding:6px 0;background:none;border:0;cursor:pointer;color:#0d0d0d;font:600 10.5px "Archivo",var(--sans);letter-spacing:.14em;text-transform:uppercase;transition:opacity .2s,transform .12s}
.mbh-act svg{font-size:20px;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.mbh-act:hover svg{transform:translateY(-2px) scale(1.08)}
.mbh-act:active{transform:scale(.92)}
.mbh-search{max-height:0;overflow:hidden;border-top:1px solid transparent;transition:max-height .35s cubic-bezier(.2,.8,.2,1),border-color .35s}
.mbh-search.open{max-height:90px;border-top-color:#d6d4cd}
.mbh-search form{display:flex;align-items:center;gap:14px;height:70px}
.mbh-search input{flex:1;min-width:0;border:0;border-bottom:1px solid #0d0d0d;background:transparent;font:400 17px "Jost",var(--sans);padding:8px 0;outline:none;color:#0d0d0d}
.mbh-search .mbx-btn{height:40px}

/* =========================================================
   FRONT PAGE v2: giant word with the model walking in front
   ========================================================= */
@keyframes mbletter{from{opacity:0;transform:translateY(35%)}to{opacity:1;transform:none}}
.mbz-hero{background:linear-gradient(180deg,#e9e8e5 0%,#e2e1dd 100%);overflow:hidden}
.mbz-hero-inner{position:relative;height:clamp(600px,82vh,760px)}
.mbz-tagline{position:absolute;top:52px;left:32px;margin:0;font:500 12px/2.1 "Jost",var(--sans);letter-spacing:.34em;text-transform:uppercase;color:#0d0d0d;z-index:3}
.mbz-tagline:after,.mbz-stamp:after{content:"";display:block;width:42px;height:1px;background:#0d0d0d;margin-top:8px}
.mbz-word{position:absolute;left:0;right:0;top:47%;transform:translateY(-50%);margin:0;text-align:center;white-space:nowrap;font:500 clamp(90px,20.5vw,300px)/.8 "Jost","Archivo",sans-serif;letter-spacing:-.005em;color:#0d0d0d;z-index:1;pointer-events:none}
.mbz-word span{display:inline-block;animation:mbletter .9s cubic-bezier(.2,.8,.2,1) both}
.mbz-model{position:absolute;left:50%;bottom:30px;height:90%;transform:translateX(-44%);z-index:2}
.mbz-model img{display:block;height:100%;width:auto;max-width:none;filter:drop-shadow(0 18px 24px rgba(0,0,0,.18));animation:mbmodel 1s .25s cubic-bezier(.2,.8,.2,1) both}
.mbz-floor{position:absolute;left:50%;bottom:-6px;width:85%;height:30px;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(0,0,0,.28),rgba(0,0,0,0) 68%)}
.mbz-ctas{position:absolute;left:32px;bottom:70px;display:flex;align-items:center;gap:30px;z-index:3}
.mbz-ctas .mbx-btn{min-width:150px;justify-content:center}
.mbz-under{display:inline-flex;align-items:center;gap:6px;padding-bottom:5px;border-bottom:1px solid currentColor;font:600 11px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase;color:inherit;transition:gap .3s,opacity .2s}
.mbz-under:hover{gap:12px}
.mbz-stamp{position:absolute;right:32px;bottom:70px;margin:0;font:500 12px/2.1 "Jost",var(--sans);letter-spacing:.34em;text-transform:uppercase;z-index:3}

/* street banner: second model, full-bleed photo (1493x640) with copy over the dark left side */
.mbz-street{position:relative;overflow:hidden;background:#0d0d0d;color:#fff;aspect-ratio:1493/640;min-height:480px;max-height:760px}
.mbz-street-media{position:absolute;inset:0;opacity:0;transform:scale(1.14);transition:opacity 1s ease,transform 1.8s cubic-bezier(.2,.8,.2,1)}
.mbz-street-img{display:block;width:100%;height:100%;object-fit:cover;object-position:58% 0;transform-origin:52% 25%}
/* dark fade on the left only, where the text sits */
.mbz-street-media:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(13,13,13,.88) 0%,rgba(13,13,13,.55) 22%,rgba(13,13,13,0) 38%),linear-gradient(0deg,rgba(13,13,13,.35) 0%,rgba(13,13,13,0) 30%);pointer-events:none}
/* one-off light sweep across the photo */
.mbz-street-media:after{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:22%;z-index:1;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.16),rgba(255,255,255,0));transform:translateX(-150%) skewX(-18deg);pointer-events:none}
.mbz-street-copy{position:absolute;z-index:2;top:0;bottom:0;left:0;width:min(42%,560px);padding-left:clamp(24px,4vw,64px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:18px}
.mbz-street-copy h2{margin:0;font:500 clamp(34px,4vw,68px)/.98 "Jost","Archivo",sans-serif;letter-spacing:-.01em;text-transform:uppercase}
.mbz-street-copy p{margin:0;max-width:340px;font-size:15px;line-height:1.6;color:rgba(255,255,255,.8)}
.mbz-street-ctas{display:flex;align-items:center;gap:30px;flex-wrap:wrap;margin-top:8px}
.mbz-street-ctas .mbx-btn{min-width:150px;justify-content:center;color:#fff}
/* text starts hidden: headline lines slide up from a mask, the rest rises and fades in */
.mbz-line{display:block;overflow:hidden;padding-bottom:.06em}
.mbz-line > span{display:block;transform:translateY(105%);transition:transform 1s cubic-bezier(.2,.8,.2,1)}
.mbz-rise{opacity:0;transform:translateY(24px);transition:opacity .8s ease,transform .9s cubic-bezier(.2,.8,.2,1)}
.mbz-street .mbx-label:after{content:"";display:block;width:0;height:1px;margin-top:10px;background:#fff;transition:width .8s .7s cubic-bezier(.2,.8,.2,1)}
/* shown state, added when the section scrolls into view */
.mbz-street[data-rv-in] .mbz-street-media{opacity:1;transform:none}
.mbz-street[data-rv-in] .mbz-street-img{animation:mbdrift 18s 1.8s ease-in-out infinite alternate}
.mbz-street[data-rv-in] .mbz-street-media:after{animation:mbsweep 1.6s 1.1s cubic-bezier(.4,0,.2,1) both}
.mbz-street[data-rv-in] .mbz-line > span{transform:none}
.mbz-street[data-rv-in] .mbz-rise{opacity:1;transform:none}
.mbz-street[data-rv-in] .mbx-label:after{width:42px}
/* street "Shop now": white fill sweeps in from the left, text turns black so it stays readable */
.mbz-street-ctas .mbx-btn:hover,.mbz-street-ctas .mbx-btn:focus-visible{color:#0d0d0d;border-color:#fff;box-shadow:inset 1200px 0 0 0 #fff,0 10px 30px rgba(255,255,255,.18)}
@keyframes mbdrift{from{transform:scale(1)}to{transform:scale(1.05)}}
@keyframes mbsweep{from{transform:translateX(-150%) skewX(-18deg)}to{transform:translateX(560%) skewX(-18deg)}}

/* ---------- crew photo (1344x756) with quote over the road on the left ---------- */
.mbz-crew{position:relative;overflow:hidden;background:#0d0d0d;color:#fff;aspect-ratio:1344/756;min-height:460px;max-height:820px}
.mbz-crew-media{position:absolute;inset:0;opacity:0;transform:scale(1.12) translateX(2%);transition:opacity 1s ease,transform 2s cubic-bezier(.2,.8,.2,1)}
.mbz-crew-img{display:block;width:100%;height:100%;object-fit:cover;object-position:70% 0;transform-origin:60% 30%}
.mbz-crew-media:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(13,13,13,.85) 0%,rgba(13,13,13,.55) 20%,rgba(13,13,13,0) 34%);pointer-events:none}
.mbz-crew-quote{position:absolute;z-index:2;top:0;bottom:0;left:0;width:min(32%,480px);margin:0;padding-left:clamp(24px,4vw,64px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.mbz-crew-mark{display:block;height:.55em;margin-bottom:6px;font:500 clamp(90px,9vw,150px)/1 "Jost","Archivo",serif;color:#fff;opacity:0;transform:scale(.4) rotate(-12deg);transform-origin:left top;transition:opacity .6s ease,transform .9s cubic-bezier(.3,1.4,.4,1)}
.mbz-crew-quote blockquote{margin:0;font:500 clamp(26px,2.9vw,48px)/1.12 "Jost","Archivo",sans-serif;letter-spacing:-.005em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.mbz-word-in{display:inline-block;white-space:pre;opacity:0;filter:blur(8px);transform:translateY(.5em);transition:opacity .6s ease,filter .7s ease,transform .8s cubic-bezier(.2,.8,.2,1)}
.mbz-crew-quote figcaption{display:flex;align-items:center;gap:14px;margin-top:22px;font:600 11.5px var(--x-font,"Archivo");letter-spacing:.22em;text-transform:uppercase;opacity:0;transform:translateX(-16px);transition:opacity .7s ease,transform .8s cubic-bezier(.2,.8,.2,1)}
.mbz-crew-quote figcaption:before{content:"";display:block;width:0;height:1px;background:#fff;transition:width .8s cubic-bezier(.2,.8,.2,1);transition-delay:inherit}
.mbz-crew[data-rv-in] .mbz-crew-media{opacity:1;transform:none}
.mbz-crew[data-rv-in] .mbz-crew-img{animation:mbdrift 20s 2s ease-in-out infinite alternate}
.mbz-crew[data-rv-in] .mbz-crew-mark{opacity:.9;transform:none;transition-delay:.15s}
.mbz-crew[data-rv-in] .mbz-word-in{opacity:1;filter:none;transform:none}
.mbz-crew[data-rv-in] figcaption{opacity:1;transform:none}
.mbz-crew[data-rv-in] figcaption:before{width:36px}

/* ---------- front page scroll animations ----------
   Elements marked data-rv get data-rv-in while on screen (see useScrollReveal
   in Home.js). It is removed when they leave, so the animation replays.
   --d is a per-item stagger delay. Animations use fill "backwards" so hover
   effects work normally once they finish. */
[data-rv="up"]:not([data-rv-in]){opacity:0}
[data-rv="up"][data-rv-in]{animation:mbrvup .9s cubic-bezier(.2,.8,.2,1) var(--d,0s) backwards}
@keyframes mbrvup{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}

/* hero: letters, model and side text replay each time the hero comes back */
.mbz-hero:not([data-rv-in]) .mbz-word span,.mbz-hero:not([data-rv-in]) .mbz-model img,
.mbz-hero:not([data-rv-in]) .mbz-tagline,.mbz-hero:not([data-rv-in]) .mbz-ctas,
.mbz-hero:not([data-rv-in]) .mbz-stamp,.mbz-hero:not([data-rv-in]) .mbz-floor{animation:none;opacity:0}
.mbz-hero[data-rv-in] .mbz-tagline{animation:mbrvside .9s .3s cubic-bezier(.2,.8,.2,1) backwards}
.mbz-hero[data-rv-in] .mbz-stamp{animation:mbrvside .9s .45s cubic-bezier(.2,.8,.2,1) backwards;--x:24px}
.mbz-hero[data-rv-in] .mbz-ctas{animation:mbrvup .9s .6s cubic-bezier(.2,.8,.2,1) backwards}
.mbz-hero[data-rv-in] .mbz-floor{animation:mbfloor 1s .4s ease backwards}
@keyframes mbrvside{from{opacity:0;transform:translateX(var(--x,-24px))}to{opacity:1;transform:none}}
@keyframes mbfloor{from{opacity:0;transform:translateX(-50%) scaleX(.4)}to{opacity:1;transform:translateX(-50%)}}

/* black band with Shop / Auctions / Free */
.mbz-band{background:#0d0d0d;color:#fff;padding:38px 0}
.mbz-lanes{display:grid;grid-template-columns:repeat(3,1fr);gap:40px}
.mbz-lane{display:grid;grid-template-columns:118px 1fr;gap:24px;align-items:center;color:#fff}
.mbz-lane-img{width:118px;height:148px;overflow:hidden;background:#1d1d1c}
.mbz-lane-img img{width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.8,.2,1),filter .3s;filter:grayscale(.3)}
.mbz-lane-img img.fallback{object-position:50% 8%;transform:scale(1.9);transform-origin:50% 10%}
.mbz-lane:hover .mbz-lane-img img{filter:grayscale(0)}
.mbz-lane:hover .mbz-lane-img img:not(.fallback){transform:scale(1.07)}
.mbz-lane-copy b{display:block;font:500 18px "Jost",var(--sans);letter-spacing:.16em;text-transform:uppercase}
.mbz-lane-copy p{margin:8px 0 14px;font:400 13.5px/1.6 "Archivo",var(--sans);color:#bdbab3;max-width:220px}
.mbz-lane:hover .mbz-under{gap:12px}
.mbz-lane:active{transform:scale(.98)}

/* fresh drops */
.mbz-drops{background:linear-gradient(90deg,#cfcdc8 0%,#dfddd8 45%,#d3d1cc 100%);overflow:hidden}
.mbz-drops-inner{display:grid;grid-template-columns:1fr 1fr .8fr;align-items:center;min-height:540px}
.mbz-drops-copy{display:flex;flex-direction:column;gap:20px;padding:60px 0}
.mbz-drops-copy h2{margin:0;font:600 clamp(52px,6vw,84px)/.9 "Jost","Archivo",sans-serif;text-transform:uppercase;letter-spacing:.01em}
.mbz-drops-copy p{margin:0;max-width:260px;font:400 15px/1.6 "Archivo",var(--sans);color:#2c2b29}
.mbz-drops-model{position:relative;align-self:stretch;display:block}
.mbz-drops-model img{position:absolute;left:50%;bottom:26px;height:90%;width:auto;max-width:none;transform:translateX(-50%);filter:grayscale(1) contrast(1.06) drop-shadow(0 16px 20px rgba(0,0,0,.2));transition:transform .6s cubic-bezier(.2,.8,.2,1),filter .5s}
.mbz-drops-model:hover img{transform:translateX(-46%);filter:grayscale(0) drop-shadow(0 16px 20px rgba(0,0,0,.2))}
.mbz-drops-side{display:flex;flex-direction:column;gap:18px;padding-left:20px}
.mbz-drops-side p{margin:0;font:500 13px/2 "Jost",var(--sans);letter-spacing:.3em;text-transform:uppercase}
.mbz-drops-side hr{width:60px;border:0;border-top:1.5px solid #0d0d0d;margin:0}

/* trust + products */
.mbz-trust-wrap{background:#e6e5e1}
.mbz-trust-wrap .mbx-trust{border-bottom:0}
.mbz-shop{background:#f4f3f0;padding:12px 0 40px}
.mbz-title{margin:0;font:500 28px "Jost","Archivo",sans-serif;letter-spacing:.04em;text-transform:uppercase;display:flex;align-items:baseline;gap:14px}
.mbz-discover{display:flex;flex-direction:column;align-items:center;gap:12px;margin:48px 0 8px}
.mbz-discover .mbx-btn{min-width:220px;justify-content:center}
.mbz-title small{font:500 12px "Archivo",var(--sans);letter-spacing:.12em;color:#8a877f}
.mbz-shop .mbx-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:30px 18px}
.mbz-shop .mbx-item-media{aspect-ratio:4/5;background:#e2e0da}
.mbz-shop .mbx-item-name{font:500 14px "Jost",var(--sans);letter-spacing:.02em}

/* icon boxes in the black band */
.mbz-lane{grid-template-columns:96px 1fr}
.mbz-lane-icon{width:96px;height:96px;border:1px solid #3a3936;display:flex;align-items:center;justify-content:center;color:#fff;transition:background .35s cubic-bezier(.2,.8,.2,1),color .35s,border-color .35s}
.mbz-lane-icon svg{font-size:40px;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.mbz-lane:hover .mbz-lane-icon{background:#fff;color:#0d0d0d;border-color:#fff}
.mbz-lane:hover .mbz-lane-icon svg{transform:scale(1.12) rotate(-8deg)}

/* fresh drops = branded items */
.mbz-drops-inner{grid-template-columns:1fr 2.3fr;gap:40px;min-height:0;padding:64px 32px}
.mbz-drops-copy{padding:0}
.mbz-drops-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.mbz-drop{display:flex;flex-direction:column;gap:6px;color:#0d0d0d}
.mbz-drop-img{position:relative;aspect-ratio:3/4;overflow:hidden;background:#c9c7c2}
.mbz-drop-img img{width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mbz-drop:hover .mbz-drop-img img{transform:scale(1.06)}
.mbz-drop:active{transform:scale(.98)}
.mbz-drop b{margin-top:6px;font:500 14px "Jost",var(--sans);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbz-drop-sub{display:flex;gap:10px;font:500 12px "Archivo",var(--sans);color:#4a4945}
.mbz-drop-sub span:first-child{color:#0d0d0d;font-weight:700}
.mbz-brand{position:absolute;left:10px;bottom:10px;background:#0d0d0d;color:#fff;padding:5px 9px;font:600 10px "Archivo",var(--sans);letter-spacing:.16em;text-transform:uppercase;max-width:calc(100% - 20px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:background .3s,color .3s}
.mbz-drop:hover .mbz-brand,.mbx-item:hover .mbz-brand{background:#fff;color:#0d0d0d}
.mbz-drops-empty{border:1px dashed #9f9c95;padding:48px 32px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:10px;width:100%;min-height:300px;box-sizing:border-box}
.mbz-drops-empty svg{font-size:40px}
.mbz-drops-empty b{font:600 20px "Jost",var(--sans);text-transform:uppercase;letter-spacing:.06em}
.mbz-drops-empty p{margin:0 0 8px;color:#3b3a37;line-height:1.6}
.mbx ~ .mb-footer{margin-top:0}

@media (max-width:1024px){
  .mbh-nav{gap:18px}
  .mbh-act span{display:none}
  .mbz-lanes{gap:24px}
  .mbz-lane{grid-template-columns:72px 1fr;gap:16px}
  .mbz-lane-icon{width:72px;height:72px}
  .mbz-drops-inner{grid-template-columns:1fr}
  .mbz-drops-row{grid-template-columns:repeat(4,minmax(0,1fr))}
  .mbz-shop .mbx-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:760px){
  /* phone: whole photo on top, text underneath */
  .mbz-street{aspect-ratio:auto;min-height:0;max-height:none}
  .mbz-street-media{position:relative;aspect-ratio:1493/640}
  .mbz-street-media:before{background:linear-gradient(0deg,rgba(13,13,13,.6) 0%,rgba(13,13,13,0) 35%)}
  .mbz-street-copy{position:relative;width:auto;padding:28px 16px 40px}
  .mbz-crew{aspect-ratio:auto;min-height:0;max-height:none}
  .mbz-crew-media{position:relative;aspect-ratio:1344/756}
  .mbz-crew-media:before{background:linear-gradient(0deg,rgba(13,13,13,.6) 0%,rgba(13,13,13,0) 35%)}
  .mbz-crew-quote{position:relative;width:auto;padding:24px 16px 44px}
  .mbz-street-ctas{gap:20px}
  .mbh-strip .right{display:none}
  .mbh-row{grid-template-columns:1fr auto;height:auto;padding:12px 16px;row-gap:8px}
  .mbh-logo{order:-1;justify-self:start;font-size:24px}
  .mbh-actions{order:0;gap:16px}
  .mbh-nav{grid-column:1 / -1;order:1;overflow-x:auto;gap:20px;padding-bottom:2px}
  .mbz-hero-inner{height:640px}
  .mbz-tagline{top:24px;left:16px;font-size:10.5px}
  .mbz-word{top:30%;font-size:23vw}
  .mbz-model{height:72%;bottom:96px}
  .mbz-ctas{left:16px;right:16px;bottom:24px;justify-content:space-between;gap:12px}
  .mbz-stamp{display:none}
  .mbz-lanes{grid-template-columns:1fr;gap:22px}
  .mbz-drops-inner{grid-template-columns:1fr;padding:44px 16px;gap:28px}
  .mbz-drops-row{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mbz-shop .mbx-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}
}

/* =========================================================
   PRODUCT DETAILS PAGE (Nextgen-style, only on /product/:id)
   white, rounded, Inter
   ========================================================= */
.mbp{background:#fff;color:#111;font-family:"Inter","Archivo",Arial,sans-serif;animation:mbfade .4s ease both}
.mbp-wrap{max-width:1180px;margin:0 auto;padding:22px 32px 72px}
.mbp-muted{color:#7a7a7a;font-size:14px}
.mbp-crumbs{display:flex;align-items:center;gap:10px;font-size:12.5px;color:#7a7a7a;margin-bottom:22px}
.mbp-crumbs a{color:#7a7a7a;display:inline-flex;align-items:center;transition:color .2s}
.mbp-crumbs a:hover{color:#111}
.mbp-crumbs a:first-child{color:#111;margin-right:6px}
.mbp-crumbs a:first-child svg{font-size:22px;transition:transform .25s}
.mbp-crumbs a:first-child:hover svg{transform:translateX(-3px)}
.mbp-crumbs i{width:3px;height:3px;border-radius:50%;background:#bbb}
.mbp-crumbs span{color:#111}

.mbp-main{display:grid;grid-template-columns:1.05fr 1fr;gap:28px;align-items:start}
.mbp-gallery{position:relative;border-radius:16px;overflow:hidden;background:#eceae6}
.mbp-progress{position:absolute;top:14px;left:16px;right:16px;display:flex;gap:6px;z-index:3}
.mbp-progress span{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.55)}
.mbp-progress span.on{background:#fff}
.mbp-sold{position:absolute;top:30px;left:16px;z-index:3;background:#111;color:#fff;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:6px 10px;border-radius:999px}
.mbp-photo-label{position:absolute;right:16px;top:28px;z-index:3;background:rgba(255,255,255,.92);color:#111;font-size:11px;font-weight:600;padding:5px 10px;border-radius:999px}
.mbp-arrow.in{z-index:4;top:42%}
.mbp-arrow.in.left{left:14px}
.mbp-arrow.in.right{right:14px}
.mbp-thumbs{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}
.mbp-thumbs::-webkit-scrollbar{display:none}
.mbp-thumbs button{position:relative;flex:0 0 auto;width:74px;height:90px;border-radius:12px;overflow:hidden;border:2px solid rgba(255,255,255,.6);background:#eceae6;padding:0;cursor:pointer;transition:border-color .2s,transform .2s}
.mbp-thumbs button img{width:100%;height:100%;object-fit:cover;display:block}
.mbp-thumbs button span{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,rgba(0,0,0,.65),transparent);color:#fff;font-size:9.5px;font-weight:600;padding:8px 4px 3px;text-align:center}
.mbp-thumbs button:hover{transform:translateY(-2px)}
.mbp-thumbs button.on{border-color:#fff;box-shadow:0 0 0 2px #111}

/* auto-fit photo: blurred copy fills the frame, real photo fully visible on top */
.mbp-fit{position:relative;overflow:hidden;background:#e9e7e3}
.mbp-fit .bg{position:absolute;inset:-24px;width:calc(100% + 48px);height:calc(100% + 48px);object-fit:cover;filter:blur(22px) brightness(.82) saturate(1.05);transform:scale(1.05)}
.mbp-fit .fg{position:relative;display:block;width:100%;height:100%;object-fit:contain;object-position:center;z-index:1;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mbp-fit.main{aspect-ratio:4/5;max-height:78vh;width:100%}
.mbp-gallery:hover .mbp-fit.main .fg{transform:scale(1.02)}

.mbp-info{display:flex;flex-direction:column;gap:14px}
.mbp-chips{display:flex;gap:8px;flex-wrap:wrap}
.mbp-chip{display:inline-block;padding:7px 14px;border:1px solid #e4e4e4;border-radius:999px;font-size:12px;font-weight:500;color:#111}
.mbp-chip.dark{background:#111;border-color:#111;color:#fff}
.mbp-title{margin:2px 0 0;font:500 28px/1.2 "Inter",Arial,sans-serif;letter-spacing:-.01em}
.mbp-price{font:600 22px "Inter",Arial,sans-serif}
.mbp-note{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid #ececec;border-radius:999px;font-size:13px;color:#555}
.mbp-note svg{font-size:18px;color:#111}
.mbp-note b{color:#111;font-weight:600}
.mbp-actions{display:flex;gap:10px;align-items:center;margin-top:4px}
.mbp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 26px;border-radius:999px;border:1px solid #111;background:#111;color:#fff;font:500 14px "Inter",Arial,sans-serif;cursor:pointer;transition:background .25s,color .25s,transform .12s,box-shadow .25s}
.mbp-btn:hover:not(:disabled){background:#2a2a2a;box-shadow:0 10px 22px -12px rgba(0,0,0,.45)}
.mbp-btn:active:not(:disabled){transform:scale(.97)}
.mbp-btn:disabled{opacity:.45;cursor:not-allowed}
.mbp-btn.grow{flex:1}
.mbp-btn.ghost{background:#fff;color:#111;border-color:#e0e0e0}
.mbp-btn.ghost:hover{background:#111;color:#fff;border-color:#111}
.mbp-btn.sm{height:36px;padding:0 16px;font-size:12.5px}
.mbp-round{width:50px;height:50px;flex-shrink:0;border-radius:50%;border:1px solid #e0e0e0;display:flex;align-items:center;justify-content:center;color:#111;transition:background .25s,color .25s,transform .2s}
.mbp-round:hover{background:#111;color:#fff;transform:translateY(-2px)}
.mbp-round:active{transform:scale(.92)}

.mbp-acc{border:1px solid #ececec;border-radius:14px;overflow:hidden}
.mbp-acc > button{width:100%;display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#fff;border:0;cursor:pointer;font:500 15px "Inter",Arial,sans-serif;color:#111}
.mbp-acc > button svg{transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.mbp-acc.open > button svg{transform:rotate(180deg)}
.mbp-acc-body{max-height:0;overflow:hidden;transition:max-height .35s cubic-bezier(.2,.8,.2,1)}
.mbp-acc.open .mbp-acc-body{max-height:600px}
.mbp-desc{margin:0;padding:0 16px 16px;font-size:13.5px;line-height:1.65;color:#555;white-space:pre-line}
.mbp-facts{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px;padding:4px 16px 18px}
.mbp-facts > div{display:grid;grid-template-columns:36px 1fr;grid-template-rows:auto auto;column-gap:10px;align-items:center}
.mbp-facts .ic{grid-row:span 2;width:36px;height:36px;border-radius:50%;background:#f3f3f3;display:flex;align-items:center;justify-content:center}
.mbp-facts .ic svg{font-size:18px}
.mbp-facts small{font-size:11px;color:#9a9a9a}
.mbp-facts b{font-size:13px;font-weight:500}

.mbp-seller{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding:14px 16px;border:1px solid #ececec;border-radius:14px;transition:border-color .25s,box-shadow .25s}
.mbp-seller:hover{border-color:#111;box-shadow:0 12px 26px -20px rgba(0,0,0,.5)}
.mbp-seller .mb-avatar{background:#111;transition:transform .3s}
.mbp-seller:hover .mb-avatar{transform:scale(1.06)}
.mbp-seller .who{display:flex;flex-direction:column;gap:2px;min-width:0}
.mbp-seller small{font-size:11px;color:#9a9a9a}
.mbp-seller b{font-size:15px;font-weight:600}
.mbp-seller .who span{font-size:12.5px;color:#7a7a7a;display:flex;align-items:center;gap:4px}
.mbp .mb-stars,.mbp .mbp-seller .who .mb-stars{color:#f5b301}
.mbp .mb-stars .off{color:#e3e3e3}

/* reviews */
.mbp-reviews{margin-top:64px}
.mbp-reviews h2,.mbp-related h2{margin:0;font:500 24px "Inter",Arial,sans-serif;letter-spacing:-.01em}
.mbp-reviews-grid{display:grid;grid-template-columns:auto 1fr 1.35fr;gap:36px;align-items:center}
.mbp-score .big{font:500 96px/1 "Inter",Arial,sans-serif;letter-spacing:-.04em;display:flex;align-items:flex-end;gap:6px}
.mbp-score .big small{font-size:22px;color:#9a9a9a;letter-spacing:0;margin-bottom:12px}
.mbp-score .big.none{color:#cfcfcf}
.mbp-score > span{display:block;margin-top:10px}
.mbp ~ .mb-footer{margin-top:0}
.mbp-dist{display:flex;flex-direction:column;gap:10px;max-width:280px}
.mbp-dist > div{display:grid;grid-template-columns:18px 14px 1fr;gap:6px;align-items:center;font-size:13px}
.mbp-dist svg{font-size:18px;color:#f5b301}
.mbp-dist i{height:6px;border-radius:6px;background:#f0f0f0;overflow:hidden;display:block}
.mbp-dist i b{display:block;height:100%;border-radius:6px;background:#111;transition:width .6s cubic-bezier(.2,.8,.2,1)}
.mbp-review-card{position:relative;border:1px solid #ececec;border-radius:16px;padding:18px 20px;min-height:190px;display:flex;flex-direction:column;gap:10px}
.mbp-review-card .top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.mbp-review-card .top b{font-size:15px;font-weight:600}
.mbp-review-card p{margin:0;font-size:13.5px;line-height:1.6;color:#555}
.mbp-review-card .foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto}
.mbp-review-card .mb-avatar{background:#111}
.mbp-review-card .dots{display:flex;gap:4px}
.mbp-review-card .dots span{width:14px;height:3px;border-radius:3px;background:#e3e3e3;transition:width .3s,background .3s}
.mbp-review-card .dots span.on{width:40px;background:#111}
.mbp-arrow{position:absolute;top:50%;width:34px;height:34px;margin-top:-17px;border-radius:50%;border:1px solid #e0e0e0;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#111;transition:background .2s,color .2s,transform .12s}
.mbp-arrow:hover{background:#111;color:#fff}
.mbp-arrow:active{transform:scale(.9)}
.mbp-arrow.left{left:-17px}
.mbp-arrow.right{right:-17px}
.mbp-noreview{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin:auto 0}
.mbp-noreview p{margin:0}

/* you might also like */
.mbp-related{margin-top:72px}
.mbp-related h2{text-align:center;font-size:clamp(30px,4vw,46px);margin-bottom:34px}
.mbp-related-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.mbp-card{display:flex;flex-direction:column;gap:6px;color:#111}
.mbp-card .mbp-fit{aspect-ratio:1;border-radius:14px}
.mbp-card .mbp-fit .fg{transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mbp-card:hover .mbp-fit .fg{transform:scale(1.05)}
.mbp-card:active{transform:scale(.98)}
.mbp-card b{margin-top:8px;font-size:15px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbp-card .meta{font-size:12.5px;color:#8a8a8a}
.mbp-card .price{font-size:15px;font-weight:600;display:flex;align-items:center;gap:8px}
.mbp-card .price em{font-style:normal;font-size:11px;font-weight:600;color:#c2410c;background:#fde8e1;padding:2px 8px;border-radius:999px}
.mbp-empty{text-align:center;padding:96px 0}
.mbp-empty h1{font:500 32px "Inter",Arial,sans-serif;margin:0 0 8px}
.mbp-empty p{color:#7a7a7a;margin:0 0 24px}

/* ---------- auction page (reuses the product page .mbp styles) ---------- */
.mba .mbp-chip svg{font-size:14px;vertical-align:-2px;margin-right:2px}
.mba-status{position:absolute;top:30px;left:16px;z-index:2;display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;background:#fff;color:#111;font:600 11.5px "Inter",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 6px 18px -8px rgba(0,0,0,.35)}
.mba-status.live{background:#111;color:#fff}
.mba-status.ended{background:#e9e7e3;color:#555}
.mba-status i,.mba-live i{width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 0 rgba(239,68,68,.6);animation:mbaping 1.6s infinite}
.mba-status.sm{top:10px;left:10px;padding:5px 10px;font-size:10px}
@keyframes mbaping{0%{box-shadow:0 0 0 0 rgba(239,68,68,.55)}70%{box-shadow:0 0 0 8px rgba(239,68,68,0)}100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}}
.mba-price{display:flex;justify-content:space-between;align-items:flex-end;gap:16px}
.mba-price small{display:block;font-size:11.5px;color:#7a7a7a;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px}
.mba-price .lead{text-align:right}
.mba-price .lead span{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:14px}
.mba .mbp-reviews{margin-top:64px}
.mba-ends{display:flex;align-items:center;gap:8px;font-size:13px;color:#555}
.mba-ends svg{font-size:18px;color:#111}
.mba-count{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.mba-count div{display:flex;flex-direction:column;align-items:center;padding:12px 4px;border:1px solid #ececec;border-radius:14px}
.mba-count b{font:600 26px/1 "Inter",Arial,sans-serif;font-variant-numeric:tabular-nums}
.mba-count small{margin-top:6px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#8a8a8a}
.mba-count.soon b{color:#dc2626}
.mba-result{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:14px;background:#111;color:#fff;font-size:14px}
.mba-result svg{color:#f5b301}
.mba-bid{display:flex;flex-direction:column;gap:10px;padding:18px;border:1px solid #111;border-radius:16px}
.mba-bid label{font:600 13px "Inter",Arial,sans-serif}
.mba-bid-row{display:flex;gap:10px}
.mba-input{flex:1;display:flex;align-items:center;height:50px;padding:0 16px;border:1px solid #dcdcdc;border-radius:999px;transition:border-color .2s,box-shadow .2s}
.mba-input:focus-within{border-color:#111;box-shadow:0 0 0 3px rgba(17,17,17,.08)}
.mba-input span{font-weight:600;color:#7a7a7a;margin-right:8px}
.mba-input input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:600 18px "Inter",Arial,sans-serif;color:#111}
.mba-bid .mbp-btn:disabled{opacity:.4;cursor:not-allowed}
.mba-quick{display:flex;gap:8px;flex-wrap:wrap}
.mba-quick button{height:34px;padding:0 14px;border-radius:999px;border:1px solid #e0e0e0;background:#fff;font:500 12.5px "Inter",Arial,sans-serif;cursor:pointer;transition:all .2s}
.mba-quick button:hover,.mba-quick button.on{background:#111;color:#fff;border-color:#111}
.mba-hint{font-size:12px;color:#8a8a8a}
.mba-hint.err{color:#dc2626;font-weight:500}
.mba-leading{margin:0;padding:8px 12px;border-radius:10px;background:#ecfdf3;color:#166534;font-size:12.5px;font-weight:500}
.mba-history{margin-top:64px}
.mba-history-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.mba-history h2{margin:0;font:500 24px "Inter",Arial,sans-serif;letter-spacing:-.01em}
.mba-live{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;background:#fef2f2;color:#b91c1c;font-size:11.5px;font-weight:600}
.mba-bids{list-style:none;margin:0;padding:0;border:1px solid #ececec;border-radius:16px;overflow:hidden;max-height:520px;overflow-y:auto}
.mba-bids li{display:grid;grid-template-columns:36px 1fr auto auto;gap:16px;align-items:center;padding:12px 18px;border-top:1px solid #f0f0f0}
.mba-bids li:first-child{border-top:0}
.mba-bids li.top{background:#f8f7f4}
.mba-bids li.fresh{animation:mbafresh 1.6s ease}
@keyframes mbafresh{0%{background:#fef3c7;transform:translateY(-8px);opacity:0}15%{opacity:1;transform:none}100%{background:#f8f7f4}}
.mba-bids .rank{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:#f0efeb;font-size:12px;font-weight:600;color:#555}
.mba-bids li.top .rank{background:#111;color:#fff}
.mba-bids .who{display:flex;align-items:center;gap:12px;min-width:0;color:#111}
.mba-bids .who b{font-weight:500;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mba-bids a.who:hover b{text-decoration:underline}
.mba-bids .when{font-size:12.5px;color:#8a8a8a;white-space:nowrap}
.mba-bids .amt{display:flex;align-items:center;gap:8px;font:600 15.5px "Inter",Arial,sans-serif;white-space:nowrap;justify-self:end}
.mba-bids .amt em{font-style:normal;font-size:10.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:#111;color:#fff}
.mba-nobids{display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px;border:1px dashed #d4d4d4;border-radius:16px;color:#555}
.mba-card-img{position:relative}
.mba-card-img .mbp-fit{aspect-ratio:1;border-radius:14px}
.mba-left{position:absolute;right:10px;bottom:10px;z-index:2;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.92);font-size:11.5px;font-weight:600;color:#111}
.mba-card .price small{font-size:11px;font-weight:500;color:#8a8a8a}
/* free item page (reuses the product/auction page styles) */
.mba-status.free{background:#166534;color:#fff}
.mbp-chip.free{background:#ecfdf3;border-color:#bbe5c8;color:#166534}
.mbd-free{color:#166534}
.mbd-pickup{padding:14px 16px;border-radius:14px;background:#ecfdf3;color:#14532d;font-size:14px}
.mbd-pickup b{display:flex;align-items:center;gap:6px;font-weight:600}
.mbd-pickup b svg{font-size:18px}
.mbd-pickup p{margin:6px 0 0;white-space:pre-line;line-height:1.5}
.mbd-pickup a{color:inherit}
.mbd-notice{margin:0;padding:10px 14px;border-radius:12px;background:#f4f3f0;font-size:13.5px;font-weight:500}
.mbp-btn[aria-disabled="true"]{opacity:.55;cursor:default;pointer-events:none}

@media (max-width:1024px){
  .mbp-main{grid-template-columns:1fr 1fr;gap:22px}
  .mbp-reviews-grid{grid-template-columns:auto 1fr;gap:28px}
  .mbp-review-card{grid-column:1 / -1}
  .mbp-related-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:760px){
  .mbp-wrap{padding:16px 16px 56px}
  /* breadcrumb stays on one line and scrolls sideways if it is long */
  .mbp-crumbs{white-space:nowrap;overflow-x:auto;scrollbar-width:none;margin-bottom:16px}
  .mbp-crumbs::-webkit-scrollbar{display:none}
  .mbp-crumbs > *{flex-shrink:0}
  .mbp-seller .who span{white-space:nowrap}
  .mbp-main{grid-template-columns:1fr}
  .mbp-fit.main{max-height:none}
  .mbp-title{font-size:24px}
  .mbp-facts{grid-template-columns:1fr}
  .mbp-reviews{margin-top:48px}
  .mbp-reviews-grid{grid-template-columns:1fr;gap:20px}
  .mbp-score .big{font-size:72px}
  .mbp-review-card{padding-bottom:64px}
  .mbp-arrow{top:auto;bottom:14px;margin-top:0}
  .mbp-arrow.left{left:auto;right:56px}
  .mbp-arrow.right{right:14px}
  .mbp-review-card .dots{display:none}
  .mbp-related-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .mba-count b{font-size:22px}
  .mba-bid-row{flex-direction:column}
  .mba-bids li{grid-template-columns:28px 1fr auto;gap:10px;padding:12px 14px}
  .mba-bids .when{grid-column:2;grid-row:2;margin-top:-6px;padding-left:48px}
  .mba-history{margin-top:44px}
}

/* =========================================================
   MARKETPLACE (/marketplace): every available listing
   ========================================================= */
.mkt{background:#f4f3f0;padding:36px 0 72px;font-family:"Archivo",var(--sans);animation:mbfade .4s ease both}
.mkt ~ .mb-footer{margin-top:0}
.mkt-head{display:grid;grid-template-columns:auto 1fr;gap:32px;align-items:end;margin-bottom:22px}
.mkt-count{margin:10px 0 0;color:var(--muted);font-size:14px}
.mkt-count b{color:var(--ink)}
.mkt-search{display:flex;align-items:center;gap:10px;height:60px;padding:0 8px 0 18px;background:#fff;border:1.5px solid var(--ink);transition:box-shadow .25s}
.mkt-search:focus-within{box-shadow:0 0 0 4px rgba(13,13,13,.08)}
.mkt-search > svg{font-size:24px;flex-shrink:0}
.mkt-search input{flex:1;min-width:0;border:0;outline:none;background:transparent;font:400 16px "Archivo",var(--sans);color:var(--ink)}
.mkt-search .x{border:0;background:none;cursor:pointer;color:var(--muted);display:flex;padding:4px}
.mkt-search .x:hover{color:var(--ink)}
.mkt-search .mbx-btn{height:44px}
.mkt-filters{display:flex;align-items:center;gap:12px;margin-bottom:26px;min-width:0}
.mkt-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:thin;flex:1;min-width:0}
.mkt-chips button{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border:1px solid #d6d4cd;background:#fff;color:var(--ink);font:600 11px "Archivo",var(--sans);letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:background .2s,color .2s,border-color .2s,transform .12s}
.mkt-chips button:hover{border-color:var(--ink)}
.mkt-chips button:active{transform:scale(.95)}
.mkt-chips button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.mkt-chips em{font-style:normal;font-size:10px;padding:1px 6px;background:var(--tile);color:var(--ink)}
.mkt-chips button.on em{background:#fff}
.mkt-select{display:none;height:46px;border:1px solid var(--ink);background:#fff;padding:0 12px;font:600 14px "Archivo",var(--sans);flex:1}
.mkt-clear{flex-shrink:0;display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 12px;border:0;background:none;cursor:pointer;font:700 11px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--sale);border-bottom:1px solid currentColor}
.mkt-clear svg{font-size:15px}
.mkt-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:30px 18px;transition:opacity .2s}
.mkt-grid.loading{opacity:.5}
.mkt-card{display:block;color:var(--ink)}
.mkt-img{position:relative;aspect-ratio:4/5;background:#e2e0da;overflow:hidden}
.mkt-img img{width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mkt-card:hover .mkt-img img{transform:scale(1.05)}
.mkt-card:active{transform:scale(.98)}
.mkt-type,.mkt-cond{position:absolute;top:10px;padding:5px 8px;font:700 9.5px "Archivo",var(--sans);letter-spacing:.12em;text-transform:uppercase}
.mkt-type{left:10px;background:#fff;color:var(--ink)}
.mkt-type.auction{background:var(--sale);color:#fff}
.mkt-cond{right:10px;background:var(--ink);color:#fff}
.mkt-body{padding-top:12px;display:flex;flex-direction:column;gap:4px}
.mkt-body h3{margin:0;font:500 15px "Jost","Archivo",sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mkt-price{font:700 15px "Archivo",var(--sans);display:flex;align-items:baseline;gap:6px}
.mkt-price small{font-weight:500;font-size:11.5px;color:var(--muted)}
.mkt-meta{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12px;color:#5b5952}
.mkt-meta span+span:before{content:"·";margin-right:10px;color:#a8a59e}
.mkt-seller{font-size:12px;color:var(--muted)}
@media (max-width:1024px){
  .mkt-head{grid-template-columns:1fr;gap:18px}
  .mkt-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:760px){
  .mkt{padding-top:22px}
  .mkt-search{height:52px;padding-left:12px}
  .mkt-search .mbx-btn{display:none}
  .mkt-chips{display:none}
  .mkt-select{display:block}
  .mkt-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}
  .mkt-type,.mkt-cond{left:8px;right:auto;font-size:8.5px;padding:4px 6px}
  .mkt-type{top:8px}
  .mkt-cond{top:32px}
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
  /* profile: everything lines up with the banner on the 16px page gutter */
  .mb-profile-banner{height:170px}
  .mb-profile-head{grid-template-columns:1fr;gap:14px;padding:0 0 0 12px;margin-top:-48px}
  .mb-profile-head > *:not(:first-child){margin-left:-12px}
  .mb-profile-name{font-size:34px;overflow-wrap:anywhere}
  .mb-profile-actions{padding-bottom:0}
  .mb-profile-actions .mb-btn{flex:1 1 auto;justify-content:center}
  .mb-profile-about{padding:16px 0 0;margin:0}
  .mb-stats{display:grid;grid-template-columns:1fr 1fr;margin:20px 0 0}
  .mb-stats > div{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 16px;min-width:0}
  .mb-stats > div:nth-child(2n){border-right:0}
  .mb-stats > div:nth-last-child(-n+2){border-bottom:0}
  .mb-rate{margin:12px 0 0;padding:12px 14px;width:auto;flex-wrap:wrap}
  /* tabs scroll sideways instead of widening the page */
  .mb-tabs{overflow-x:auto;scrollbar-width:none;margin:28px 0 18px;padding:0;gap:0}
  .mb-tabs::-webkit-scrollbar{display:none}
  .mb-tabs button{flex:0 0 auto;padding:12px 12px;letter-spacing:.12em}
  .mb-footer-grid{grid-template-columns:1fr 1fr}
}
@media (max-width:480px){
  .mb-grid.three{grid-template-columns:1fr}
}

/* ---------- cart, checkout & order page ---------- */
.ck-sub{margin:10px 0 28px;font:600 11.5px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.ck{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:24px;align-items:start}
.ck-main,.ck-summary-col{display:grid;gap:24px}
.ck-summary,.ck-summary-col{position:sticky;top:110px}
.ck-box{background:var(--card);border:1.5px solid var(--ink);padding:22px}
.ck-box h2{margin:0 0 16px;font:800 13px var(--sans);letter-spacing:.18em;text-transform:uppercase}
.ck-item{display:grid;grid-template-columns:84px minmax(0,1fr) auto 36px;gap:16px;align-items:center;padding:14px 0;border-top:1px dashed var(--line)}
.ck-item:first-of-type{border-top:0;padding-top:0}
.od-item{grid-template-columns:84px minmax(0,1fr) auto}
.ck-thumb{width:84px;aspect-ratio:4/5;background:var(--tile);border:1px solid var(--line);overflow:hidden;display:block}
.ck-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.ck-item-info{display:flex;flex-direction:column;gap:5px;min-width:0}
.ck-item-name{font:800 15px var(--sans);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ck-item-name:hover{text-decoration:underline}
.ck-muted{font-size:12.5px;color:var(--muted)}
.ck-item-price{font:800 15px var(--sans);white-space:nowrap}
.ck-qty{display:inline-flex;align-items:center;gap:8px;font:700 10.5px var(--sans);letter-spacing:.14em;text-transform:uppercase}
.ck-qty select{height:30px;border:1px solid #bdbab3;background:#fff;padding:0 6px;font:600 13px var(--sans)}
.ck-remove{width:36px;height:36px;border:1px solid var(--line);background:transparent;cursor:pointer;display:grid;place-items:center;color:var(--muted);transition:color .2s,border-color .2s,background .2s}
.ck-remove:hover{color:#fff;background:var(--sale);border-color:var(--sale)}
.ck-remove svg{font-size:18px}
.ck-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
.ck-grid .mbs-field{margin-bottom:14px}
.ck-wide{grid-column:1/-1}
.ck-select{height:48px;padding:0 12px;border:1px solid #bdbab3;background:#fff;font:400 15px "Archivo",var(--sans);color:var(--ink);width:100%;outline:none}
.ck-select:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(13,13,13,.08)}
.ck-row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;font-size:14px}
.ck-total{border-top:1.5px solid var(--ink);margin-top:8px;padding-top:14px;font:800 18px var(--sans)}
.ck-note{display:flex;gap:8px;align-items:flex-start;margin:14px 0 0;font-size:12.5px;line-height:1.5;color:var(--muted)}
.ck-note svg{font-size:16px;flex-shrink:0;margin-top:1px}
.ck-pay{width:100%;justify-content:center;margin-top:18px;height:52px}
.ck-error{margin:14px 0 0;padding:10px 12px;border-left:3px solid var(--sale);background:#f6e3df;color:#7d2216;font-size:13.5px}
.od-banner{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:18px 20px;margin-bottom:24px;border:1.5px solid var(--ink);background:var(--card)}
.od-banner>svg{font-size:30px;flex-shrink:0}
.od-banner>div:not(.od-banner-actions){display:flex;flex-direction:column;gap:3px;flex:1;min-width:220px}
.od-banner b{font:800 15px var(--sans);text-transform:uppercase;letter-spacing:.06em}
.od-banner span{font-size:13.5px;color:var(--ink-2)}
.od-banner.paid{background:#e4efe6;border-color:#2f7a43}
.od-banner.paid>svg{color:#2f7a43}
.od-banner.failed{background:#f6e3df;border-color:var(--sale)}
.od-banner.failed>svg{color:var(--sale)}
.od-banner-actions{display:flex;gap:10px;flex-wrap:wrap}
.od-status{align-self:flex-start;font:700 10px var(--sans);letter-spacing:.14em;text-transform:uppercase;padding:4px 8px;background:var(--tile)}
.od-status.s-processing{background:#fbefd5}
.od-status.s-shipped{background:#dde8f5}
.od-status.s-delivered{background:#e4efe6;color:#2f7a43}
.od-status.s-cancelled{background:#f6e3df;color:var(--sale)}
.od-track{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px}
.od-track svg{font-size:17px}
.od-track a{text-decoration:underline;font-weight:700}
.od-refund{font-size:12.5px;color:var(--sale);font-weight:600}
.od-address{margin:0;font-size:14px;line-height:1.65}
@media (max-width:900px){
  .ck{grid-template-columns:1fr}
  .ck-summary,.ck-summary-col{position:static}
}
@media (max-width:520px){
  .ck-box{padding:16px}
  .ck-grid{grid-template-columns:1fr}
  .ck-item{grid-template-columns:64px minmax(0,1fr) 32px;gap:12px}
  .ck-item .ck-item-price{grid-column:2;grid-row:2;justify-self:start}
  .od-item{grid-template-columns:64px minmax(0,1fr)}
  .ck-thumb{width:64px}
}
`

export default function GlobalStyles() {
  const ref = React.useRef(null)
  // When the page first loads, React keeps the <style> the server sent. If the
  // server was built before a style change, that copy is out of date, so always
  // put the browser's (newest) styles in place once the page is running.
  React.useEffect(() => {
    if (ref.current && ref.current.textContent !== css) ref.current.textContent = css
  })
  return <style ref={ref} suppressHydrationWarning dangerouslySetInnerHTML={{__html: css}}/>
}
