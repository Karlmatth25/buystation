import { useState, useEffect, useRef, useCallback } from "react";

/* ─── CONFIG ─── */
const WAVE_NUMBER = "+228 70 78 31 67";
const WAVE_RAW = "22870783167";
const USDT_ADDRESS = "TSuitYuUqKuKEqdRe2FEiUEiTxRSbNiWxX";
const WA_SUPPORT = "22870783167";
const FCFA_TO_USDT = (f) => (f / 620).toFixed(2);

/* ─── WARZONE IMAGES (free CDN) ─── */
const WZ_IMAGES = {
  hero: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1400&q=80",
  ghost: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
  operator1: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&q=80",
  operator2: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&q=80",
  operator3: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&q=80",
  operator4: "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=400&q=80",
  operator5: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&q=80",
  bg2: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1400&q=80",
};

/* ─── DATA ─── */
const PACKS = [
  { id:1, cp:500,   label:"RECRUIT",    price:1500,  old:null,  bonus:null,       rarity:"COMMON",    color:"#9ca3af", img: WZ_IMAGES.operator1 },
  { id:2, cp:1100,  label:"OPERATOR",   price:2800,  old:3300,  bonus:"+100 CP",  rarity:"RARE",      color:"#3b82f6", img: WZ_IMAGES.operator2, popular:true },
  { id:3, cp:2400,  label:"GHOST",      price:5500,  old:6500,  bonus:"+200 CP",  rarity:"EPIC",      color:"#a855f7", img: WZ_IMAGES.operator3 },
  { id:4, cp:5000,  label:"LEGENDARY",  price:10500, old:13000, bonus:"+500 CP",  rarity:"LEGENDARY", color:"#f59e0b", img: WZ_IMAGES.operator4 },
  { id:5, cp:10000, label:"WARZONE GOD",price:19000, old:24000, bonus:"+1500 CP", rarity:"MYTHIC",    color:"#ef4444", img: WZ_IMAGES.operator5 },
];

const CODES_STOCK = {
  500:["AB12-CD34","EF56-GH78","IJ90-KL12"],
  1100:["MN34-OP56","QR78-ST90","UV12-WX34"],
  2400:["YZ56-AB78","CD90-EF12","GH34-IJ56"],
  5000:["KL78-MN90","OP12-QR34","ST56-UV78"],
  10000:["WX90-YZ12","AB34-CD56","EF78-GH90"],
};

const KILL_FEED = [
  "Shadow#4521 vient d'acheter 1100 CP ⚡",
  "Ghost_Tg#77 a reçu son code 🎮",
  "WarKing#12 a commandé 5000 CP 🔥",
  "DarkOps#33 vient de rejoindre BuyStation",
  "XxSniperxX a acheté Warzone God 💀",
  "AlphaWolf a reçu 2400 CP instantanément",
];

const BOT_REPLIES = {
  "bonjour": "Yo soldat ! Je suis le bot BuyStation 24/7. Comment je t'aide — prix, paiement, commande ?",
  "prix": "🎮 Nos packs CP :\n• 500 CP — 1 500 FCFA\n• 1 100 CP — 2 800 FCFA ⭐\n• 2 400 CP — 5 500 FCFA\n• 5 000 CP — 10 500 FCFA\n• 10 000 CP — 19 000 FCFA\n\nConnecte-toi pour commander !",
  "paiement": "💳 On accepte Wave (+228 70 78 31 67) et USDT TRC20. Paiement sécurisé, code livré en moins de 2 min !",
  "livraison": "⚡ Livraison INSTANTANÉE et automatique dès confirmation du paiement. Ton code CP arrive directement sur le site !",
  "connexion": "🔐 Tu dois créer un compte gratuit pour commander. Clique sur S'INSCRIRE en haut !",
  "wave": "📱 Envoie sur Wave : +228 70 78 31 67 — puis colle ta référence de transaction sur le site !",
  "usdt": "🔐 Adresse USDT TRC20 : TSuitYuUqKuKEqdRe2FEiUEiTxRSbNiWxX — réseau TRC20 uniquement !",
  "default": "Je peux t'aider avec : prix, paiements, livraison, connexion. Tape ta question !"
};

function getBotReply(msg) {
  const l = msg.toLowerCase();
  for (const [k, v] of Object.entries(BOT_REPLIES)) if (l.includes(k)) return v;
  return BOT_REPLIES.default;
}

function genCode() {
  const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return [0,0,0,0].map(() => [0,0,0,0].map(() => c[Math.floor(Math.random()*c.length)]).join("")).join("-");
}

function genOrderId(n) { return "BS-" + String(n).padStart(4,"0"); }

/* ─── SUPABASE STUB (replace with real keys) ─── */
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON = "YOUR_SUPABASE_ANON_KEY";

/* ─── WHATSAPP NOTIFICATION ─── */
function sendWhatsAppNotif(phone, message) {
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

/* ─── CSS ─── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;600;700;900&family=Barlow:wght@300;400;500;600&display=swap');

:root {
  --bg: #030507;
  --bg2: #07090d;
  --bg3: #0b0f17;
  --card: #0e1420;
  --card2: #111827;
  --border: rgba(255,255,255,0.06);
  --border2: rgba(255,255,255,0.1);
  --green: #00ff88;
  --green2: #00cc6a;
  --green3: rgba(0,255,136,0.08);
  --green4: rgba(0,255,136,0.04);
  --red: #ff2d55;
  --amber: #ffb800;
  --blue: #00aaff;
  --purple: #cc44ff;
  --wave: #1dc464;
  --usdt: #26a17b;
  --text: #eef2ff;
  --text2: #6b7fa8;
  --text3: #2a3550;
  --font-d: 'Bebas Neue', sans-serif;
  --font-c: 'Barlow Condensed', sans-serif;
  --font-b: 'Barlow', sans-serif;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--bg); color: var(--text); font-family: var(--font-b); overflow-x: hidden; }
::-webkit-scrollbar { width: 3px; }
::-webkit-scrollbar-thumb { background: var(--green2); border-radius: 2px; }

/* SCANLINES */
.scanlines { pointer-events: none; position: fixed; inset: 0; z-index: 9998;
  background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px); }

/* PARTICLES */
#ptx { position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.6; }

/* ANIMATIONS */
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
@keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
@keyframes slideRight { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
@keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
@keyframes glow { 0%,100%{box-shadow:0 0 10px rgba(0,255,136,0.3)} 50%{box-shadow:0 0 30px rgba(0,255,136,0.6),0 0 60px rgba(0,255,136,0.2)} }
@keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
@keyframes killFeed { 0%{opacity:0;transform:translateX(30px)} 10%,80%{opacity:1;transform:translateX(0)} 100%{opacity:0} }
@keyframes explosion { 0%{transform:scale(0) translate(-50%,-50%);opacity:1} 100%{transform:scale(4) translate(-50%,-50%);opacity:0} }
@keyframes recoil { 0%{transform:translateX(0)} 25%{transform:translateX(-3px)} 75%{transform:translateX(2px)} 100%{transform:translateX(0)} }
@keyframes borderFlow { 0%,100%{border-color:rgba(0,255,136,0.3)} 50%{border-color:rgba(0,255,136,0.8)} }
@keyframes typewriter { from{width:0} to{width:100%} }
@keyframes countPulse { 0%,100%{color:var(--amber)} 50%{color:var(--red)} }
@keyframes heroScan { 0%{top:-5%} 100%{top:105%} }

/* NAV */
.nav {
  position: sticky; top: 0; z-index: 200;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; height: 58px;
  background: rgba(3,5,7,0.95); border-bottom: 1px solid var(--border);
  backdrop-filter: blur(20px);
}
.logo { display: flex; align-items: center; gap: 10px; cursor: pointer; text-decoration: none; }
.logo-mark {
  width: 36px; height: 36px;
  background: var(--green); clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%);
  display: flex; align-items: center; justify-content: center;
  animation: float 3s ease-in-out infinite;
}
.logo-mark svg { width: 18px; height: 18px; fill: #000; }
.logo-text { font-family: var(--font-d); font-size: 22px; letter-spacing: 2px; color: var(--text); }
.logo-text em { color: var(--green); font-style: normal; }
.nav-mid { display: flex; gap: 2px; }
.ntab { padding: 7px 16px; border-radius: 4px; font-family: var(--font-c); font-size: 13px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--text2); cursor: pointer; border: none; background: transparent; transition: all 0.2s; }
.ntab:hover { color: var(--text); background: rgba(255,255,255,0.04); }
.ntab.on { color: var(--green); background: var(--green3); }
.nav-r { display: flex; align-items: center; gap: 8px; }
.nbtn { padding: 7px 16px; border-radius: 4px; font-family: var(--font-c); font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer; transition: all 0.2s; }
.nbtn-ghost { background: transparent; border: 1px solid var(--border2); color: var(--text2); }
.nbtn-ghost:hover { border-color: var(--green); color: var(--green); }
.nbtn-solid { background: var(--green); border: 1px solid var(--green); color: #000; }
.nbtn-solid:hover { background: var(--green2); animation: recoil 0.3s ease; }
.nav-avatar { width: 32px; height: 32px; clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%); background: var(--green3); border: 2px solid var(--green); display: flex; align-items: center; justify-content: center; font-family: var(--font-d); font-size: 14px; color: var(--green); cursor: pointer; }
.admin-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; background: rgba(255,45,85,0.1); border: 1px solid rgba(255,45,85,0.3); border-radius: 2px; font-size: 9px; font-weight: 700; color: var(--red); letter-spacing: 1.5px; font-family: var(--font-c); }
.notif-dot { position: relative; }
.notif-dot::after { content: attr(data-count); position: absolute; top: -4px; right: -4px; width: 16px; height: 16px; background: var(--red); border-radius: 50%; font-size: 9px; font-weight: 700; color: #fff; display: flex; align-items: center; justify-content: center; font-family: var(--font-c); }

/* HERO */
.hero {
  position: relative; min-height: 92vh; display: flex; align-items: center; justify-content: center;
  text-align: center; overflow: hidden;
}
.hero-bg {
  position: absolute; inset: 0;
  background: linear-gradient(135deg, #030507 0%, #07090d 40%, #0a0d14 100%);
}
.hero-img {
  position: absolute; inset: 0;
  background: url('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1400&q=80') center/cover no-repeat;
  opacity: 0.12; filter: saturate(0.5);
}
.hero-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(3,5,7,0.3) 0%, rgba(3,5,7,0.1) 40%, rgba(3,5,7,0.8) 80%, var(--bg) 100%); }
.hero-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(0,255,136,0.04) 1px,transparent 1px), linear-gradient(90deg,rgba(0,255,136,0.04) 1px,transparent 1px); background-size: 60px 60px; }
.hero-scanline { position: absolute; left: 0; right: 0; height: 2px; background: linear-gradient(90deg,transparent,rgba(0,255,136,0.3),transparent); animation: heroScan 4s linear infinite; pointer-events: none; }
.hero-content { position: relative; z-index: 2; padding: 0 20px; max-width: 900px; }
.hero-tag { display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; background: rgba(0,255,136,0.08); border: 1px solid rgba(0,255,136,0.25); border-radius: 2px; font-family: var(--font-c); font-size: 11px; font-weight: 700; color: var(--green); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 24px; animation: fadeUp 0.6s ease both; }
.hero-tag::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--green); animation: pulse 1.5s infinite; }
.hero-h1 { font-family: var(--font-d); font-size: clamp(56px, 10vw, 110px); line-height: 0.88; letter-spacing: 4px; margin-bottom: 16px; animation: fadeUp 0.6s 0.1s ease both; opacity: 0; animation-fill-mode: both; }
.hero-h1 .g { color: var(--green); }
.hero-h1 .r { color: var(--red); }
.hero-sub { font-size: 16px; color: var(--text2); font-weight: 400; max-width: 560px; margin: 0 auto 32px; line-height: 1.6; animation: fadeUp 0.6s 0.2s ease both; opacity: 0; animation-fill-mode: both; }
.hero-ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; animation: fadeUp 0.6s 0.3s ease both; opacity: 0; animation-fill-mode: both; }
.hero-btn-primary { padding: 14px 32px; background: var(--green); border: none; border-radius: 3px; color: #000; font-family: var(--font-d); font-size: 18px; letter-spacing: 2px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 8px; }
.hero-btn-primary:hover { background: var(--green2); animation: glow 0.3s ease; transform: translateY(-2px); }
.hero-btn-ghost { padding: 14px 28px; background: transparent; border: 1px solid var(--border2); border-radius: 3px; color: var(--text2); font-family: var(--font-d); font-size: 16px; letter-spacing: 2px; cursor: pointer; transition: all 0.2s; }
.hero-btn-ghost:hover { border-color: var(--green); color: var(--green); }
.hero-stats { display: flex; justify-content: center; gap: 48px; margin-top: 48px; animation: fadeUp 0.6s 0.4s ease both; opacity: 0; animation-fill-mode: both; }
.hstat { text-align: center; }
.hstat-n { font-family: var(--font-d); font-size: 42px; color: var(--green); line-height: 1; }
.hstat-l { font-family: var(--font-c); font-size: 11px; color: var(--text3); letter-spacing: 2px; text-transform: uppercase; margin-top: 4px; }
.hero-pay-badges { display: flex; justify-content: center; gap: 10px; margin-top: 24px; flex-wrap: wrap; animation: fadeUp 0.6s 0.5s ease both; opacity: 0; animation-fill-mode: both; }
.pay-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 2px; font-family: var(--font-c); font-size: 12px; font-weight: 700; letter-spacing: 1px; }

/* KILL FEED */
.killfeed { position: fixed; top: 70px; right: 16px; z-index: 100; display: flex; flex-direction: column; gap: 6px; pointer-events: none; }
.kf { background: rgba(0,0,0,0.85); border: 1px solid rgba(0,255,136,0.15); border-left: 3px solid var(--green); padding: 6px 12px; font-family: var(--font-c); font-size: 11px; font-weight: 600; color: var(--text2); border-radius: 2px; animation: killFeed 4s ease forwards; backdrop-filter: blur(8px); letter-spacing: 0.5px; }

/* SECTION */
.section { padding: 60px 24px; position: relative; z-index: 1; }
.sec-hd { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; }
.sec-line { flex: 1; height: 1px; background: linear-gradient(90deg, var(--green), transparent); }
.sec-line-r { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--green)); }
.sec-title { font-family: var(--font-d); font-size: 24px; letter-spacing: 3px; color: var(--text); white-space: nowrap; }
.sec-sub { font-family: var(--font-c); font-size: 12px; color: var(--text3); letter-spacing: 2px; text-transform: uppercase; }

/* FEATURES BAR */
.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: 4px; overflow: hidden; margin: 0 24px; }
.feat { background: var(--bg2); padding: 20px; display: flex; align-items: center; gap: 12px; }
.feat-icon { font-size: 22px; flex-shrink: 0; }
.feat-title { font-family: var(--font-c); font-size: 14px; font-weight: 700; color: var(--text); letter-spacing: 0.5px; }
.feat-sub { font-size: 12px; color: var(--text2); margin-top: 2px; font-weight: 400; }

/* PACKS */
.packs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
.pack {
  background: var(--card); border: 1px solid var(--border); border-radius: 6px;
  overflow: hidden; cursor: pointer; transition: all 0.25s; position: relative;
  animation: fadeUp 0.5s ease both;
}
.pack:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.12); }
.pack.sel { border-width: 2px; transform: translateY(-4px); }
.pack-img { width: 100%; height: 160px; object-fit: cover; filter: saturate(0.7) brightness(0.8); transition: all 0.3s; }
.pack:hover .pack-img, .pack.sel .pack-img { filter: saturate(1) brightness(1); }
.pack-img-wrap { position: relative; overflow: hidden; }
.pack-img-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 40%, var(--card) 100%); }
.pack-popular { position: absolute; top: 10px; right: 10px; padding: 3px 8px; font-family: var(--font-c); font-size: 10px; font-weight: 700; letter-spacing: 1px; border-radius: 2px; }
.pack-body { padding: 14px; }
.pack-rarity { font-family: var(--font-c); font-size: 10px; font-weight: 700; letter-spacing: 2px; margin-bottom: 6px; }
.pack-name { font-family: var(--font-c); font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text3); margin-bottom: 4px; }
.pack-cp { font-family: var(--font-d); font-size: 38px; line-height: 1; margin-bottom: 2px; }
.pack-cp span { font-family: var(--font-c); font-size: 14px; color: var(--text2); font-weight: 600; }
.pack-bonus { font-family: var(--font-c); font-size: 11px; font-weight: 700; margin-bottom: 10px; }
.pack-divider { height: 1px; background: var(--border); margin: 10px 0; }
.pack-old { font-size: 12px; color: var(--text3); text-decoration: line-through; margin-bottom: 2px; }
.pack-price { font-family: var(--font-d); font-size: 24px; line-height: 1; margin-bottom: 2px; }
.pack-usdt { font-family: var(--font-c); font-size: 11px; font-weight: 600; color: var(--usdt); }
.pack-btn { width: 100%; margin-top: 12px; padding: 9px; background: transparent; border: 1px solid var(--border2); border-radius: 3px; font-family: var(--font-c); font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: 1.5px; text-transform: uppercase; }

/* AUTH GATE */
.auth-gate {
  position: fixed; inset: 0; z-index: 500;
  background: rgba(0,0,0,0.9); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
  animation: fadeIn 0.3s ease;
}
.auth-modal {
  width: 100%; max-width: 420px;
  background: var(--card); border: 1px solid var(--border2); border-radius: 6px;
  overflow: hidden; animation: fadeUp 0.3s ease;
}
.auth-modal-hero {
  height: 140px; position: relative; overflow: hidden;
  background: url('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80') center/cover;
}
.auth-modal-hero-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.4), var(--card)); }
.auth-modal-hero-text { position: absolute; bottom: 14px; left: 20px; font-family: var(--font-d); font-size: 28px; letter-spacing: 3px; }
.auth-modal-hero-text em { color: var(--green); font-style: normal; }
.auth-body { padding: 24px; }
.auth-tabs { display: flex; gap: 0; margin-bottom: 22px; border: 1px solid var(--border); border-radius: 4px; overflow: hidden; }
.auth-tab { flex: 1; padding: 9px; text-align: center; font-family: var(--font-c); font-size: 13px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; transition: all 0.2s; color: var(--text2); background: transparent; border: none; }
.auth-tab.on { background: var(--green); color: #000; }
.inp-lbl { font-family: var(--font-c); font-size: 10px; font-weight: 700; color: var(--text3); letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 5px; display: block; }
.inp { width: 100%; padding: 10px 12px; background: var(--bg3); border: 1px solid var(--border); border-radius: 3px; color: var(--text); font-size: 13px; font-family: var(--font-b); font-weight: 500; margin-bottom: 12px; transition: border-color 0.2s; }
.inp:focus { outline: none; border-color: var(--green); }
.inp::placeholder { color: var(--text3); }
.auth-submit { width: 100%; padding: 12px; background: var(--green); border: none; border-radius: 3px; color: #000; font-family: var(--font-d); font-size: 16px; letter-spacing: 2px; cursor: pointer; transition: all 0.2s; margin-top: 4px; }
.auth-submit:hover { background: var(--green2); }
.auth-admin-link { text-align: center; margin-top: 14px; font-family: var(--font-c); font-size: 11px; color: var(--text3); letter-spacing: 0.5px; cursor: pointer; }
.auth-admin-link span { color: var(--red); cursor: pointer; font-weight: 700; }
.auth-admin-link span:hover { text-decoration: underline; }

/* ADMIN AUTH */
.aa-modal {
  width: 100%; max-width: 400px;
  background: #06030a; border: 1px solid rgba(255,45,85,0.25); border-radius: 6px;
  padding: 28px; position: relative; overflow: hidden;
  animation: fadeUp 0.3s ease;
}
.aa-modal::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg,transparent,var(--red),transparent); animation: shimmer 2s infinite; background-size: 200% 100%; }
.aa-warn { display: flex; align-items: center; gap: 7px; padding: 8px 12px; background: rgba(255,45,85,0.07); border: 1px solid rgba(255,45,85,0.2); border-radius: 3px; margin-bottom: 20px; }
.aa-warn-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--red); animation: pulse 1s infinite; flex-shrink: 0; }
.aa-warn-txt { font-family: var(--font-c); font-size: 10px; font-weight: 700; color: var(--red); letter-spacing: 1.5px; text-transform: uppercase; }
.aa-title { font-family: var(--font-d); font-size: 28px; letter-spacing: 3px; margin-bottom: 3px; }
.aa-title span { color: var(--red); }
.aa-sub { font-family: var(--font-c); font-size: 11px; color: #3a1525; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 22px; }
.aa-inp { width: 100%; padding: 10px 12px; background: rgba(255,45,85,0.04); border: 1px solid rgba(255,45,85,0.15); border-radius: 3px; color: var(--text); font-size: 13px; font-family: var(--font-b); margin-bottom: 10px; transition: border-color 0.2s; }
.aa-inp:focus { outline: none; border-color: var(--red); }
.aa-inp::placeholder { color: #2a0f18; }
.aa-btn { width: 100%; padding: 12px; background: var(--red); border: none; border-radius: 3px; color: #fff; font-family: var(--font-d); font-size: 16px; letter-spacing: 2px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 4px; }
.aa-btn:hover { background: #cc2244; }
.aa-err { font-family: var(--font-c); font-size: 11px; color: var(--red); text-align: center; margin-top: 8px; font-weight: 700; letter-spacing: 1px; }
.aa-back { text-align: center; margin-top: 16px; }
.aa-back span { font-family: var(--font-c); font-size: 11px; color: var(--red); cursor: pointer; font-weight: 700; letter-spacing: 1px; }

/* CHECKOUT MODAL */
.checkout-modal {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0,0,0,0.92); backdrop-filter: blur(10px);
  display: flex; align-items: center; justify-content: center; padding: 16px;
  animation: fadeIn 0.2s ease;
}
.checkout-box {
  width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto;
  background: var(--card); border: 1px solid var(--border2); border-radius: 6px;
  animation: fadeUp 0.3s ease;
}
.co-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.co-title { font-family: var(--font-d); font-size: 18px; letter-spacing: 2px; }
.co-close { width: 28px; height: 28px; background: var(--bg3); border: 1px solid var(--border); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text2); font-size: 14px; }
.co-close:hover { border-color: var(--red); color: var(--red); }
.co-body { padding: 20px; }
.co-steps { display: flex; gap: 0; margin-bottom: 20px; border: 1px solid var(--border); border-radius: 3px; overflow: hidden; }
.co-step { flex: 1; padding: 8px 4px; text-align: center; font-family: var(--font-c); font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--text3); border-right: 1px solid var(--border); transition: all 0.3s; }
.co-step:last-child { border-right: none; }
.co-step.done { color: var(--green); background: var(--green3); }
.co-step.curr { color: var(--amber); background: rgba(255,184,0,0.06); }
.co-step-n { font-family: var(--font-d); font-size: 14px; display: block; margin-bottom: 1px; }

/* METHOD CARDS */
.meth-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.meth { padding: 16px; background: var(--bg3); border: 1px solid var(--border); border-radius: 4px; cursor: pointer; transition: all 0.2s; text-align: center; }
.meth:hover { transform: translateY(-2px); }
.meth.sel-wave { border-color: var(--wave); background: rgba(29,196,100,0.06); }
.meth.sel-usdt { border-color: var(--usdt); background: rgba(38,161,123,0.06); }
.meth-icon { font-size: 26px; margin-bottom: 6px; }
.meth-name { font-family: var(--font-d); font-size: 16px; letter-spacing: 1px; }
.meth-sub { font-family: var(--font-c); font-size: 11px; font-weight: 600; margin-top: 3px; color: var(--text2); }
.meth-tag { display: inline-block; padding: 2px 8px; border-radius: 2px; font-family: var(--font-c); font-size: 9px; font-weight: 700; letter-spacing: 1px; margin-top: 6px; text-transform: uppercase; }

/* PAYMENT DETAIL */
.pay-detail-box { border-radius: 4px; padding: 16px; margin-bottom: 14px; }
.pay-info-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.copy-row { display: flex; align-items: center; justify-content: space-between; background: var(--bg); border: 1px solid rgba(0,255,136,0.2); border-radius: 3px; padding: 10px 14px; margin: 8px 0; }
.copy-val { font-family: var(--font-d); font-size: 18px; letter-spacing: 1px; }
.copy-btn { padding: 4px 10px; border-radius: 3px; font-family: var(--font-c); font-size: 10px; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: 1px; }
.amount-box { background: var(--bg); border: 1px solid rgba(0,255,136,0.25); border-radius: 3px; padding: 12px; text-align: center; margin: 10px 0; }
.amount-val { font-family: var(--font-d); font-size: 28px; }
.amount-sub { font-family: var(--font-c); font-size: 11px; color: var(--text3); margin-top: 3px; font-weight: 600; }
.warn-row { display: flex; gap: 8px; padding: 10px 12px; background: rgba(255,184,0,0.05); border: 1px solid rgba(255,184,0,0.2); border-radius: 3px; margin-top: 8px; }
.warn-txt { font-family: var(--font-c); font-size: 12px; color: var(--amber); font-weight: 600; line-height: 1.5; }
.timer-bar { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: rgba(255,45,85,0.05); border: 1px solid rgba(255,45,85,0.2); border-radius: 3px; margin-bottom: 12px; }
.timer-val { font-family: var(--font-d); font-size: 18px; color: var(--red); margin-left: auto; }
.ref-inp { width: 100%; padding: 12px 14px; background: var(--bg3); border: 1px solid var(--border2); border-radius: 3px; color: var(--text); font-family: var(--font-d); font-size: 14px; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10px; transition: border-color 0.2s; }
.ref-inp:focus { outline: none; border-color: var(--amber); }
.ref-inp::placeholder { font-family: var(--font-b); font-size: 12px; letter-spacing: 0.5px; text-transform: none; color: var(--text3); }
.submit-btn { width: 100%; padding: 13px; background: var(--green); border: none; border-radius: 3px; color: #000; font-family: var(--font-d); font-size: 17px; letter-spacing: 2px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
.submit-btn:hover { background: var(--green2); animation: recoil 0.3s; }
.submit-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.back-btn { width: 100%; padding: 10px; background: transparent; border: 1px solid var(--border); border-radius: 3px; color: var(--text2); font-family: var(--font-c); font-size: 13px; font-weight: 700; letter-spacing: 1px; cursor: pointer; margin-top: 8px; transition: all 0.2s; }
.back-btn:hover { border-color: var(--text2); color: var(--text); }

/* PENDING */
.pending-wrap { padding: 24px 20px; text-align: center; }
.pending-icon { width: 60px; height: 60px; clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%); background: rgba(255,184,0,0.08); border: 2px solid var(--amber); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }
.pend-title { font-family: var(--font-d); font-size: 26px; letter-spacing: 2px; color: var(--amber); margin-bottom: 8px; }
.pend-info { background: var(--bg3); border: 1px solid var(--border); border-radius: 4px; padding: 14px; text-align: left; margin-top: 14px; }
.pend-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 13px; font-weight: 500; }
.pend-row:last-child { border-bottom: none; }
.pend-label { color: var(--text2); font-family: var(--font-c); font-weight: 700; letter-spacing: 0.5px; }
.status-badge-pending { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; background: rgba(255,184,0,0.08); border: 1px solid rgba(255,184,0,0.25); border-radius: 2px; font-family: var(--font-c); font-size: 11px; font-weight: 700; color: var(--amber); letter-spacing: 1.5px; text-transform: uppercase; margin-top: 14px; }
.status-badge-pending::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--amber); animation: pulse 1s infinite; }

/* SUCCESS */
.success-wrap { padding: 24px 20px; text-align: center; }
.success-icon { width: 60px; height: 60px; clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%); background: var(--green3); border: 2px solid var(--green); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }
.success-icon svg { width: 24px; height: 24px; stroke: var(--green); fill: none; stroke-width: 2.5; }
.success-title { font-family: var(--font-d); font-size: 30px; letter-spacing: 3px; margin-bottom: 6px; }
.code-reveal { background: var(--bg3); border: 1px solid var(--green); border-radius: 4px; padding: 18px; margin: 16px 0; position: relative; overflow: hidden; }
.code-reveal::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg,transparent,rgba(0,255,136,0.05),transparent); animation: shimmer 2s infinite; background-size: 200% 100%; }
.code-lbl { font-family: var(--font-c); font-size: 10px; color: var(--text3); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 8px; font-weight: 700; }
.code-val { font-family: var(--font-d); font-size: 32px; letter-spacing: 5px; color: var(--green); }
.code-hint { font-family: var(--font-c); font-size: 11px; color: var(--text3); margin-top: 6px; font-weight: 600; }
.explosion-ring { position: fixed; top: 50%; left: 50%; width: 200px; height: 200px; border: 3px solid var(--green); border-radius: 50%; animation: explosion 0.7s ease forwards; pointer-events: none; z-index: 999; }

/* PROFILE */
.profile-wrap { padding: 24px; min-height: calc(100vh - 58px); }
.profile-layout { display: grid; grid-template-columns: 240px 1fr; gap: 16px; }
@media(max-width:700px){.profile-layout{grid-template-columns:1fr;} .packs-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));} .meth-grid{grid-template-columns:1fr;}}
.profile-card { background: var(--card); border: 1px solid var(--border); border-radius: 6px; overflow: hidden; height: fit-content; }
.profile-card-hero { height: 120px; position: relative; background: url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80') center/cover; }
.profile-card-hero-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent, var(--card)); }
.profile-card-body { padding: 0 20px 20px; position: relative; }
.profile-avatar { width: 64px; height: 64px; clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%); background: var(--green3); border: 3px solid var(--green); display: flex; align-items: center; justify-content: center; font-family: var(--font-d); font-size: 26px; color: var(--green); margin: -32px auto 12px; position: relative; z-index: 1; }
.profile-name { font-family: var(--font-d); font-size: 22px; letter-spacing: 1px; text-align: center; }
.profile-tag { font-family: var(--font-c); font-size: 10px; color: var(--green); font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin-top: 3px; text-align: center; }
.p-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 14px; }
.pst { background: var(--bg3); border-radius: 3px; padding: 10px; text-align: center; }
.pst-n { font-family: var(--font-d); font-size: 24px; color: var(--green); }
.pst-l { font-family: var(--font-c); font-size: 9px; color: var(--text3); letter-spacing: 1.5px; text-transform: uppercase; margin-top: 2px; font-weight: 700; }
.orders-panel { background: var(--card); border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
.op-hd { padding: 14px 18px; border-bottom: 1px solid var(--border); font-family: var(--font-d); font-size: 16px; letter-spacing: 2px; display: flex; align-items: center; gap: 8px; }
.op-hd::before { content: ''; width: 3px; height: 16px; background: var(--green); border-radius: 1px; }
.order-row { display: grid; grid-template-columns: 75px 1fr 70px 85px 80px 95px; gap: 10px; align-items: center; padding: 12px 18px; border-bottom: 1px solid var(--border); font-size: 12px; font-weight: 500; transition: background 0.15s; }
.order-row:last-child { border-bottom: none; }
.order-row:hover { background: rgba(255,255,255,0.02); }
.oid { font-family: var(--font-d); font-size: 12px; color: var(--green); }
.sbadge { padding: 3px 8px; border-radius: 2px; font-family: var(--font-c); font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
.sb-d { background: rgba(0,255,136,0.1); color: var(--green); }
.sb-p { background: rgba(255,184,0,0.1); color: var(--amber); }
.code-chip { font-family: var(--font-d); font-size: 11px; color: var(--green); letter-spacing: 1px; }

/* ADMIN */
.admin-layout { display: grid; grid-template-columns: 190px 1fr; min-height: calc(100vh - 58px); }
.admin-side { background: var(--bg2); border-right: 1px solid var(--border); padding: 16px 10px; }
.aside-sec { font-family: var(--font-c); font-size: 9px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--text3); padding: 0 8px; margin: 14px 0 6px; }
.aside-sec:first-child { margin-top: 0; }
.aside-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 3px; font-family: var(--font-c); font-size: 12px; font-weight: 700; color: var(--text2); cursor: pointer; transition: all 0.15s; margin-bottom: 1px; letter-spacing: 0.5px; }
.aside-item:hover { background: rgba(255,255,255,0.04); color: var(--text); }
.aside-item.on { background: var(--green3); color: var(--green); }
.aside-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0.6; flex-shrink: 0; }
.admin-main { padding: 22px; overflow-y: auto; }
.metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px,1fr)); gap: 10px; margin-bottom: 20px; }
.metric { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 14px; position: relative; overflow: hidden; }
.metric-lbl { font-family: var(--font-c); font-size: 10px; font-weight: 700; letter-spacing: 1px; color: var(--text3); margin-bottom: 6px; text-transform: uppercase; }
.metric-val { font-family: var(--font-d); font-size: 28px; line-height: 1; }
.metric-chg { font-family: var(--font-c); font-size: 11px; font-weight: 700; margin-top: 3px; }
.atable { background: var(--card); border: 1px solid var(--border); border-radius: 4px; overflow: hidden; }
.ath { display: grid; gap: 10px; padding: 10px 16px; background: var(--bg3); border-bottom: 1px solid var(--border); font-family: var(--font-c); font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text3); }
.atr { display: grid; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border); font-size: 12px; align-items: center; font-weight: 500; transition: background 0.15s; }
.atr:last-child { border-bottom: none; }
.atr:hover { background: rgba(255,255,255,0.02); }
.confirm-btn { padding: 5px 10px; background: var(--green3); border: 1px solid var(--green); border-radius: 3px; color: var(--green); font-family: var(--font-c); font-size: 10px; font-weight: 700; cursor: pointer; letter-spacing: 0.5px; transition: all 0.15s; }
.confirm-btn:hover { background: rgba(0,255,136,0.2); }
.del-btn { padding: 5px 8px; background: rgba(255,45,85,0.08); border: 1px solid rgba(255,45,85,0.25); border-radius: 3px; color: var(--red); font-family: var(--font-c); font-size: 10px; font-weight: 700; cursor: pointer; transition: all 0.15s; }
.del-btn:hover { background: rgba(255,45,85,0.18); }

/* CHAT */
.chat-wrap { position: fixed; bottom: 20px; right: 20px; z-index: 400; }
.chat-toggle { width: 50px; height: 50px; background: var(--green); clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%); display: flex; align-items: center; justify-content: center; cursor: pointer; border: none; animation: float 3s ease-in-out infinite; transition: all 0.2s; }
.chat-toggle:hover { background: var(--green2); transform: scale(1.1) !important; }
.chat-toggle svg { width: 20px; height: 20px; fill: #000; }
.chat-win { position: absolute; bottom: 62px; right: 0; width: 300px; background: var(--card); border: 1px solid var(--border2); border-radius: 6px; overflow: hidden; box-shadow: 0 8px 40px rgba(0,0,0,0.5), 0 0 40px rgba(0,255,136,0.04); animation: fadeUp 0.2s ease; }
.chat-hd { padding: 12px 14px; background: var(--bg3); border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 8px; }
.chat-pulse { width: 7px; height: 7px; border-radius: 50%; background: var(--green); animation: pulse 1.5s infinite; }
.chat-name { font-family: var(--font-d); font-size: 14px; letter-spacing: 1px; }
.chat-status { font-family: var(--font-c); font-size: 10px; color: var(--green); font-weight: 700; letter-spacing: 1px; }
.chat-msgs { height: 220px; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 7px; }
.cmsg { max-width: 88%; padding: 7px 10px; font-size: 12px; line-height: 1.5; white-space: pre-line; font-weight: 500; border-radius: 10px; }
.cmsg.bot { background: var(--bg3); color: var(--text2); border-bottom-left-radius: 3px; align-self: flex-start; border-left: 2px solid var(--green); }
.cmsg.user { background: var(--green); color: #000; border-bottom-right-radius: 3px; align-self: flex-end; font-weight: 700; }
.chat-input-row { display: flex; gap: 6px; padding: 8px 10px; border-top: 1px solid var(--border); }
.chat-inp { flex: 1; padding: 6px 8px; background: var(--bg3); border: 1px solid var(--border); border-radius: 3px; color: var(--text); font-size: 12px; font-family: var(--font-b); }
.chat-inp:focus { outline: none; border-color: var(--green); }
.chat-send { padding: 6px 10px; background: var(--green); border: none; border-radius: 3px; color: #000; font-family: var(--font-d); font-size: 12px; font-weight: 700; cursor: pointer; letter-spacing: 1px; }

/* SOCIAL */
.social-bar { display: flex; justify-content: center; gap: 8px; padding: 14px 20px; background: var(--bg2); border-top: 1px solid var(--border); flex-wrap: wrap; }
.slink { display: flex; align-items: center; gap: 5px; padding: 7px 14px; background: var(--card); border: 1px solid var(--border); border-radius: 3px; font-family: var(--font-c); font-size: 11px; font-weight: 700; color: var(--text2); cursor: pointer; transition: all 0.2s; letter-spacing: 0.5px; text-transform: uppercase; }
.footer { padding: 20px 24px; border-top: 1px solid var(--border); text-align: center; font-family: var(--font-c); font-size: 11px; color: var(--text3); letter-spacing: 1px; }
`;

/* ─── PARTICLES ─── */
function Particles() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const pts = Array.from({ length: 50 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.2 + 0.3, a: Math.random() * Math.PI * 2,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a += 0.004;
        if (p.x < 0 || p.x > c.width) p.vx *= -1;
        if (p.y < 0 || p.y > c.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,255,136,${0.08 + Math.sin(p.a) * 0.04})`; ctx.fill();
      });
      pts.forEach((p, i) => pts.slice(i + 1).forEach(q => {
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 110) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(0,255,136,${(1 - d / 110) * 0.05})`; ctx.lineWidth = 0.5; ctx.stroke();
        }
      }));
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} id="ptx" />;
}

/* ─── KILL FEED ─── */
function KillFeed() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setItems(prev => [...prev.slice(-3), { id: Date.now(), text: KILL_FEED[i % KILL_FEED.length] }]);
      i++;
    }, 3800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="killfeed">
      {items.map(it => <div key={it.id} className="kf">⚡ {it.text}</div>)}
    </div>
  );
}

/* ─── MAIN APP ─── */
export default function BuyStation() {
  /* AUTH STATE */
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [adminErr, setAdminErr] = useState("");

  /* NAV */
  const [page, setPage] = useState("home");
  const [adminPage, setAdminPage] = useState("dashboard");

  /* SHOP */
  const [packPrices, setPackPrices] = useState(Object.fromEntries(PACKS.map(p => [p.id, p.price])));
  const [stock, setStock] = useState(CODES_STOCK);
  const [orders, setOrders] = useState([
    { id:"BS-0001", user:"Shadow#4521", email:"shadow@test.com", pack:"Operator", cp:1100, amount:2800, method:"wave", ref:"W-8821-XXX", status:"delivered", date:"2026-05-08", code:"XK9P-3MWQ" },
    { id:"BS-0002", user:"Ghost_Tg#77", email:"ghost@test.com", pack:"Ghost", cp:2400, amount:5500, method:"usdt", ref:"abc123def456", status:"delivered", date:"2026-05-09", code:"ZR2L-8NYT" },
    { id:"BS-0003", user:"WarKing#12", email:"war@test.com", pack:"Legendary", cp:5000, amount:10500, method:"wave", ref:"W-4491-YYY", status:"pending", date:"2026-05-09", code:null },
  ]);
  const [bannedUsers, setBannedUsers] = useState([]);

  /* CHECKOUT */
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPack, setSelectedPack] = useState(null);
  const [coStep, setCoStep] = useState(1);
  const [payMethod, setPayMethod] = useState(null);
  const [txRef, setTxRef] = useState("");
  const [timer, setTimer] = useState(900);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [coState, setCoState] = useState("checkout"); // checkout | pending | success
  const [showExplosion, setShowExplosion] = useState(false);
  const [copied, setCopied] = useState("");

  /* CHAT */
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsgs, setChatMsgs] = useState([{ from: "bot", text: "Yo soldat ! BuyStation 24/7. Comment je t'aide ?" }]);
  const [chatIn, setChatIn] = useState("");
  const chatEnd = useRef();

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMsgs, chatOpen]);

  /* TIMER */
  useEffect(() => {
    if (coStep !== 3 || !checkoutOpen) return;
    if (timer <= 0) { setCoStep(1); setTimer(900); return; }
    const t = setTimeout(() => setTimer(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [coStep, timer, checkoutOpen]);

  const formatTimer = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  /* COPY */
  const copyText = (text, key) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key); setTimeout(() => setCopied(""), 2000);
  };

  /* OPEN CHECKOUT — require auth */
  const openCheckout = (pack) => {
    if (!user) { setShowAuthGate(true); return; }
    setSelectedPack(pack);
    setCoStep(1); setPayMethod(null); setTxRef(""); setTimer(900);
    setCoState("checkout"); setCheckoutOpen(true);
  };

  /* SUBMIT ORDER */
  const submitOrder = () => {
    if (!txRef.trim() || txRef.length < 5) return;
    const price = packPrices[selectedPack.id] || selectedPack.price;
    const o = {
      id: genOrderId(orders.length + 1),
      user: user.name, email: user.email,
      pack: selectedPack.label, cp: selectedPack.cp,
      amount: price, method: payMethod, ref: txRef.toUpperCase(),
      status: "pending", date: new Date().toISOString().split("T")[0], code: null,
    };
    setOrders(prev => [o, ...prev]);
    setCurrentOrder(o);
    setCoState("pending");
    /* WhatsApp notification to admin */
    const msg = `🔔 NOUVELLE COMMANDE BuyStation\n\nID: ${o.id}\nClient: ${o.user}\nPack: ${o.pack} (${o.cp.toLocaleString()} CP)\nMontant: ${o.amount.toLocaleString()} FCFA\nMéthode: ${o.method === "wave" ? "Wave" : "USDT TRC20"}\nRéférence: ${o.ref}\n\n✅ Vérifier et confirmer dans le dashboard admin.`;
    setTimeout(() => sendWhatsAppNotif(WA_SUPPORT, msg), 500);
  };

  /* ADMIN CONFIRM */
  const adminConfirm = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const codes = stock[order.cp] || [];
    if (!codes.length) { alert("Stock épuisé pour ce pack !"); return; }
    const code = codes[0];
    setStock(prev => ({ ...prev, [order.cp]: codes.slice(1) }));
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: "delivered", code } : o));
    if (currentOrder?.id === orderId) {
      setCurrentOrder(prev => ({ ...prev, status: "delivered", code }));
      setCoState("success");
      setShowExplosion(true);
      setTimeout(() => setShowExplosion(false), 800);
    }
  };

  /* AUTH HANDLERS */
  const handleUserAuth = () => {
    if (authTab === "login") {
      if (authEmail && authPass) {
        setUser({ name: authName || authEmail.split("@")[0], email: authEmail, role: "user" });
        setShowAuthGate(false);
        if (selectedPack) setCheckoutOpen(true);
      }
    } else {
      if (authName && authEmail && authPass) {
        setUser({ name: authName, email: authEmail, role: "user" });
        setShowAuthGate(false);
        if (selectedPack) setCheckoutOpen(true);
      }
    }
  };

  const handleAdminAuth = () => {
    setAdminErr("");
    if (adminEmail === "admin@buystation.com" && adminPass === "admin123" && adminKey === "BS-SECRET") {
      setUser({ name: "Admin", email: adminEmail, role: "admin" });
      setIsAdmin(true); setShowAdminAuth(false); setPage("admin");
    } else { setAdminErr("ACCÈS REFUSÉ — Identifiants incorrects"); }
  };

  const logout = () => { setUser(null); setIsAdmin(false); setPage("home"); };

  const sendChat = () => {
    if (!chatIn.trim()) return;
    setChatMsgs(p => [...p, { from: "user", text: chatIn }, { from: "bot", text: getBotReply(chatIn) }]);
    setChatIn("");
  };

  const pendingOrders = orders.filter(o => o.status === "pending");
  const totalRevenue = orders.filter(o => o.status === "delivered").reduce((a, o) => a + o.amount, 0);
  const totalStock = Object.values(stock).reduce((a, b) => a + b.length, 0);

  return (
    <>
      <style>{CSS}</style>
      <Particles />
      <div className="scanlines" />
      <KillFeed />
      {showExplosion && <div className="explosion-ring" />}

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* ═══ NAV ═══ */}
        <nav className="nav">
          <div className="logo" onClick={() => setPage("home")}>
            <div className="logo-mark">
              <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
            </div>
            <span className="logo-text">BUY<em>STATION</em></span>
          </div>

          {!isAdmin && (
            <div className="nav-mid">
              <button className={`ntab ${page === "home" ? "on" : ""}`} onClick={() => setPage("home")}>ACCUEIL</button>
              <button className={`ntab ${page === "store" ? "on" : ""}`} onClick={() => setPage("store")}>BOUTIQUE</button>
              {user && <button className={`ntab ${page === "profile" ? "on" : ""}`} onClick={() => setPage("profile")}>MON COMPTE</button>}
            </div>
          )}
          {isAdmin && (
            <div className="nav-mid">
              <span className="admin-pill">⚡ ADMIN</span>
              <button className="ntab on" style={{ marginLeft: 8 }}>CONTROL PANEL</button>
            </div>
          )}

          <div className="nav-r">
            {!user ? (
              <>
                <button className="nbtn nbtn-ghost" onClick={() => { setAuthTab("login"); setShowAuthGate(true); }}>CONNEXION</button>
                <button className="nbtn nbtn-solid" onClick={() => { setAuthTab("register"); setShowAuthGate(true); }}>S'INSCRIRE</button>
              </>
            ) : (
              <>
                {pendingOrders.length > 0 && isAdmin && (
                  <div className="notif-dot" data-count={pendingOrders.length} onClick={() => { setPage("admin"); setAdminPage("pending"); }} style={{ cursor: "pointer" }}>
                    <div className="nav-avatar" style={{ background: "rgba(255,184,0,0.1)", borderColor: "var(--amber)", color: "var(--amber)" }}>🔔</div>
                  </div>
                )}
                <div className="nav-avatar" onClick={() => setPage(isAdmin ? "admin" : "profile")}>{user.name[0].toUpperCase()}</div>
                <span style={{ fontSize: 12, color: "var(--text2)", fontWeight: 700, fontFamily: "var(--font-c)", letterSpacing: "0.5px" }}>{user.name.toUpperCase()}</span>
                <button className="nbtn nbtn-ghost" style={{ fontSize: 11, padding: "5px 10px" }} onClick={logout}>DÉCO</button>
              </>
            )}
          </div>
        </nav>

        {/* ═══ HOME PAGE ═══ */}
        {page === "home" && (
          <>
            {/* HERO */}
            <div className="hero">
              <div className="hero-bg" />
              <div className="hero-img" />
              <div className="hero-overlay" />
              <div className="hero-grid" />
              <div className="hero-scanline" />
              <div className="hero-content">
                <div className="hero-tag">SYSTÈME OPÉRATIONNEL — STOCK DISPONIBLE</div>
                <h1 className="hero-h1">
                  <span className="g">CP</span> WARZONE<br />
                  <span style={{ fontSize: "0.55em", letterSpacing: 6 }}>LIVRAISON <span className="r">INSTANTANÉE</span></span>
                </h1>
                <p className="hero-sub">
                  Achète tes CoD Points en toute sécurité. Paiement Wave ou USDT TRC20.
                  Code livré automatiquement en moins de 2 minutes.
                </p>
                <div className="hero-ctas">
                  <button className="hero-btn-primary" onClick={() => setPage("store")}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                    ACCÉDER À LA BOUTIQUE
                  </button>
                  {!user && (
                    <button className="hero-btn-ghost" onClick={() => { setAuthTab("register"); setShowAuthGate(true); }}>
                      CRÉER UN COMPTE
                    </button>
                  )}
                </div>
                <div className="hero-pay-badges">
                  <span className="pay-badge" style={{ background: "rgba(29,196,100,0.1)", border: "1px solid rgba(29,196,100,0.3)", color: "var(--wave)" }}>📱 WAVE</span>
                  <span className="pay-badge" style={{ background: "rgba(38,161,123,0.1)", border: "1px solid rgba(38,161,123,0.3)", color: "var(--usdt)" }}>🔐 USDT TRC20</span>
                  <span className="pay-badge" style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.25)", color: "var(--green)" }}>⚡ AUTO</span>
                  <span className="pay-badge" style={{ background: "rgba(0,170,255,0.08)", border: "1px solid rgba(0,170,255,0.25)", color: "var(--blue)" }}>🌍 INTERNATIONAL</span>
                </div>
                <div className="hero-stats">
                  <div className="hstat"><div className="hstat-n">2.4K+</div><div className="hstat-l">Commandes</div></div>
                  <div className="hstat"><div className="hstat-n">100%</div><div className="hstat-l">Auto</div></div>
                  <div className="hstat"><div className="hstat-n">&lt;2min</div><div className="hstat-l">Livraison</div></div>
                  <div className="hstat"><div className="hstat-n">24/7</div><div className="hstat-l">Support</div></div>
                </div>
              </div>
            </div>

            {/* FEATURES */}
            <div className="features">
              {[
                { icon: "⚡", title: "Livraison instantanée", sub: "Code CP en moins de 2 min" },
                { icon: "📱", title: "Paiement Wave", sub: "+228 70 78 31 67" },
                { icon: "🔐", title: "USDT TRC20", sub: "Crypto international" },
                { icon: "🎮", title: "5 packs disponibles", sub: "500 à 10 000 CP" },
                { icon: "🛡️", title: "100% sécurisé", sub: "Livraison garantie" },
                { icon: "💬", title: "Support 24/7", sub: "Bot + WhatsApp" },
              ].map((f, i) => (
                <div key={i} className="feat">
                  <span className="feat-icon">{f.icon}</span>
                  <div><div className="feat-title">{f.title}</div><div className="feat-sub">{f.sub}</div></div>
                </div>
              ))}
            </div>

            {/* PREVIEW PACKS */}
            <div className="section">
              <div className="sec-hd">
                <div className="sec-line" />
                <span className="sec-title">PACKS CP</span>
                <span className="sec-sub">// CHOISIR TON ARSENAL</span>
                <div className="sec-line-r" />
              </div>
              <div className="packs-grid">
                {PACKS.slice(0, 4).map((p, i) => {
                  const price = packPrices[p.id] || p.price;
                  return (
                    <div key={p.id} className="pack" style={{ animationDelay: `${i * 0.08}s` }} onClick={() => openCheckout(p)}>
                      <div className="pack-img-wrap">
                        <img src={p.img} alt={p.label} className="pack-img" loading="lazy" />
                        <div className="pack-img-overlay" />
                        {p.popular && <div className="pack-popular" style={{ background: p.color + "22", color: p.color, border: `1px solid ${p.color}44` }}>TOP VENTE</div>}
                      </div>
                      <div className="pack-body">
                        <div className="pack-rarity" style={{ color: p.color }}>{p.rarity}</div>
                        <div className="pack-name">{p.label}</div>
                        <div className="pack-cp" style={{ color: p.color }}>{p.cp.toLocaleString()}<span> CP</span></div>
                        {p.bonus && <div className="pack-bonus" style={{ color: p.color }}>{p.bonus}</div>}
                        <div className="pack-divider" />
                        {p.old && <div className="pack-old">{p.old.toLocaleString()} FCFA</div>}
                        <div className="pack-price" style={{ color: p.color }}>{price.toLocaleString()} FCFA</div>
                        <div className="pack-usdt">≈ {FCFA_TO_USDT(price)} USDT</div>
                        <button className="pack-btn" style={{ borderColor: p.color + "44", color: p.color }}>ACHETER MAINTENANT</button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign: "center", marginTop: 20 }}>
                <button className="nbtn nbtn-ghost" onClick={() => setPage("store")} style={{ padding: "10px 28px", fontSize: 13, letterSpacing: 1.5 }}>VOIR TOUS LES PACKS →</button>
              </div>
            </div>

            {/* SOCIAL + FOOTER */}
            <div className="social-bar">
              {[{ n: "TikTok", c: "#ff2d55" }, { n: "Facebook", c: "#1877f2" }, { n: "WhatsApp", c: "#25d366" }, { n: "Telegram", c: "#2aabee" }, { n: "Instagram", c: "#e1306c" }].map(s => (
                <div key={s.n} className="slink"
                  onMouseEnter={e => { e.currentTarget.style.color = s.c; e.currentTarget.style.borderColor = s.c; }}
                  onMouseLeave={e => { e.currentTarget.style.color = ""; e.currentTarget.style.borderColor = ""; }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.c, display: "inline-block" }} />
                  {s.n}
                </div>
              ))}
            </div>
            <div className="footer">© 2026 BUYSTATION — Tous droits réservés · Contact : +228 70 78 31 67</div>
          </>
        )}

        {/* ═══ STORE PAGE ═══ */}
        {page === "store" && (
          <>
            <div className="section">
              <div className="sec-hd">
                <div className="sec-line" />
                <span className="sec-title">TOUS LES PACKS CP</span>
                <span className="sec-sub">// WARZONE · COD</span>
                <div className="sec-line-r" />
              </div>
              <div className="packs-grid">
                {PACKS.map((p, i) => {
                  const price = packPrices[p.id] || p.price;
                  return (
                    <div key={p.id} className="pack" style={{ animationDelay: `${i * 0.07}s` }} onClick={() => openCheckout(p)}>
                      <div className="pack-img-wrap">
                        <img src={p.img} alt={p.label} className="pack-img" loading="lazy" />
                        <div className="pack-img-overlay" />
                        {p.popular && <div className="pack-popular" style={{ background: p.color + "22", color: p.color, border: `1px solid ${p.color}44` }}>TOP VENTE</div>}
                      </div>
                      <div className="pack-body">
                        <div className="pack-rarity" style={{ color: p.color }}>{p.rarity}</div>
                        <div className="pack-name">{p.label}</div>
                        <div className="pack-cp" style={{ color: p.color }}>{p.cp.toLocaleString()}<span> CP</span></div>
                        {p.bonus && <div className="pack-bonus" style={{ color: p.color }}>{p.bonus}</div>}
                        <div className="pack-divider" />
                        {p.old && <div className="pack-old">{p.old.toLocaleString()} FCFA</div>}
                        <div className="pack-price" style={{ color: p.color }}>{price.toLocaleString()} FCFA</div>
                        <div className="pack-usdt">≈ {FCFA_TO_USDT(price)} USDT</div>
                        <button className="pack-btn" style={{ borderColor: p.color + "44", color: p.color }}>ACHETER</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="social-bar">
              {[{ n: "TikTok", c: "#ff2d55" }, { n: "Facebook", c: "#1877f2" }, { n: "WhatsApp", c: "#25d366" }, { n: "Telegram", c: "#2aabee" }].map(s => (
                <div key={s.n} className="slink"
                  onMouseEnter={e => { e.currentTarget.style.color = s.c; e.currentTarget.style.borderColor = s.c; }}
                  onMouseLeave={e => { e.currentTarget.style.color = ""; e.currentTarget.style.borderColor = ""; }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.c, display: "inline-block" }} />
                  {s.n}
                </div>
              ))}
            </div>
          </>
        )}

        {/* ═══ PROFILE ═══ */}
        {page === "profile" && user && !isAdmin && (
          <div className="profile-wrap">
            <div className="profile-layout">
              <div>
                <div className="profile-card">
                  <div className="profile-card-hero"><div className="profile-card-hero-overlay" /></div>
                  <div className="profile-card-body">
                    <div className="profile-avatar">{user.name[0].toUpperCase()}</div>
                    <div className="profile-name">{user.name.toUpperCase()}</div>
                    <div className="profile-tag">GAMER · BUYSTATION</div>
                    <div className="p-stats">
                      <div className="pst">
                        <div className="pst-n">{orders.filter(o => o.user === user.name).length}</div>
                        <div className="pst-l">Commandes</div>
                      </div>
                      <div className="pst">
                        <div className="pst-n">{(orders.filter(o => o.user === user.name).reduce((a, o) => a + o.cp, 0) / 1000).toFixed(1)}K</div>
                        <div className="pst-l">CP achetés</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="orders-panel">
                <div className="op-hd">MES COMMANDES</div>
                {orders.filter(o => o.user === user.name).length === 0 ? (
                  <div style={{ padding: "32px", textAlign: "center", color: "var(--text3)", fontFamily: "var(--font-c)", fontSize: 14, letterSpacing: 1 }}>
                    Aucune commande pour l'instant<br />
                    <button className="nbtn nbtn-solid" style={{ marginTop: 14, padding: "8px 20px" }} onClick={() => setPage("store")}>ALLER À LA BOUTIQUE</button>
                  </div>
                ) : orders.filter(o => o.user === user.name).map(o => (
                  <div key={o.id} className="order-row">
                    <span className="oid">{o.id}</span>
                    <span style={{ color: "var(--text)", fontWeight: 600 }}>{o.pack}</span>
                    <span style={{ color: "var(--text2)" }}>{o.cp.toLocaleString()} CP</span>
                    <span style={{ fontWeight: 700 }}>{o.amount.toLocaleString()} F</span>
                    <span className={`sbadge ${o.status === "delivered" ? "sb-d" : "sb-p"}`}>{o.status === "delivered" ? "LIVRÉ" : "EN ATTENTE"}</span>
                    <span className="code-chip">{o.code || "—"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ ADMIN ═══ */}
        {page === "admin" && isAdmin && (
          <div className="admin-layout">
            <div className="admin-side">
              <div className="aside-sec">Principal</div>
              {[
                { id: "dashboard", label: "Dashboard" },
                { id: "pending", label: `En attente (${pendingOrders.length})` },
                { id: "orders", label: "Commandes" },
                { id: "stock", label: "Stock codes" },
                { id: "prices", label: "Modifier prix" },
                { id: "users", label: "Clients" },
              ].map(it => (
                <div key={it.id} className={`aside-item ${adminPage === it.id ? "on" : ""}`} onClick={() => setAdminPage(it.id)}>
                  <span className="aside-dot" />{it.label}
                </div>
              ))}
              <div className="aside-sec">Réseaux</div>
              {["TikTok", "Facebook", "WhatsApp", "Telegram"].map(s => (
                <div key={s} className="aside-item"><span className="aside-dot" />{s}</div>
              ))}
              <div className="aside-sec">Système</div>
              <div className="aside-item" style={{ color: "var(--red)" }} onClick={logout}>
                <span className="aside-dot" style={{ background: "var(--red)" }} />Déconnexion
              </div>
            </div>

            <div className="admin-main">
              {adminPage === "dashboard" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">DASHBOARD</span><div className="sec-line-r" /></div>
                  <div className="metrics">
                    {[
                      { label: "Revenus", val: `${totalRevenue.toLocaleString()} F`, chg: "FCFA confirmés", c: "var(--green)" },
                      { label: "Commandes", val: orders.length, chg: `${pendingOrders.length} en attente`, c: "var(--blue)" },
                      { label: "En attente", val: pendingOrders.length, chg: "À confirmer", c: "var(--amber)" },
                      { label: "Stock codes", val: totalStock, chg: `${PACKS.length} packs actifs`, c: "var(--purple)" },
                      { label: "Livrées", val: orders.filter(o => o.status === "delivered").length, chg: "100% auto", c: "var(--green)" },
                    ].map((m, i) => (
                      <div key={i} className="metric">
                        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: m.c, opacity: 0.6 }} />
                        <div className="metric-lbl">{m.label}</div>
                        <div className="metric-val" style={{ color: m.c }}>{m.val}</div>
                        <div className="metric-chg" style={{ color: m.c }}>{m.chg}</div>
                      </div>
                    ))}
                  </div>
                  {pendingOrders.length > 0 && (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, marginTop: 8 }}>
                        <span style={{ fontFamily: "var(--font-d)", fontSize: 16, letterSpacing: 2, color: "var(--amber)" }}>⚠ PAIEMENTS À CONFIRMER</span>
                        <span style={{ padding: "2px 8px", background: "rgba(255,184,0,0.1)", border: "1px solid rgba(255,184,0,0.3)", borderRadius: 2, fontSize: 11, fontWeight: 700, color: "var(--amber)", fontFamily: "var(--font-c)" }}>{pendingOrders.length}</span>
                      </div>
                      <div className="atable">
                        <div className="ath" style={{ gridTemplateColumns: "70px 1fr 80px 90px 100px 110px 100px" }}>
                          <span>ID</span><span>Client</span><span>CP</span><span>Montant</span><span>Méthode</span><span>Référence</span><span>Action</span>
                        </div>
                        {pendingOrders.map(o => (
                          <div key={o.id} className="atr" style={{ gridTemplateColumns: "70px 1fr 80px 90px 100px 110px 100px", background: "rgba(255,184,0,0.02)" }}>
                            <span className="oid">{o.id}</span>
                            <span style={{ color: "var(--text)", fontWeight: 600 }}>{o.user}</span>
                            <span style={{ color: "var(--text2)" }}>{o.cp.toLocaleString()}</span>
                            <span style={{ fontWeight: 700 }}>{o.amount.toLocaleString()} F</span>
                            <span style={{ fontFamily: "var(--font-c)", fontWeight: 700, color: o.method === "wave" ? "var(--wave)" : "var(--usdt)" }}>
                              {o.method === "wave" ? "📱 Wave" : "🔐 USDT"}
                            </span>
                            <span style={{ fontFamily: "var(--font-d)", fontSize: 11, color: "var(--amber)", letterSpacing: 1 }}>{o.ref}</span>
                            <button className="confirm-btn" onClick={() => adminConfirm(o.id)}>✓ CONFIRMER</button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {adminPage === "pending" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">EN ATTENTE</span><div className="sec-line-r" /></div>
                  {pendingOrders.length === 0 ? (
                    <div style={{ textAlign: "center", padding: 40, color: "var(--text3)", fontFamily: "var(--font-c)", fontSize: 14 }}>✓ Aucune commande en attente</div>
                  ) : (
                    <div className="atable">
                      <div className="ath" style={{ gridTemplateColumns: "70px 1fr 80px 90px 100px 1fr 100px" }}>
                        <span>ID</span><span>Client</span><span>CP</span><span>Montant</span><span>Méthode</span><span>Référence TX</span><span>Action</span>
                      </div>
                      {pendingOrders.map(o => (
                        <div key={o.id} className="atr" style={{ gridTemplateColumns: "70px 1fr 80px 90px 100px 1fr 100px" }}>
                          <span className="oid">{o.id}</span>
                          <span style={{ color: "var(--text)", fontWeight: 600 }}>{o.user}</span>
                          <span>{o.cp.toLocaleString()}</span>
                          <span style={{ fontWeight: 700 }}>{o.amount.toLocaleString()} F</span>
                          <span style={{ fontFamily: "var(--font-c)", fontWeight: 700, color: o.method === "wave" ? "var(--wave)" : "var(--usdt)" }}>
                            {o.method === "wave" ? "📱 Wave" : "🔐 USDT"}
                          </span>
                          <span style={{ fontFamily: "var(--font-d)", fontSize: 11, color: "var(--amber)", letterSpacing: 1, wordBreak: "break-all" }}>{o.ref}</span>
                          <button className="confirm-btn" onClick={() => adminConfirm(o.id)}>✓ LIVRER</button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {adminPage === "orders" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">TOUTES LES COMMANDES</span><div className="sec-line-r" /></div>
                  <div className="atable">
                    <div className="ath" style={{ gridTemplateColumns: "70px 1fr 70px 80px 90px 70px 90px" }}>
                      <span>ID</span><span>Client</span><span>CP</span><span>Montant</span><span>Méthode</span><span>Statut</span><span>Code</span>
                    </div>
                    {orders.map(o => (
                      <div key={o.id} className="atr" style={{ gridTemplateColumns: "70px 1fr 70px 80px 90px 70px 90px" }}>
                        <span className="oid">{o.id}</span>
                        <span style={{ color: "var(--text)", fontWeight: 600 }}>{o.user}</span>
                        <span style={{ color: "var(--text2)" }}>{o.cp.toLocaleString()}</span>
                        <span style={{ fontWeight: 700 }}>{o.amount.toLocaleString()} F</span>
                        <span style={{ fontFamily: "var(--font-c)", fontWeight: 700, fontSize: 11, color: o.method === "wave" ? "var(--wave)" : "var(--usdt)" }}>
                          {o.method === "wave" ? "📱 Wave" : "🔐 USDT"}
                        </span>
                        <span className={`sbadge ${o.status === "delivered" ? "sb-d" : "sb-p"}`}>{o.status === "delivered" ? "LIVRÉ" : "ATTENTE"}</span>
                        <span style={{ fontFamily: "var(--font-d)", fontSize: 10, color: "var(--green)", letterSpacing: 1 }}>{o.code || "—"}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {adminPage === "stock" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">STOCK CODES</span><div className="sec-line-r" /></div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12 }}>
                    {PACKS.map(p => {
                      const count = (stock[p.cp] || []).length;
                      return (
                        <div key={p.id} style={{ background: "var(--card)", border: `1px solid ${count <= 1 ? "var(--red)" : "var(--border)"}`, borderRadius: 6, padding: 16 }}>
                          <div style={{ fontFamily: "var(--font-d)", fontSize: 16, color: p.color, letterSpacing: 1 }}>{p.label}</div>
                          <div style={{ fontFamily: "var(--font-c)", fontSize: 11, color: "var(--text3)", fontWeight: 700, marginTop: 2 }}>{p.cp.toLocaleString()} CP</div>
                          <div style={{ fontFamily: "var(--font-d)", fontSize: 40, color: count <= 1 ? "var(--red)" : p.color, margin: "8px 0" }}>{count}</div>
                          <div style={{ fontFamily: "var(--font-c)", fontSize: 9, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700 }}>CODES EN STOCK</div>
                          <button style={{ width: "100%", marginTop: 10, padding: 7, background: "transparent", border: `1px solid ${p.color}44`, borderRadius: 3, color: p.color, fontFamily: "var(--font-c)", fontSize: 11, fontWeight: 700, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase", transition: "all 0.15s" }}
                            onClick={() => setStock(prev => ({ ...prev, [p.cp]: [...(prev[p.cp] || []), genCode()] }))}>
                            + AJOUTER CODE
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {adminPage === "prices" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">MODIFIER PRIX</span><div className="sec-line-r" /></div>
                  <div className="atable">
                    <div className="ath" style={{ gridTemplateColumns: "1fr 80px 110px 140px 110px" }}>
                      <span>Pack</span><span>CP</span><span>Prix actuel</span><span>Nouveau prix</span><span>Appliquer</span>
                    </div>
                    {PACKS.map(p => (
                      <div key={p.id} className="atr" style={{ gridTemplateColumns: "1fr 80px 110px 140px 110px" }}>
                        <span style={{ color: p.color, fontFamily: "var(--font-d)", fontSize: 15, letterSpacing: 1 }}>{p.label}</span>
                        <span style={{ color: "var(--text2)" }}>{p.cp.toLocaleString()}</span>
                        <span style={{ fontWeight: 700 }}>{(packPrices[p.id] || p.price).toLocaleString()} F</span>
                        <input id={`pr-${p.id}`} defaultValue={packPrices[p.id] || p.price} type="number"
                          style={{ width: "100%", padding: "6px 8px", background: "var(--bg3)", border: "1px solid var(--amber)", borderRadius: 3, color: "var(--text)", fontFamily: "var(--font-b)", fontSize: 13 }} />
                        <button style={{ padding: "6px 10px", background: "rgba(255,184,0,0.08)", border: "1px solid var(--amber)", borderRadius: 3, color: "var(--amber)", fontFamily: "var(--font-c)", fontSize: 10, fontWeight: 700, cursor: "pointer", letterSpacing: 0.5 }}
                          onClick={() => { const el = document.getElementById(`pr-${p.id}`); if (el) setPackPrices(prev => ({ ...prev, [p.id]: Number(el.value) })); }}>
                          APPLIQUER
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {adminPage === "users" && (
                <>
                  <div className="sec-hd" style={{ marginBottom: 16 }}><div className="sec-line" /><span className="sec-title">CLIENTS</span><div className="sec-line-r" /></div>
                  <div className="atable">
                    <div className="ath" style={{ gridTemplateColumns: "1fr 90px 80px 110px 100px" }}>
                      <span>Client</span><span>Méthode fav.</span><span>Commandes</span><span>Total</span><span>Action</span>
                    </div>
                    {[...new Set(orders.map(o => o.user))].map(u => {
                      const uo = orders.filter(o => o.user === u);
                      const isBanned = bannedUsers.includes(u);
                      const fav = uo.filter(o => o.method === "wave").length >= uo.filter(o => o.method === "usdt").length ? "wave" : "usdt";
                      return (
                        <div key={u} className="atr" style={{ gridTemplateColumns: "1fr 90px 80px 110px 100px", opacity: isBanned ? 0.4 : 1 }}>
                          <span style={{ color: "var(--text)", fontWeight: 700, fontFamily: "var(--font-c)" }}>
                            {u} {isBanned && <span style={{ fontSize: 9, padding: "1px 5px", background: "rgba(255,45,85,0.15)", color: "var(--red)", borderRadius: 2, fontWeight: 700, marginLeft: 4, fontFamily: "var(--font-c)", letterSpacing: 0.5 }}>BANNI</span>}
                          </span>
                          <span style={{ fontFamily: "var(--font-c)", fontWeight: 700, color: fav === "wave" ? "var(--wave)" : "var(--usdt)" }}>{fav === "wave" ? "📱 Wave" : "🔐 USDT"}</span>
                          <span style={{ color: "var(--green)", fontFamily: "var(--font-d)", fontSize: 18 }}>{uo.length}</span>
                          <span style={{ fontWeight: 700, color: "var(--green)" }}>{uo.reduce((a, o) => a + o.amount, 0).toLocaleString()} F</span>
                          {!isBanned
                            ? <button className="del-btn" onClick={() => setBannedUsers(p => [...p, u])}>🔴 BANNIR</button>
                            : <button className="confirm-btn" onClick={() => setBannedUsers(p => p.filter(x => x !== u))}>✓ DÉBANNIR</button>}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ═══ CHECKOUT MODAL ═══ */}
        {checkoutOpen && selectedPack && (
          <div className="checkout-modal" onClick={e => { if (e.target === e.currentTarget && coState === "checkout") setCheckoutOpen(false); }}>
            <div className="checkout-box">
              <div className="co-header">
                <span className="co-title">
                  {coState === "checkout" ? `ACHETER — ${selectedPack.label}` : coState === "pending" ? "COMMANDE EN ATTENTE" : "CODE LIVRÉ 🎮"}
                </span>
                <div className="co-close" onClick={() => setCheckoutOpen(false)}>✕</div>
              </div>
              <div className="co-body">

                {coState === "checkout" && (
                  <>
                    {/* STEPS */}
                    <div className="co-steps">
                      {["MÉTHODE", "PAIEMENT", "CONFIRMER"].map((s, i) => (
                        <div key={i} className={`co-step ${coStep > i + 1 ? "done" : coStep === i + 1 ? "curr" : ""}`}>
                          <span className="co-step-n">{coStep > i + 1 ? "✓" : i + 1}</span>{s}
                        </div>
                      ))}
                    </div>

                    {/* RECAP */}
                    <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 4, padding: "12px 14px", marginBottom: 14, display: "flex", gap: 12, alignItems: "center" }}>
                      <img src={selectedPack.img} alt="" style={{ width: 56, height: 56, borderRadius: 4, objectFit: "cover", filter: "saturate(0.8)" }} />
                      <div>
                        <div style={{ fontFamily: "var(--font-d)", fontSize: 18, color: selectedPack.color, letterSpacing: 1 }}>{selectedPack.label} — {selectedPack.cp.toLocaleString()} CP</div>
                        <div style={{ fontFamily: "var(--font-d)", fontSize: 22, color: "var(--green)" }}>{(packPrices[selectedPack.id] || selectedPack.price).toLocaleString()} FCFA</div>
                        <div style={{ fontFamily: "var(--font-c)", fontSize: 11, color: "var(--usdt)", fontWeight: 700 }}>≈ {FCFA_TO_USDT(packPrices[selectedPack.id] || selectedPack.price)} USDT</div>
                      </div>
                    </div>

                    {/* STEP 1 — METHOD */}
                    {coStep === 1 && (
                      <>
                        <div style={{ fontFamily: "var(--font-c)", fontSize: 11, color: "var(--text3)", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>CHOISIR LA MÉTHODE DE PAIEMENT</div>
                        <div className="meth-grid">
                          <div className={`meth ${payMethod === "wave" ? "sel-wave" : ""}`} onClick={() => setPayMethod("wave")}>
                            <div className="meth-icon">📱</div>
                            <div className="meth-name" style={{ color: "var(--wave)" }}>WAVE</div>
                            <div className="meth-sub">Mobile Money Togo</div>
                            <div className="meth-tag" style={{ background: "rgba(29,196,100,0.12)", color: "var(--wave)" }}>INSTANTANÉ</div>
                          </div>
                          <div className={`meth ${payMethod === "usdt" ? "sel-usdt" : ""}`} onClick={() => setPayMethod("usdt")}>
                            <div className="meth-icon">🔐</div>
                            <div className="meth-name" style={{ color: "var(--usdt)" }}>USDT TRC20</div>
                            <div className="meth-sub">Crypto · International</div>
                            <div className="meth-tag" style={{ background: "rgba(38,161,123,0.12)", color: "var(--usdt)" }}>ZÉRO FRAIS</div>
                          </div>
                        </div>
                        <button className="submit-btn" onClick={() => setCoStep(2)} disabled={!payMethod}>CONTINUER →</button>
                      </>
                    )}

                    {/* STEP 2 — PAYMENT INFO */}
                    {coStep === 2 && (
                      <>
                        <div className="timer-bar">
                          <span style={{ fontSize: 14 }}>⏱</span>
                          <span style={{ fontFamily: "var(--font-c)", fontSize: 12, color: "var(--red)", fontWeight: 700, letterSpacing: 1 }}>TEMPS RESTANT :</span>
                          <span className="timer-val">{formatTimer(timer)}</span>
                        </div>

                        {payMethod === "wave" && (
                          <div className="pay-detail-box" style={{ background: "rgba(29,196,100,0.04)", border: "1px solid rgba(29,196,100,0.2)" }}>
                            <div style={{ fontFamily: "var(--font-d)", fontSize: 18, color: "var(--wave)", marginBottom: 12, letterSpacing: 1 }}>📱 PAIEMENT WAVE</div>
                            {[
                              { n: "1", text: <span>Ouvre ton app <strong>Wave</strong> → <strong>Envoyer</strong></span> },
                              { n: "2", text: <span>Envoie <strong>exactement</strong> le montant au numéro ci-dessous</span> },
                              { n: "3", text: <span>Copie la <strong>référence de transaction</strong> depuis la confirmation Wave</span> },
                            ].map((s, i) => (
                              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: i < 2 ? "1px solid var(--border)" : "none" }}>
                                <div style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--wave)", color: "#000", fontFamily: "var(--font-d)", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.n}</div>
                                <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.5, paddingTop: 2 }}>{s.text}</div>
                              </div>
                            ))}
                            <div className="copy-row" style={{ marginTop: 12 }}>
                              <span className="copy-val" style={{ color: "var(--wave)" }}>{WAVE_NUMBER}</span>
                              <button className="copy-btn" style={{ background: "rgba(29,196,100,0.12)", border: "1px solid var(--wave)", color: "var(--wave)" }} onClick={() => copyText(WAVE_RAW, "wave")}>{copied === "wave" ? "✓ COPIÉ" : "COPIER"}</button>
                            </div>
                            <div className="amount-box">
                              <div className="amount-val" style={{ color: "var(--wave)" }}>{(packPrices[selectedPack.id] || selectedPack.price).toLocaleString()} FCFA</div>
                              <div className="amount-sub">Montant exact à envoyer</div>
                            </div>
                          </div>
                        )}

                        {payMethod === "usdt" && (
                          <div className="pay-detail-box" style={{ background: "rgba(38,161,123,0.04)", border: "1px solid rgba(38,161,123,0.2)" }}>
                            <div style={{ fontFamily: "var(--font-d)", fontSize: 18, color: "var(--usdt)", marginBottom: 12, letterSpacing: 1 }}>🔐 PAIEMENT USDT TRC20</div>
                            <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
                              <span style={{ padding: "3px 12px", background: "rgba(38,161,123,0.12)", border: "1px solid rgba(38,161,123,0.3)", borderRadius: 2, fontFamily: "var(--font-c)", fontSize: 10, fontWeight: 700, color: "var(--usdt)", letterSpacing: 1.5 }}>RÉSEAU TRC20 (TRON) UNIQUEMENT</span>
                            </div>
                            <div style={{ fontFamily: "var(--font-c)", fontSize: 10, color: "var(--text3)", fontWeight: 700, letterSpacing: 1, marginBottom: 6, textTransform: "uppercase" }}>Adresse USDT TRC20</div>
                            <div style={{ background: "var(--bg)", border: "1px solid rgba(38,161,123,0.25)", borderRadius: 3, padding: "10px 12px", marginBottom: 8 }}>
                              <div style={{ fontFamily: "var(--font-d)", fontSize: 11, color: "var(--usdt)", letterSpacing: 1, lineHeight: 1.6, wordBreak: "break-all" }}>{USDT_ADDRESS}</div>
                            </div>
                            <button className="copy-btn" style={{ width: "100%", padding: 8, background: "rgba(38,161,123,0.1)", border: "1px solid var(--usdt)", color: "var(--usdt)", borderRadius: 3, fontSize: 12 }} onClick={() => copyText(USDT_ADDRESS, "usdt")}>
                              {copied === "usdt" ? "✓ ADRESSE COPIÉE !" : "📋 COPIER L'ADRESSE"}
                            </button>
                            <div className="amount-box" style={{ borderColor: "rgba(38,161,123,0.3)", marginTop: 10 }}>
                              <div className="amount-val" style={{ color: "var(--usdt)" }}>{FCFA_TO_USDT(packPrices[selectedPack.id] || selectedPack.price)} USDT</div>
                              <div className="amount-sub">≈ {(packPrices[selectedPack.id] || selectedPack.price).toLocaleString()} FCFA</div>
                            </div>
                            <div className="warn-row">
                              <span style={{ fontSize: 16 }}>⚠️</span>
                              <span className="warn-txt">Envoie <strong>uniquement sur le réseau TRC20</strong>. Les envois sur d'autres réseaux seront perdus définitivement !</span>
                            </div>
                          </div>
                        )}

                        <button className="back-btn" onClick={() => setCoStep(1)}>← CHANGER DE MÉTHODE</button>
                        <button className="submit-btn" style={{ marginTop: 8 }} onClick={() => setCoStep(3)}>J'AI PAYÉ → ÉTAPE SUIVANTE</button>
                      </>
                    )}

                    {/* STEP 3 — CONFIRM REF */}
                    {coStep === 3 && (
                      <>
                        <div style={{ fontFamily: "var(--font-c)", fontSize: 12, color: "var(--text2)", fontWeight: 600, marginBottom: 12, lineHeight: 1.6 }}>
                          Colle ci-dessous la référence de ta transaction {payMethod === "wave" ? "Wave" : "USDT"} pour confirmer ton paiement.
                        </div>
                        <label className="inp-lbl">{payMethod === "wave" ? "Référence transaction Wave" : "Hash de transaction (TxID)"}</label>
                        <input className="ref-inp" placeholder={payMethod === "wave" ? "ex: W-8821-XXXXXX" : "ex: abc123def456789abc..."} value={txRef} onChange={e => setTxRef(e.target.value)} />
                        <button className="submit-btn" onClick={submitOrder} disabled={txRef.trim().length < 5}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                          CONFIRMER MA COMMANDE
                        </button>
                        <button className="back-btn" onClick={() => setCoStep(2)}>← RETOUR</button>
                      </>
                    )}
                  </>
                )}

                {/* PENDING STATE */}
                {coState === "pending" && currentOrder && (
                  <div className="pending-wrap">
                    <div className="pending-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    </div>
                    <div className="pend-title">EN COURS DE VÉRIFICATION</div>
                    <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, fontWeight: 500 }}>
                      Ta commande est enregistrée. L'admin va vérifier ton paiement et ton code CP sera livré automatiquement ici.
                    </div>
                    <div className="pend-info">
                      <div className="pend-row"><span className="pend-label">Commande</span><span style={{ color: "var(--green)", fontFamily: "var(--font-d)", fontSize: 14, letterSpacing: 1 }}>{currentOrder.id}</span></div>
                      <div className="pend-row"><span className="pend-label">Pack</span><span style={{ fontWeight: 700 }}>{currentOrder.pack} — {currentOrder.cp.toLocaleString()} CP</span></div>
                      <div className="pend-row"><span className="pend-label">Montant</span><span style={{ fontWeight: 700, color: "var(--green)" }}>{currentOrder.amount.toLocaleString()} FCFA</span></div>
                      <div className="pend-row"><span className="pend-label">Méthode</span><span style={{ fontWeight: 700, color: currentOrder.method === "wave" ? "var(--wave)" : "var(--usdt)" }}>{currentOrder.method === "wave" ? "📱 Wave" : "🔐 USDT TRC20"}</span></div>
                      <div className="pend-row"><span className="pend-label">Référence</span><span style={{ fontFamily: "var(--font-d)", fontSize: 12, letterSpacing: 1, color: "var(--amber)" }}>{currentOrder.ref}</span></div>
                    </div>
                    <div className="status-badge-pending">EN ATTENTE DE CONFIRMATION</div>
                  </div>
                )}

                {/* SUCCESS STATE */}
                {coState === "success" && currentOrder && (
                  <div className="success-wrap">
                    <div className="success-icon"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg></div>
                    <div className="success-title">CODE LIVRÉ ! 🎮</div>
                    <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4, fontWeight: 500 }}>Paiement vérifié — commande {currentOrder.id}</div>
                    <div className="code-reveal">
                      <div className="code-lbl">TON CODE CALL OF DUTY</div>
                      <div className="code-val">{currentOrder.code}</div>
                      <div className="code-hint">{currentOrder.cp.toLocaleString()} CP · {currentOrder.amount.toLocaleString()} FCFA</div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.7, marginBottom: 16, fontWeight: 500 }}>
                      Entre ce code sur <strong style={{ color: "var(--green)" }}>callofduty.com/redeem</strong><br />
                      ou dans le jeu → Store → Redeem Code
                    </div>
                    <button className="copy-btn" style={{ padding: "8px 20px", background: "var(--green3)", border: "1px solid var(--green)", color: "var(--green)", borderRadius: 3, fontSize: 12, marginBottom: 10, cursor: "pointer" }} onClick={() => copyText(currentOrder.code, "code")}>
                      {copied === "code" ? "✓ CODE COPIÉ !" : "📋 COPIER LE CODE"}
                    </button>
                    <br />
                    <button className="nbtn nbtn-solid" style={{ padding: "10px 24px", marginTop: 8 }} onClick={() => { setCheckoutOpen(false); setCoState("checkout"); setCurrentOrder(null); setSelectedPack(null); }}>
                      NOUVELLE COMMANDE
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══ AUTH GATE ═══ */}
        {showAuthGate && (
          <div className="auth-gate" onClick={e => { if (e.target === e.currentTarget) setShowAuthGate(false); }}>
            <div className="auth-modal">
              <div className="auth-modal-hero">
                <div className="auth-modal-hero-overlay" />
                <div className="auth-modal-hero-text">BUY<em>STATION</em></div>
              </div>
              <div className="auth-body">
                <div className="auth-tabs">
                  <button className={`auth-tab ${authTab === "login" ? "on" : ""}`} onClick={() => setAuthTab("login")}>CONNEXION</button>
                  <button className={`auth-tab ${authTab === "register" ? "on" : ""}`} onClick={() => setAuthTab("register")}>S'INSCRIRE</button>
                </div>
                {authTab === "register" && (
                  <><label className="inp-lbl">Pseudo</label><input className="inp" placeholder="Ghost#9999" value={authName} onChange={e => setAuthName(e.target.value)} /></>
                )}
                <label className="inp-lbl">Email</label>
                <input className="inp" placeholder="ghost@warzone.com" value={authEmail} onChange={e => setAuthEmail(e.target.value)} />
                <label className="inp-lbl">Mot de passe</label>
                <input className="inp" type="password" placeholder="••••••••" value={authPass} onChange={e => setAuthPass(e.target.value)} style={{ marginBottom: 16 }} />
                <button className="auth-submit" onClick={handleUserAuth}>{authTab === "login" ? "SE CONNECTER" : "CRÉER MON COMPTE"}</button>
                <div className="auth-admin-link">
                  Administrateur ? <span onClick={() => { setShowAuthGate(false); setShowAdminAuth(true); }}>Accès Admin →</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ ADMIN AUTH ═══ */}
        {showAdminAuth && (
          <div className="auth-gate" onClick={e => { if (e.target === e.currentTarget) setShowAdminAuth(false); }}>
            <div className="aa-modal">
              <div className="aa-warn"><div className="aa-warn-dot" /><span className="aa-warn-txt">ZONE SÉCURISÉE — ACCÈS RESTREINT</span></div>
              <div className="aa-title">ADMIN <span>ACCESS</span></div>
              <div className="aa-sub">BuyStation Control Panel</div>
              <label className="inp-lbl" style={{ color: "#4a1525", marginBottom: 4 }}>Email administrateur</label>
              <input className="aa-inp" placeholder="admin@buystation.com" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} />
              <label className="inp-lbl" style={{ color: "#4a1525", marginBottom: 4 }}>Mot de passe</label>
              <input className="aa-inp" type="password" placeholder="••••••••" value={adminPass} onChange={e => setAdminPass(e.target.value)} />
              <label className="inp-lbl" style={{ color: "#4a1525", marginBottom: 4 }}>Clé secrète</label>
              <input className="aa-inp" type="password" placeholder="Clé d'accès confidentielle" value={adminKey} onChange={e => setAdminKey(e.target.value)} />
              <button className="aa-btn" onClick={handleAdminAuth}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                ACCÉDER AU PANNEAU
              </button>
              {adminErr && <div className="aa-err">⚠ {adminErr}</div>}
              <div className="aa-back">
                <span onClick={() => { setShowAdminAuth(false); setShowAuthGate(true); }}>← Retour connexion</span>
                <span style={{ color: "var(--text3)", margin: "0 8px", fontFamily: "var(--font-c)", fontSize: 10 }}>·</span>
                <span style={{ color: "#3a1525", fontFamily: "var(--font-c)", fontSize: 10, fontWeight: 700, letterSpacing: 0.5 }}>Indice clé : BS-SECRET</span>
              </div>
            </div>
          </div>
        )}

        {/* ═══ CHAT BOT ═══ */}
        <div className="chat-wrap">
          {chatOpen && (
            <div className="chat-win">
              <div className="chat-hd">
                <div className="chat-pulse" />
                <div><div className="chat-name">BOT SUPPORT</div><div className="chat-status">ACTIF 24/7</div></div>
                <button onClick={() => setChatOpen(false)} style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--text3)", cursor: "pointer", fontSize: 14 }}>✕</button>
              </div>
              <div className="chat-msgs">
                {chatMsgs.map((m, i) => <div key={i} className={`cmsg ${m.from}`}>{m.text}</div>)}
                <div ref={chatEnd} />
              </div>
              <div className="chat-input-row">
                <input className="chat-inp" placeholder="Ta question..." value={chatIn} onChange={e => setChatIn(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()} />
                <button className="chat-send" onClick={sendChat}>→</button>
              </div>
            </div>
          )}
          <button className="chat-toggle" onClick={() => setChatOpen(!chatOpen)}>
            <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
          </button>
        </div>

      </div>
    </>
  );
}
