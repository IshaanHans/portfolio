// CampusCrave, copied from github.com/IshaanHans/campuscrave (commit b212358). What differs is listed in CLAUDE.md.
import React, { useState } from "react";
import logo from "./logo.jpg";

// Turns a clickable <div> into something the keyboard and screen readers can use too.
const tap = (go) => ({
  role: "button",
  tabIndex: 0,
  onClick: go,
  onKeyDown: (e) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(e); }
  },
});

const styles = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --black:   #1A1A1A;
    --charcoal:#2C2C2C;
    --cream:   #F0EBE1;
    --linen:   #FAF7F2;
    --sage:    #8FAF8C;
    --sage-lt: #C4D9C2;
    --gold:    #D4A843;
    --gold-lt: #E8C97A;
    --muted:   #6A645B;
    --border:  #E0D9CE;
    --white:   #FFFFFF;
    --surface: #F5F0E8;
    --green:   #5A9E6F;
  }

  body { font-family: 'Inter', sans-serif; background: var(--linen); color: var(--black); -webkit-font-smoothing: antialiased; }
  .app { max-width: 420px; margin: 0 auto; min-height: calc(100dvh - 40px); background: var(--linen); }

  /* ── TYPOGRAPHY HELPERS ── */
  .serif { font-family: 'Playfair Display', serif; }

  /* ── NAV ── */
  .nav { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px 12px; background: var(--linen); position: sticky; top: 0; z-index: 100; border-bottom: 1px solid var(--border); }
  .nav-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .nav-logo-img { width: 34px; height: 34px; border-radius: 8px; object-fit: cover; }
  .nav-logo-text { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 19px; letter-spacing: -0.3px; color: var(--black); }
  .nav-logo-text span { color: var(--gold); }
  .nav-right { display: flex; align-items: center; gap: 10px; }
  .nav-avatar { width: 34px; height: 34px; border-radius: 50%; background: var(--black); display: flex; align-items: center; justify-content: center; color: var(--cream); font-weight: 600; font-size: 12px; cursor: pointer; letter-spacing: .5px; }
  .cart-btn { position: relative; background: var(--black); color: var(--cream); border: none; border-radius: 10px; padding: 8px 14px; font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; letter-spacing: .2px; }
  .cart-badge { position: absolute; top: -5px; right: -5px; background: var(--gold); color: var(--black); border-radius: 50%; width: 17px; height: 17px; font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

  /* ── HERO ── */
  .hero { padding: 24px 20px 20px; }
  .location-pill { display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 5px 12px; font-size: 11px; color: var(--muted); margin-bottom: 16px; cursor: pointer; font-weight: 500; letter-spacing: .2px; }
  .location-pill .dot { width: 7px; height: 7px; background: var(--green); border-radius: 50%; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }
  .hero h1 { font-family: 'Playfair Display', serif; font-weight: 800; font-size: 32px; line-height: 1.15; color: var(--black); margin-bottom: 8px; letter-spacing: -.5px; }
  .hero h1 em { font-style: italic; color: var(--gold); }
  .hero p { font-size: 13px; color: var(--muted); font-weight: 400; margin-bottom: 18px; line-height: 1.6; }

  /* ── SEARCH ── */
  .search-bar { display: flex; align-items: center; gap: 10px; background: var(--white); border: 1.5px solid var(--border); border-radius: 12px; padding: 12px 16px; transition: border-color .2s; }
  .search-bar:focus-within { border-color: var(--gold); }
  .search-bar input { flex: 1; border: none; outline: none; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--black); background: transparent; }
  .search-bar input::placeholder { color: var(--muted); }

  /* ── INFO STRIP ── */
  .info-strip { display: flex; gap: 8px; padding: 16px 20px 4px; overflow-x: auto; scrollbar-width: none; }
  .info-strip::-webkit-scrollbar { display: none; }
  .info-chip { flex-shrink: 0; display: flex; align-items: center; gap: 5px; background: var(--white); border: 1px solid var(--border); border-radius: 8px; padding: 7px 11px; font-size: 11px; font-weight: 500; color: var(--charcoal); letter-spacing: .1px; }

  /* ── DEAL BANNER ── */
  .deal-banner { margin: 16px 20px; background: var(--black); border-radius: 18px; padding: 22px; position: relative; overflow: hidden; }
  .deal-banner::before { content:''; position:absolute; right:-30px; top:-30px; width:130px; height:130px; background:var(--gold); border-radius:50%; opacity:.08; }
  .deal-banner::after { content:''; position:absolute; right:10px; bottom:-40px; width:90px; height:90px; background:var(--sage); border-radius:50%; opacity:.07; }
  .deal-tag { display: inline-block; background: var(--gold); color: var(--black); font-size: 10px; font-weight: 700; border-radius: 5px; padding: 3px 8px; margin-bottom: 10px; letter-spacing: .8px; text-transform: uppercase; }
  .deal-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 22px; color: var(--white); line-height: 1.25; margin-bottom: 6px; }
  .deal-sub { font-size: 12px; color: rgba(255,255,255,.5); margin-bottom: 16px; font-weight: 400; }
  .deal-btn { background: var(--gold); color: var(--black); border: none; border-radius: 9px; padding: 10px 18px; font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; letter-spacing: .3px; }
  .deal-emoji { position: absolute; right: 22px; top: 50%; transform: translateY(-50%); font-size: 48px; }

  /* ── SECTION ── */
  .section { padding: 20px 20px 0; }
  .section-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; }
  .section-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 18px; letter-spacing: -.2px; }
  .see-all { font-size: 11px; color: var(--gold); font-weight: 600; cursor: pointer; letter-spacing: .3px; text-transform: uppercase; }

  /* ── CATS ── */
  .cats { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 0 20px 16px; }
  .cats::-webkit-scrollbar { display: none; }
  .cat-pill { flex-shrink: 0; padding: 7px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1.5px solid var(--border); background: var(--white); color: var(--muted); transition: all .15s; letter-spacing: .2px; }
  .cat-pill.active { background: var(--black); color: var(--cream); border-color: var(--black); }
  .cat-pill:hover:not(.active) { border-color: var(--gold); color: var(--gold); }

  /* ── RESTAURANT CARDS ── */
  .restaurant-scroll { display: flex; gap: 14px; overflow-x: auto; padding: 0 20px 20px; scrollbar-width: none; }
  .restaurant-scroll::-webkit-scrollbar { display: none; }
  .r-card { flex-shrink: 0; width: 210px; background: var(--white); border-radius: 16px; overflow: hidden; border: 1px solid var(--border); cursor: pointer; transition: transform .15s, box-shadow .15s; }
  .r-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(26,26,26,.1); }
  .r-card-img { width: 100%; height: 110px; background: var(--surface); display: flex; align-items: center; justify-content: center; font-size: 40px; }
  .r-card-body { padding: 12px; }
  .r-card-name { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 14px; margin-bottom: 3px; }
  .r-card-tags { font-size: 11px; color: var(--muted); margin-bottom: 8px; font-weight: 400; }
  .r-card-footer { display: flex; justify-content: space-between; align-items: center; }
  .r-card-time { font-size: 11px; font-weight: 600; color: var(--charcoal); }
  .r-card-rating { font-size: 11px; font-weight: 600; }
  .r-badge { display: inline-block; background: var(--sage); color: var(--white); font-size: 9px; font-weight: 700; border-radius: 5px; padding: 2px 6px; margin-left: 5px; letter-spacing: .3px; text-transform: uppercase; }

  /* ── RIDER PROMO ── */
  .rider-promo { margin: 0 20px 24px; background: var(--surface); border: 1.5px solid var(--border); border-radius: 18px; padding: 18px; display: flex; align-items: center; gap: 14px; }
  .rider-promo-text { flex: 1; }
  .rider-promo-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 15px; margin-bottom: 4px; }
  .rider-promo-sub { font-size: 11px; color: var(--muted); margin-bottom: 12px; line-height: 1.6; }
  .rider-promo-btn { background: var(--black); color: var(--cream); border: none; border-radius: 9px; padding: 8px 14px; font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600; cursor: pointer; letter-spacing: .2px; }
  .rider-promo-icon { font-size: 40px; }

  /* ── MENU ── */
  .menu-header { background: var(--white); padding: 18px 20px 0; border-bottom: 1px solid var(--border); }
  .back-btn { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: var(--muted); cursor: pointer; margin-bottom: 16px; border: none; background: none; font-family: 'Inter', sans-serif; letter-spacing: .1px; }
  .menu-hero { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
  .menu-icon { font-size: 44px; width: 68px; height: 68px; background: var(--surface); border-radius: 14px; display: flex; align-items: center; justify-content: center; }
  .menu-name { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 21px; margin-bottom: 4px; }
  .menu-meta { font-size: 12px; color: var(--muted); display: flex; gap: 12px; font-weight: 400; }
  .menu-cats { display: flex; gap: 18px; overflow-x: auto; scrollbar-width: none; }
  .menu-cats::-webkit-scrollbar { display: none; }
  .menu-cat-tab { flex-shrink: 0; font-size: 12px; font-weight: 600; color: var(--muted); padding: 10px 0; border-bottom: 2px solid transparent; cursor: pointer; letter-spacing: .3px; text-transform: uppercase; }
  .menu-cat-tab.active { color: var(--black); border-color: var(--gold); }
  .menu-items { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
  .menu-item { background: var(--white); border-radius: 14px; border: 1px solid var(--border); padding: 14px; display: flex; gap: 12px; transition: border-color .15s; cursor: pointer; }
  .menu-item:hover { border-color: var(--gold); }
  .item-img { width: 68px; height: 68px; border-radius: 10px; background: var(--surface); display: flex; align-items: center; justify-content: center; font-size: 30px; flex-shrink: 0; }
  .item-info { flex: 1; }
  .item-name { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 14px; margin-bottom: 3px; }
  .item-desc { font-size: 11px; color: var(--muted); line-height: 1.55; margin-bottom: 8px; }
  .item-footer { display: flex; justify-content: space-between; align-items: center; }
  .item-price { font-family: 'Inter', sans-serif; font-weight: 700; font-size: 14px; color: var(--black); }
  .add-btn { width: 28px; height: 28px; background: var(--black); color: var(--cream); border: none; border-radius: 7px; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .15s; }
  .add-btn.added { background: var(--sage); }

  /* ── CART ── */
  .cart-page { padding: 20px; }
  .cart-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 26px; margin-bottom: 4px; letter-spacing: -.3px; }
  .cart-sub { font-size: 12px; color: var(--muted); margin-bottom: 20px; font-weight: 400; }
  .cart-items { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
  .cart-item { background: var(--white); border-radius: 12px; border: 1px solid var(--border); padding: 13px; display: flex; align-items: center; gap: 12px; }
  .cart-item-emoji { font-size: 26px; width: 46px; height: 46px; background: var(--surface); border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .cart-item-info { flex: 1; }
  .cart-item-name { font-weight: 600; font-size: 13px; margin-bottom: 2px; }
  .cart-item-price { font-size: 12px; color: var(--muted); }
  .qty-ctrl { display: flex; align-items: center; gap: 8px; }
  .qty-btn { width: 27px; height: 27px; border-radius: 7px; border: 1.5px solid var(--border); background: var(--white); font-size: 15px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--black); }
  .qty-num { font-weight: 700; font-size: 13px; min-width: 16px; text-align: center; }
  .delivery-card { background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; padding: 16px; margin-bottom: 16px; }
  .delivery-card-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 14px; margin-bottom: 10px; }
  .location-opts { display: flex; flex-direction: column; gap: 8px; }
  .loc-opt { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--white); border-radius: 10px; border: 1.5px solid var(--border); cursor: pointer; font-size: 13px; transition: border-color .15s; }
  .loc-opt.selected { border-color: var(--gold); background: #FEFAF2; }
  .loc-opt-icon { font-size: 15px; }
  .loc-opt-name { font-weight: 600; font-size: 13px; flex: 1; }
  .loc-opt-sub { font-size: 11px; color: var(--muted); }
  .summary { background: var(--white); border: 1px solid var(--border); border-radius: 14px; padding: 16px; margin-bottom: 20px; }
  .summary-row { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); margin-bottom: 8px; font-weight: 400; }
  .summary-row.total { color: var(--black); font-family: 'Playfair Display', serif; font-weight: 700; font-size: 16px; padding-top: 10px; border-top: 1px solid var(--border); margin-top: 6px; }
  .summary-row.promo { color: var(--green); font-weight: 500; }
  .place-order-btn { width: 100%; background: var(--black); color: var(--cream); border: none; border-radius: 14px; padding: 17px; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px; letter-spacing: .3px; transition: background .15s; }
  .place-order-btn:hover { background: var(--charcoal); }

  /* ── TRACKING ── */
  .tracking-page { padding: 20px; }
  .tracking-status { background: var(--black); border-radius: 18px; padding: 22px; margin-bottom: 20px; position: relative; overflow: hidden; }
  .tracking-status::after { content:''; position:absolute; right:-20px; bottom:-20px; width:100px; height:100px; background:var(--gold); border-radius:50%; opacity:.07; }
  .tracking-tag { display: inline-flex; align-items: center; gap: 6px; background: rgba(90,158,111,.2); color: #7DC89A; border-radius: 7px; padding: 4px 10px; font-size: 10px; font-weight: 700; margin-bottom: 12px; letter-spacing: .6px; text-transform: uppercase; }
  .tracking-live-dot { width: 6px; height: 6px; background: #7DC89A; border-radius: 50%; animation: pulse 1.5s infinite; }
  .tracking-title { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 22px; color: var(--white); margin-bottom: 4px; }
  .tracking-sub { font-size: 12px; color: rgba(255,255,255,.45); font-weight: 400; }
  .eta { margin-top: 16px; display: flex; gap: 24px; }
  .eta-val { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 26px; color: var(--gold); }
  .eta-label { font-size: 10px; color: rgba(255,255,255,.35); text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; font-weight: 500; }
  .steps { display: flex; flex-direction: column; margin-bottom: 20px; }
  .step { display: flex; align-items: flex-start; gap: 14px; padding: 13px 0; position: relative; }
  .step:not(:last-child)::after { content:''; position:absolute; left:15px; top:42px; width:2px; bottom:-13px; background:var(--border); }
  .step-dot { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .step-dot.done { background: var(--black); }
  .step-dot.active { background: var(--gold); animation: pulse 1.5s infinite; }
  .step-dot.pending { background: var(--border); }
  .step-name { font-weight: 600; font-size: 13px; letter-spacing: .1px; }
  .step-name.pending { color: var(--muted); font-weight: 400; }
  .step-time { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .rider-card { background: var(--white); border: 1px solid var(--border); border-radius: 14px; padding: 15px; display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
  .rider-avatar { width: 46px; height: 46px; border-radius: 50%; background: var(--black); display: flex; align-items: center; justify-content: center; color: var(--cream); font-weight: 700; font-size: 16px; }
  .rider-info { flex: 1; }
  .rider-name { font-weight: 600; font-size: 14px; letter-spacing: .1px; }
  .rider-sub { font-size: 11px; color: var(--muted); margin-top: 1px; }
  .rider-rating { font-size: 11px; font-weight: 600; margin-top: 3px; }
  .contact-btn { background: var(--surface); border-radius: 10px; padding: 9px 14px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1.5px solid var(--border); color: var(--black); font-family: 'Inter', sans-serif; }

  /* ── PROFILE ── */
  .profile-page { padding-bottom: 24px; }
  .profile-header { background: var(--black); padding: 26px 20px 68px; position: relative; overflow: hidden; }
  .profile-header::before { content:''; position:absolute; right:-50px; top:-50px; width:200px; height:200px; background:var(--gold); border-radius:50%; opacity:.06; }
  .profile-header::after { content:''; position:absolute; left:-40px; bottom:-60px; width:160px; height:160px; background:var(--sage); border-radius:50%; opacity:.07; }
  .profile-header-top { display:flex; justify-content:space-between; align-items:center; position:relative; z-index:1; }
  .profile-header-title { font-family:'Playfair Display',serif; font-weight:700; font-size:20px; color:var(--white); letter-spacing:-.2px; }
  .edit-btn { background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.2); color:rgba(255,255,255,.8); border-radius:9px; padding:6px 14px; font-size:11px; font-weight:600; cursor:pointer; font-family:'Inter',sans-serif; letter-spacing:.3px; }
  .profile-card { background:var(--white); border-radius:18px; margin:0 16px; margin-top:-44px; padding:20px; border:1px solid var(--border); position:relative; z-index:2; display:flex; align-items:center; gap:16px; box-shadow:0 4px 20px rgba(26,26,26,.08); }
  .profile-big-avatar { width:68px; height:68px; border-radius:50%; background:var(--black); display:flex; align-items:center; justify-content:center; color:var(--cream); font-weight:700; font-size:22px; flex-shrink:0; border:3px solid var(--white); box-shadow:0 3px 10px rgba(0,0,0,.15); letter-spacing:.5px; }
  .profile-name { font-family:'Playfair Display',serif; font-weight:700; font-size:19px; margin-bottom:2px; letter-spacing:-.2px; }
  .profile-email { font-size:11px; color:var(--muted); margin-bottom:8px; font-weight:400; }
  .profile-badges { display:flex; gap:6px; flex-wrap:wrap; }
  .profile-badge { display:inline-flex; align-items:center; gap:4px; background:var(--surface); border:1px solid var(--border); border-radius:6px; padding:3px 8px; font-size:10px; font-weight:600; color:var(--charcoal); letter-spacing:.2px; }

  .stats-row { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; margin:14px 16px 0; }
  .stat-card { background:var(--white); border:1px solid var(--border); border-radius:14px; padding:14px 10px; text-align:center; }
  .stat-val { font-family:'Playfair Display',serif; font-weight:700; font-size:22px; color:var(--black); }
  .stat-label { font-size:9px; color:var(--muted); margin-top:3px; font-weight:600; text-transform:uppercase; letter-spacing:.8px; }
  .stat-sub { font-size:9px; color:var(--gold); font-weight:600; margin-top:1px; }

  .profile-section { margin:14px 16px 0; }
  .profile-section-title { font-size:10px; color:var(--muted); text-transform:uppercase; letter-spacing:1px; margin-bottom:10px; padding:0 4px; font-weight:700; }
  .profile-menu { background:var(--white); border:1px solid var(--border); border-radius:14px; overflow:hidden; }
  .profile-menu-item { display:flex; align-items:center; gap:13px; padding:14px 15px; border-bottom:1px solid var(--border); cursor:pointer; transition:background .12s; }
  .profile-menu-item:last-child { border-bottom:none; }
  .profile-menu-item:hover { background:var(--surface); }
  .pmi-icon { width:34px; height:34px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
  .pmi-icon.neutral { background:var(--surface); }
  .pmi-icon.sage { background:#EDF4EC; }
  .pmi-icon.gold { background:#FBF5E6; }
  .pmi-text { flex:1; }
  .pmi-name { font-weight:600; font-size:13px; letter-spacing:.1px; }
  .pmi-sub { font-size:11px; color:var(--muted); margin-top:1px; font-weight:400; }
  .pmi-arrow { color:var(--border); font-size:18px; font-weight:300; }
  .pmi-tag { background:var(--gold); color:var(--black); font-size:10px; font-weight:700; border-radius:5px; padding:2px 7px; letter-spacing:.2px; }
  .pmi-tag.sage-tag { background:var(--sage); color:var(--white); }

  .order-history { display:flex; flex-direction:column; gap:8px; }
  .oh-card { background:var(--white); border:1px solid var(--border); border-radius:12px; padding:13px; display:flex; gap:11px; align-items:center; cursor:pointer; transition:border-color .15s; }
  .oh-card:hover { border-color:var(--gold); }
  .oh-emoji { font-size:24px; width:44px; height:44px; background:var(--surface); border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .oh-info { flex:1; }
  .oh-name { font-weight:600; font-size:13px; margin-bottom:2px; letter-spacing:.1px; }
  .oh-meta { font-size:11px; color:var(--muted); font-weight:400; }
  .oh-status { display:inline-block; font-size:9px; font-weight:700; border-radius:5px; padding:2px 7px; margin-top:4px; letter-spacing:.4px; text-transform:uppercase; }
  .oh-status.delivered { background:#EDF4EC; color:#3A7D52; }
  .oh-price { font-family:'Playfair Display',serif; font-weight:700; font-size:14px; }
  .oh-date { font-size:10px; color:var(--muted); margin-top:4px; font-weight:400; }

  .rider-toggle { margin:14px 16px 0; background:var(--black); border-radius:18px; padding:18px; display:flex; align-items:center; gap:14px; cursor:pointer; position:relative; overflow:hidden; }
  .rider-toggle::after { content:''; position:absolute; right:-20px; top:-20px; width:80px; height:80px; background:var(--gold); border-radius:50%; opacity:.07; }
  .rider-toggle-title { font-family:'Playfair Display',serif; font-weight:700; font-size:15px; color:var(--white); margin-bottom:3px; }
  .rider-toggle-sub { font-size:11px; color:rgba(255,255,255,.5); font-weight:400; }
  .toggle-switch { width:46px; height:25px; background:rgba(255,255,255,.15); border-radius:13px; position:relative; flex-shrink:0; transition:background .2s; }
  .toggle-switch.on { background:var(--sage); }
  .toggle-knob { position:absolute; top:3px; left:3px; width:19px; height:19px; background:var(--white); border-radius:50%; transition:transform .2s; box-shadow:0 2px 5px rgba(0,0,0,.2); }
  .toggle-switch.on .toggle-knob { transform:translateX(21px); }

  .logout-btn { margin:14px 16px 0; width:calc(100% - 32px); background:var(--white); border:1.5px solid #E8D0D0; color:#C0392B; border-radius:12px; padding:13px; font-family:'Inter',sans-serif; font-weight:600; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; letter-spacing:.2px; }

  /* ── EMPTY ── */
  .empty { display:flex; flex-direction:column; align-items:center; padding:60px 20px; text-align:center; }
  .empty-icon { font-size:58px; margin-bottom:16px; }
  .empty-title { font-family:'Playfair Display',serif; font-weight:700; font-size:20px; margin-bottom:6px; }
  .empty-sub { font-size:13px; color:var(--muted); margin-bottom:20px; line-height:1.6; font-weight:400; }
  .browse-btn { background:var(--black); color:var(--cream); border:none; border-radius:11px; padding:12px 24px; font-family:'Inter',sans-serif; font-weight:600; font-size:13px; cursor:pointer; letter-spacing:.2px; }

  /* ── BOTTOM NAV ── */
  .bottom-nav { position:sticky; bottom:0; background:var(--white); border-top:1px solid var(--border); display:flex; justify-content:space-around; padding:10px 0 14px; z-index:100; }
  .bnav-item { display:flex; flex-direction:column; align-items:center; gap:3px; cursor:pointer; padding:4px 16px; border-radius:10px; transition:background .1s; }
  .bnav-item:hover { background:var(--surface); }
  .bnav-icon { font-size:19px; }
  .bnav-label { font-size:10px; font-weight:600; color:var(--muted); letter-spacing:.3px; text-transform:uppercase; }
  .bnav-item.active .bnav-label { color:var(--black); }

  .scrollable { overflow-y:auto; flex:1; }
  .page { display:flex; flex-direction:column; height:calc(100dvh - 40px); }
`;

const Logo = () => (
  <div className="nav-logo-wrap">
    <img src={logo.src} alt="Campus Crave" className="nav-logo-img" />
    <div className="nav-logo-text">Campus <span>Crave</span></div>
  </div>
);

const restaurants = [
  { id: 1, name: "Grain Express", emoji: "🥡", tags: "Chinese · Rice · Noodles", time: "8–12", rating: "4.7", badge: "Popular", items: [
    { id: 101, name: "Fried Rice", emoji: "🍳", desc: "Wok-tossed egg fried rice with vegetables and soy sauce", price: 10.90 },
    { id: 102, name: "Honey Chicken", emoji: "🍯", desc: "Crispy fried chicken tossed in sweet honey sauce, steamed rice", price: 13.50 },
    { id: 103, name: "Beef Noodle Soup", emoji: "🍜", desc: "Slow-braised beef, springonion, soft noodles in rich broth", price: 12.90 },
    { id: 104, name: "Spring Rolls (4pc)", emoji: "🥟", desc: "Crispy vegetable spring rolls with sweet chilli dipping sauce", price: 6.50 },
    { id: 105, name: "Sweet & Sour Pork", emoji: "🍖", desc: "Battered pork, capsicum, pineapple in tangy sauce, steamed rice", price: 13.90 },
  ]},
  { id: 2, name: "Charlie's Kebabs", emoji: "🌯", tags: "Kebabs · HSP · Wraps", time: "7–11", rating: "4.8", badge: "🔥 Fan Fave", items: [
    { id: 201, name: "Chicken Kebab", emoji: "🌯", desc: "Marinated chicken, garlic sauce, salad, chilli, toasted pita", price: 12.00 },
    { id: 202, name: "HSP — Halal Snack Pack", emoji: "🍟", desc: "Chips, doner meat, melted cheese, garlic & chilli sauce", price: 14.00 },
    { id: 203, name: "Lamb Kebab", emoji: "🥙", desc: "Seasoned lamb strips, tabouleh, hummus, toasted pita", price: 13.00 },
    { id: 204, name: "Mixed Kebab Plate", emoji: "🍽️", desc: "Chicken and lamb, rice, salad, garlic sauce on the side", price: 16.50 },
    { id: 205, name: "Chips", emoji: "🍟", desc: "Large serve of golden chips with your choice of sauce", price: 5.00 },
  ]},
  { id: 3, name: "Subway", emoji: "🥖", tags: "Subs · Salads · Wraps", time: "5–8", rating: "4.3", items: [
    { id: 301, name: "Chicken Teriyaki Sub", emoji: "🥖", desc: "Grilled chicken, teriyaki glaze, lettuce, tomato, cucumber, 6-inch", price: 11.50 },
    { id: 302, name: "Steak & Cheese Sub", emoji: "🥩", desc: "Shaved steak, melted cheese, onion, capsicum, 6-inch", price: 12.50 },
    { id: 303, name: "Veggie Delite", emoji: "🥗", desc: "Fresh vegetables, avocado, Swiss cheese, 6-inch", price: 9.50 },
    { id: 304, name: "Meatball Marinara", emoji: "🍝", desc: "Classic meatballs, marinara sauce, parmesan, 6-inch", price: 11.00 },
    { id: 305, name: "Cookies (3pc)", emoji: "🍪", desc: "Freshly baked double choc chip or oat & raisin cookies", price: 4.50 },
  ]},
  { id: 4, name: "Café Spice", emoji: "🍛", tags: "Indian · Curries · Rice", time: "10–15", rating: "4.6", items: [
    { id: 401, name: "Butter Chicken", emoji: "🍗", desc: "Slow-cooked in rich tomato and cream sauce, basmati rice", price: 13.90 },
    { id: 402, name: "Paneer Tikka Masala", emoji: "🧀", desc: "Cottage cheese in spiced tomato-cream gravy, basmati rice", price: 13.50 },
    { id: 403, name: "Lamb Rogan Josh", emoji: "🍖", desc: "Tender slow-braised lamb in aromatic Kashmiri spices, rice", price: 15.00 },
    { id: 404, name: "Garlic Naan", emoji: "🫓", desc: "Freshly baked garlic and butter naan bread", price: 3.50 },
    { id: 405, name: "Samosa (2pc)", emoji: "🥟", desc: "Crispy pastry filled with spiced potato and peas, mint chutney", price: 5.50 },
  ]},
  { id: 5, name: "Sharetea", emoji: "🧋", tags: "Bubble Tea · Taiwanese · Drinks", time: "5–8", rating: "4.9", badge: "Fast", items: [
    { id: 501, name: "Brown Sugar Milk Tea", emoji: "🧋", desc: "Tiger sugar boba, fresh milk, tapioca pearls — signature drink", price: 7.50 },
    { id: 502, name: "Taro Milk Tea", emoji: "💜", desc: "Creamy taro with milk tea base and chewy tapioca pearls", price: 7.00 },
    { id: 503, name: "Matcha Latte", emoji: "🍵", desc: "Ceremonial grade matcha with milk, tapioca pearls optional", price: 7.00 },
    { id: 504, name: "Passion Fruit Green Tea", emoji: "🍈", desc: "Refreshing passion fruit with jasmine green tea, lychee jelly", price: 6.50 },
    { id: 505, name: "Mango Slush", emoji: "🥭", desc: "Blended fresh mango slush with coconut jelly topping", price: 7.50 },
  ]},
  { id: 6, name: "Grafali's Coffee", emoji: "☕", tags: "Coffee · Café · Pastries", time: "4–7", rating: "4.8", items: [
    { id: 601, name: "Flat White", emoji: "☕", desc: "Double ristretto, velvety steamed milk, house single-origin roast", price: 5.00 },
    { id: 602, name: "Iced Latte", emoji: "🧊", desc: "Chilled espresso over ice with your choice of milk", price: 5.50 },
    { id: 603, name: "Banana Bread", emoji: "🍞", desc: "Thick-cut warm banana bread with honey butter", price: 5.50 },
    { id: 604, name: "Almond Croissant", emoji: "🥐", desc: "Buttery croissant filled with almond frangipane, toasted flakes", price: 6.00 },
    { id: 605, name: "Chai Latte", emoji: "🫖", desc: "Spiced masala chai with steamed milk, served hot or iced", price: 5.00 },
  ]},
  { id: 7, name: "IGA", emoji: "🛒", tags: "Groceries · Snacks · Drinks", time: "3–6", rating: "4.2", items: [
    { id: 701, name: "Up & Go", emoji: "🥤", desc: "Chilled breakfast drink, 350ml — chocolate or vanilla", price: 3.50 },
    { id: 702, name: "Smith's Chips", emoji: "🍿", desc: "Classic crinkle cut chips, assorted flavours, 170g bag", price: 3.00 },
    { id: 703, name: "Sanitarium Up & Go Bar", emoji: "🍫", desc: "On-the-go snack bar, chocolate flavour", price: 2.50 },
    { id: 704, name: "Coca-Cola 600ml", emoji: "🥤", desc: "Ice cold Coca-Cola, Sprite or Fanta — your choice", price: 4.50 },
    { id: 705, name: "Sandwich — Chicken & Avo", emoji: "🥪", desc: "Pre-made chicken, avocado and salad on wholegrain bread", price: 7.50 },
  ]},
];

const locations = [
  { id: "lib", icon: "📚", name: "Borchardt Library", sub: "Level 2 Study Area" },
  { id: "acc1", icon: "🏠", name: "UniLodge", sub: "Building A, Ground Floor" },
  { id: "acc2", icon: "🏢", name: "Glenn College", sub: "Common Room" },
  { id: "union", icon: "☕", name: "Student Union", sub: "Main Building" },
  { id: "sport", icon: "🏃", name: "Sports Centre", sub: "Foyer" },
];

const pastOrders = [
  { id: 1, name: "Charlie's Kebabs", emoji: "🌯", items: "HSP, Chicken Kebab", price: "$20.80", date: "Today, 12:30 pm" },
  { id: 2, name: "Grafali's Coffee", emoji: "☕", items: "Flat White, Banana Bread", price: "$13.00", date: "Yesterday, 3:15 pm" },
  { id: 3, name: "Café Spice", emoji: "🍛", items: "Butter Chicken, Garlic Naan", price: "$17.40", date: "Mon, 1:00 pm" },
];

export default function App() {
  const [page, setPage] = useState("home");
  const [prevPage, setPrevPage] = useState("home");
  const [subPage, setSubPage] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("lib");
  const [activeCat, setActiveCat] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRider, setIsRider] = useState(false);
  const [notifSettings, setNotifSettings] = useState({ orders: true, promos: true, rider: false, system: true });
  const [paymentCards, setPaymentCards] = useState([
    { id: 1, type: "Visa", last4: "4242", expiry: "09/27", primary: true },
    { id: 2, type: "Mastercard", last4: "8810", expiry: "03/26", primary: false },
  ]);
  const [savedLocs, setSavedLocs] = useState([
    { id: "lib", icon: "📚", name: "Borchardt Library", sub: "Level 2 Study Area", fav: true },
    { id: "acc1", icon: "🏠", name: "UniLodge", sub: "Building A, Ground Floor", fav: false },
    { id: "acc2", icon: "🏢", name: "Glenn College", sub: "Common Room", fav: false },
  ]);
  const [points] = useState(180);
  const [supportMsg, setSupportMsg] = useState("");
  const [supportSent, setSupportSent] = useState(false);
  const [reportMsg, setReportMsg] = useState("");
  const [reportSent, setReportSent] = useState(false);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const addToCart = (item) => {
    setCart(prev => {
      const ex = prev.find(c => c.id === item.id);
      if (ex) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const changeQty = (id, delta) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const placeOrder = () => { setCart([]); setPage("tracking"); };

  const categories = ["All", "🥡 Chinese", "🌯 Kebabs", "🍛 Indian", "🧋 Bubble Tea", "☕ Coffee", "🛒 Groceries"];
  const filteredRests = activeCat === "All" ? restaurants : restaurants.filter(r => {
    const map = { "🥡 Chinese": 1, "🌯 Kebabs": 2, "🍛 Indian": 4, "🧋 Bubble Tea": 5, "☕ Coffee": 6, "🛒 Groceries": 7 };
    return r.id === map[activeCat];
  });

  const goSub = (s) => setSubPage(s);
  const goProfile = () => setSubPage(null);

  const BottomNav = () => (
    <div className="bottom-nav">
      {[["🏠","Home","home"],["🍴","Explore","explore"],["📦","Orders","tracking"],["👤","Profile","profile"]].map(([icon,label,pg]) => {
        const active = (label==="Profile"&&page==="profile")||(label==="Orders"&&page==="tracking")||(label==="Home"&&page==="home")||(label==="Explore"&&page==="explore");
        return (
          <div key={label} className={`bnav-item ${active?"active":""}`} {...tap(() => { setPage(pg); setSubPage(null); })}>
            <span className="bnav-icon">{icon}</span>
            <span className="bnav-label">{label}</span>
          </div>
        );
      })}
    </div>
  );

  const SubHeader = ({ title }) => (
    <div className="nav">
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <button className="back-btn" style={{margin:0}} onClick={goProfile}>← Back</button>
        <div className="nav-logo-text" style={{fontSize:16}}>{title}</div>
      </div>
    </div>
  );

  // ── SUB-PAGES ──
  const NotificationsPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Notifications" />
        <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>Push Notifications</div>
          {[
            {key:"orders", label:"Order updates", sub:"Confirmations, ETA, delivery alerts"},
            {key:"promos", label:"Deals & promotions", sub:"Daily specials and discounts"},
            {key:"rider", label:"Rider opportunities", sub:"Alerts for new delivery requests"},
            {key:"system", label:"System alerts", sub:"Account and security notices"},
          ].map(n => (
            <div key={n.key} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:"15px 16px",display:"flex",alignItems:"center",gap:14}}>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{n.label}</div>
                <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{n.sub}</div>
              </div>
              <div
                {...tap(() => setNotifSettings(p => ({...p, [n.key]: !p[n.key]})))}
                role="switch" aria-checked={notifSettings[n.key]} aria-label={n.label}
                style={{width:46,height:25,background:notifSettings[n.key]?"var(--sage)":"rgba(0,0,0,.12)",borderRadius:13,position:"relative",cursor:"pointer",transition:"background .2s",flexShrink:0}}
              >
                <div style={{position:"absolute",top:3,left:notifSettings[n.key]?22:3,width:19,height:19,background:"white",borderRadius:"50%",transition:"left .2s",boxShadow:"0 2px 5px rgba(0,0,0,.2)"}} />
              </div>
            </div>
          ))}
          <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:14,padding:16,marginTop:4}}>
            <div style={{fontSize:12,color:"var(--muted)",lineHeight:1.6}}>You have <strong style={{color:"var(--black)"}}>3 unread</strong> notifications. Check the Orders tab to see your latest updates.</div>
          </div>
        </div>
      </div>
    </div>
  );

  const PaymentPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Payment Methods" />
        <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>Saved Cards</div>
          {paymentCards.map(card => (
            <div key={card.id} style={{background:"var(--white)",border:`1.5px solid ${card.primary?"var(--gold)":"var(--border)"}`,borderRadius:14,padding:"15px 16px",display:"flex",alignItems:"center",gap:14}}>
              <div style={{width:40,height:28,background:card.type==="Visa"?"#1A1F71":"#EB001B",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:10,fontWeight:800}}>{card.type.substring(0,4).toUpperCase()}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{card.type} •••• {card.last4}</div>
                <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>Expires {card.expiry}</div>
              </div>
              {card.primary && <span style={{background:"var(--gold)",color:"var(--black)",fontSize:10,fontWeight:700,borderRadius:5,padding:"2px 7px"}}>Primary</span>}
              {!card.primary && (
                <button onClick={() => setPaymentCards(p => p.map(c => ({...c, primary: c.id === card.id})))} style={{fontSize:11,fontWeight:600,color:"var(--muted)",background:"none",border:"1px solid var(--border)",borderRadius:7,padding:"4px 10px",cursor:"pointer"}}>Set primary</button>
              )}
            </div>
          ))}
          <button style={{width:"100%",background:"var(--black)",color:"var(--cream)",border:"none",borderRadius:12,padding:14,fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:13,cursor:"pointer",marginTop:4}}>+ Add New Card</button>
          <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:20}}>🏦</span>
            <div>
              <div style={{fontWeight:600,fontSize:13}}>EFTPOS / Cash on delivery</div>
              <div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>Pay when your order arrives</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const LocationsPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Saved Locations" />
        <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>Your spots on campus</div>
          {savedLocs.map(loc => (
            <div key={loc.id} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:"14px 16px",display:"flex",alignItems:"center",gap:14}}>
              <div style={{width:40,height:40,background:"var(--surface)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{loc.icon}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{loc.name}</div>
                <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{loc.sub}</div>
              </div>
              <button onClick={() => setSavedLocs(p => p.map(l => ({...l, fav: l.id === loc.id ? !l.fav : l.fav})))} style={{background:"none",border:"none",cursor:"pointer",fontSize:18}}>
                {loc.fav ? "⭐" : "☆"}
              </button>
            </div>
          ))}
          <button style={{width:"100%",background:"var(--black)",color:"var(--cream)",border:"none",borderRadius:12,padding:14,fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:13,cursor:"pointer",marginTop:4}}>+ Add Location</button>
        </div>
      </div>
    </div>
  );

  const LoyaltyPage = () => {
    const rewards = [
      {pts:50, label:"Free delivery", icon:"🚴", redeemed:true},
      {pts:100, label:"$2 off your order", icon:"💸", redeemed:true},
      {pts:200, label:"Free drink from Matcha & More", icon:"🍵", redeemed:false},
      {pts:350, label:"Free meal up to $15", icon:"🍽️", redeemed:false},
      {pts:500, label:"Campus Crave hoodie", icon:"👕", redeemed:false},
    ];
    return (
      <div className="page">
        <div className="scrollable">
          <SubHeader title="Loyalty Points" />
          <div style={{padding:"16px 20px 24px",display:"flex",flexDirection:"column",gap:16}}>
            <div style={{background:"var(--black)",borderRadius:18,padding:"20px",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",right:-20,top:-20,width:100,height:100,background:"var(--gold)",borderRadius:"50%",opacity:.08}} />
              <div style={{fontSize:11,color:"rgba(255,255,255,.5)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",marginBottom:6}}>Your Balance</div>
              <div style={{fontFamily:"Playfair Display,serif",fontWeight:700,fontSize:48,color:"var(--gold)",lineHeight:1}}>{points}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.5)",marginTop:4}}>points · earn 10 pts per order</div>
              <div style={{marginTop:16,background:"rgba(255,255,255,.08)",borderRadius:10,padding:"10px 14px",fontSize:12,color:"rgba(255,255,255,.7)"}}>
                You need <strong style={{color:"var(--gold)"}}>20 more points</strong> to unlock a free drink 🍵
              </div>
            </div>
            <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>Rewards</div>
            {rewards.map(r => (
              <div key={r.label} style={{background:"var(--white)",border:`1px solid ${r.pts <= points ? "var(--gold)" : "var(--border)"}`,borderRadius:14,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,opacity:r.pts > points ? 0.55 : 1}}>
                <div style={{fontSize:24,width:44,height:44,background:"var(--surface)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center"}}>{r.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:14}}>{r.label}</div>
                  <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{r.pts} pts</div>
                </div>
                {r.redeemed ? <span style={{fontSize:10,fontWeight:700,color:"var(--green)",background:"#EDF4EC",borderRadius:5,padding:"2px 8px",letterSpacing:.3}}>REDEEMED</span>
                : r.pts <= points ? <button style={{background:"var(--black)",color:"var(--cream)",border:"none",borderRadius:8,padding:"6px 12px",fontSize:11,fontWeight:700,cursor:"pointer"}}>Redeem</button>
                : <span style={{fontSize:10,color:"var(--muted)",fontWeight:600}}>{r.pts - points} more pts</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const StudentIDPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Student ID" />
        <div style={{padding:"20px",display:"flex",flexDirection:"column",gap:16,alignItems:"center"}}>
          <div style={{background:"var(--black)",borderRadius:20,padding:"28px 24px",width:"100%",position:"relative",overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,.18)"}}>
            <div style={{position:"absolute",right:-30,top:-30,width:120,height:120,background:"var(--gold)",borderRadius:"50%",opacity:.08}} />
            <div style={{position:"absolute",left:-20,bottom:-40,width:100,height:100,background:"var(--sage)",borderRadius:"50%",opacity:.08}} />
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,position:"relative",zIndex:1}}>
              <div style={{fontFamily:"Playfair Display,serif",fontWeight:700,fontSize:16,color:"var(--gold)"}}>Campus Crave</div>
              <div style={{fontSize:20}}>🎓</div>
            </div>
            <div style={{width:52,height:52,borderRadius:"50%",background:"linear-gradient(135deg,var(--gold),#E8C97A)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--black)",fontFamily:"Playfair Display,serif",fontWeight:700,fontSize:20,marginBottom:14,border:"2px solid rgba(255,255,255,.2)"}}>IH</div>
            <div style={{color:"white",fontFamily:"Playfair Display,serif",fontWeight:700,fontSize:20,marginBottom:4}}>Ishaan Hans</div>
            <div style={{color:"rgba(255,255,255,.5)",fontSize:12,marginBottom:16}}>student@example.com</div>
            <div style={{display:"flex",gap:12}}>
              <div style={{background:"rgba(255,255,255,.08)",borderRadius:8,padding:"8px 14px"}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Student ID</div>
                <div style={{fontSize:14,fontWeight:700,color:"white",fontFamily:"monospace"}}>00000000</div>
              </div>
              <div style={{background:"rgba(255,255,255,.08)",borderRadius:8,padding:"8px 14px"}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Year</div>
                <div style={{fontSize:14,fontWeight:700,color:"white"}}>3rd · IT</div>
              </div>
              <div style={{background:"rgba(212,168,67,.15)",borderRadius:8,padding:"8px 14px",border:"1px solid rgba(212,168,67,.3)"}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Status</div>
                <div style={{fontSize:14,fontWeight:700,color:"var(--gold)"}}>✓ Active</div>
              </div>
            </div>
          </div>
          <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:14,padding:16,width:"100%",fontSize:12,color:"var(--muted)",lineHeight:1.7}}>
            Your student ID is verified with <strong style={{color:"var(--black)"}}>La Trobe University</strong>. This gives you access to student-only pricing and the ability to become a rider.
          </div>
        </div>
      </div>
    </div>
  );

  const HelpPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Help & Support" />
        <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>Common Questions</div>
          {[
            {q:"How long does delivery take?", a:"Most orders are delivered within 5–18 minutes depending on your location and restaurant wait time."},
            {q:"Can I cancel my order?", a:"You can cancel within 2 minutes of placing your order. After that the restaurant has started preparing."},
            {q:"How do I become a rider?", a:"Toggle on Rider Mode in your profile. You'll receive delivery requests during your free periods."},
            {q:"How are points earned?", a:"You earn 10 loyalty points for every order placed. Points can be redeemed for free items and discounts."},
          ].map((item, i) => (
            <div key={i} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:"14px 16px"}}>
              <div style={{fontWeight:600,fontSize:13,marginBottom:6}}>❓ {item.q}</div>
              <div style={{fontSize:12,color:"var(--muted)",lineHeight:1.6}}>{item.a}</div>
            </div>
          ))}
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"8px 0 4px"}}>Send us a message</div>
          {supportSent ? (
            <div style={{background:"#EDF4EC",border:"1px solid #B6D9C0",borderRadius:14,padding:20,textAlign:"center"}}>
              <div style={{fontSize:28,marginBottom:8}}>✅</div>
              <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>Message sent!</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>We'll get back to you within 24 hours.</div>
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <textarea value={supportMsg} onChange={e => setSupportMsg(e.target.value)} placeholder="Describe your issue or question..." style={{width:"100%",padding:"12px 14px",border:"1.5px solid var(--border)",borderRadius:12,fontFamily:"Inter,sans-serif",fontSize:13,resize:"none",height:100,outline:"none",background:"var(--white)"}} />
              <button onClick={() => { if(supportMsg.trim()) setSupportSent(true); }} style={{background:"var(--black)",color:"var(--cream)",border:"none",borderRadius:12,padding:14,fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:13,cursor:"pointer"}}>Send Message</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const ReportPage = () => (
    <div className="page">
      <div className="scrollable">
        <SubHeader title="Report an Issue" />
        <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",padding:"4px 0"}}>What went wrong?</div>
          {["My order didn't arrive","Wrong items delivered","Rider was late or rude","I was charged incorrectly","App / technical issue","Other"].map((opt, i) => (
            <div key={i} {...tap(() => setReportMsg(opt))} style={{background:"var(--white)",border:`1.5px solid ${reportMsg===opt?"var(--gold)":"var(--border)"}`,borderRadius:12,padding:"12px 16px",cursor:"pointer",fontSize:13,fontWeight:reportMsg===opt?600:400,color:reportMsg===opt?"var(--black)":"var(--muted)",transition:"all .15s"}}>
              {reportMsg === opt ? "✓ " : ""}{opt}
            </div>
          ))}
          {reportSent ? (
            <div style={{background:"#EDF4EC",border:"1px solid #B6D9C0",borderRadius:14,padding:20,textAlign:"center",marginTop:4}}>
              <div style={{fontSize:28,marginBottom:8}}>✅</div>
              <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>Report submitted</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>Our team will review this within 24 hours.</div>
            </div>
          ) : (
            <button onClick={() => { if(reportMsg) setReportSent(true); }} disabled={!reportMsg} style={{background:reportMsg?"var(--black)":"var(--border)",color:reportMsg?"var(--cream)":"var(--muted)",border:"none",borderRadius:12,padding:14,fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:13,cursor:reportMsg?"pointer":"default",marginTop:4,transition:"background .2s"}}>Submit Report</button>
          )}
        </div>
      </div>
    </div>
  );

  // Render sub-pages when active
  if (page === "profile" && subPage === "notifications") return <><style>{styles}</style><div className="app">{NotificationsPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "payment") return <><style>{styles}</style><div className="app">{PaymentPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "locations") return <><style>{styles}</style><div className="app">{LocationsPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "loyalty") return <><style>{styles}</style><div className="app">{LoyaltyPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "studentid") return <><style>{styles}</style><div className="app">{StudentIDPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "help") return <><style>{styles}</style><div className="app">{HelpPage()}<BottomNav /></div></>;
  if (page === "profile" && subPage === "report") return <><style>{styles}</style><div className="app">{ReportPage()}<BottomNav /></div></>;

  return (
    <>
      <style>{styles}</style>
      <div className="app">

        {/* ═══ HOME ═══ */}
        {page === "home" && (
          <div className="page">
            <div className="scrollable">
              <div className="nav">
                <Logo />
                <div className="nav-right">
                  <button className="cart-btn" onClick={() => setPage("cart")}>
                    🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </button>
                  <div className="nav-avatar" {...tap(() => setPage("profile"))}>IH</div>
                </div>
              </div>

              <div className="hero">
                <div className="location-pill"><span className="dot" />La Trobe University · Bundoora</div>
                <h1>Hungry between<br /><em>classes?</em> We've got you.</h1>
                <p>Order from the Agora. Delivered by your fellow students.</p>
                <div className="search-bar">
                  <span style={{color:"var(--muted)"}}>🔍</span>
                  <input placeholder="Search restaurants or dishes..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
              </div>

              <div className="info-strip">
                <div className="info-chip">⚡ 5–18 min</div>
                <div className="info-chip">🎓 Students only</div>
                <div className="info-chip">💸 No markup</div>
                <div className="info-chip">📍 On-campus</div>
              </div>

              <div className="deal-banner">
                <div className="deal-tag">Today's Deal</div>
                <div className="deal-title">Free delivery<br />before 11 am</div>
                <div className="deal-sub">Early bird gets the savings ☀️</div>
                <button className="deal-btn">Order Now</button>
                <span className="deal-emoji">🐦</span>
              </div>

              <div className="cats">
                {categories.map(c => (
                  <div key={c} className={`cat-pill ${activeCat===c?"active":""}`} {...tap(() => setActiveCat(c))}>{c}</div>
                ))}
              </div>

              <div className="section">
                <div className="section-header">
                  <div className="section-title">Restaurants</div>
                  <div className="see-all" {...tap(() => setPage("explore"))}>View All</div>
                </div>
              </div>

              <div className="restaurant-scroll">
                {filteredRests.map(r => (
                  <div key={r.id} className="r-card" {...tap(() => { setSelectedRestaurant(r); setPrevPage(page); setPage("menu"); })}>
                    <div className="r-card-img">{r.emoji}</div>
                    <div className="r-card-body">
                      <div className="r-card-name">{r.name} {r.badge && <span className="r-badge">{r.badge}</span>}</div>
                      <div className="r-card-tags">{r.tags}</div>
                      <div className="r-card-footer">
                        <div className="r-card-time">⏱ {r.time} min</div>
                        <div className="r-card-rating">⭐ {r.rating}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rider-promo">
                <div className="rider-promo-text">
                  <div className="rider-promo-title">Earn between classes</div>
                  <div className="rider-promo-sub">No car needed. Just your student ID and a free period. Average $18–25/hr.</div>
                  <button className="rider-promo-btn" onClick={() => setPage("profile")}>Become a Rider →</button>
                </div>
                <div className="rider-promo-icon">🚲</div>
              </div>
            </div>
            <BottomNav />
          </div>
        )}

        {/* ═══ EXPLORE ═══ */}
        {page === "explore" && (
          <div className="page">
            <div className="scrollable">
              <div className="nav">
                <Logo />
                <div className="nav-right">
                  <button className="cart-btn" onClick={() => setPage("cart")}>
                    🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </button>
                </div>
              </div>
              <div style={{padding:"8px 20px 16px"}}>
                <div style={{fontFamily:"Playfair Display,serif",fontWeight:800,fontSize:28,letterSpacing:"-.5px",marginBottom:6}}>Explore</div>
                <div style={{fontSize:13,color:"var(--muted)",marginBottom:14}}>Browse all restaurants and dishes</div>
                <div className="search-bar">
                  <span style={{color:"var(--muted)"}}>🔍</span>
                  <input placeholder="Search dishes, restaurants..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  {searchQuery && <span {...tap(() => setSearchQuery(""))} style={{cursor:"pointer",color:"var(--muted)",fontSize:16}}>✕</span>}
                </div>
              </div>

              {/* Filter pills */}
              <div className="cats" style={{paddingTop:0}}>
                {["All","🥡 Chinese","🌯 Kebabs","🍛 Indian","🧋 Bubble Tea","☕ Coffee","🛒 Groceries"].map(c => (
                  <div key={c} className={`cat-pill ${activeCat===c?"active":""}`} {...tap(() => setActiveCat(c))}>{c}</div>
                ))}
              </div>

              {/* Restaurants section */}
              {!searchQuery && (
                <>
                  <div className="section" style={{paddingBottom:12}}>
                    <div className="section-header">
                      <div className="section-title">All Restaurants</div>
                      <div style={{fontSize:11,color:"var(--muted)"}}>{filteredRests.length} open now</div>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:10}}>
                      {filteredRests.map(r => (
                        <div key={r.id} {...tap(() => { setSelectedRestaurant(r); setPrevPage(page); setPage("menu"); })}
                          style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:16,padding:14,display:"flex",alignItems:"center",gap:14,cursor:"pointer",transition:"border-color .15s"}}
                          onMouseOver={e => e.currentTarget.style.borderColor="var(--gold)"}
                          onMouseOut={e => e.currentTarget.style.borderColor="var(--border)"}
                        >
                          <div style={{width:56,height:56,background:"var(--surface)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0}}>{r.emoji}</div>
                          <div style={{flex:1}}>
                            <div style={{fontFamily:"Playfair Display,serif",fontWeight:700,fontSize:15,marginBottom:3}}>{r.name} {r.badge && <span className="r-badge">{r.badge}</span>}</div>
                            <div style={{fontSize:11,color:"var(--muted)",marginBottom:6}}>{r.tags}</div>
                            <div style={{display:"flex",gap:12,fontSize:11,fontWeight:600}}>
                              <span>⏱ {r.time} min</span>
                              <span>⭐ {r.rating}</span>
                              <span style={{color:"var(--green)"}}>● Open</span>
                            </div>
                          </div>
                          <span style={{color:"var(--border)",fontSize:18}}>›</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* All dishes */}
                  <div className="section" style={{paddingBottom:20}}>
                    <div className="section-header">
                      <div className="section-title">Popular Dishes</div>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:10}}>
                      {[
                        { id: 201, name: "Chicken Kebab", emoji: "🌯", desc: "Grilled chicken, garlic sauce, salad, pita", price: 12.00, restaurant: "Charlie's Kebabs", restaurantEmoji: "🌯" },
                        { id: 101, name: "Fried Rice", emoji: "🍳", desc: "Wok-tossed egg fried rice with vegetables", price: 10.90, restaurant: "Grain Express", restaurantEmoji: "🥡" },
                        { id: 501, name: "Brown Sugar Milk Tea", emoji: "🧋", desc: "Tiger sugar boba with fresh milk and tapioca pearls", price: 7.50, restaurant: "Sharetea", restaurantEmoji: "🧋" },
                        { id: 601, name: "Flat White", emoji: "☕", desc: "Double ristretto, silky steamed milk, house roast", price: 5.00, restaurant: "Grafali's Coffee", restaurantEmoji: "☕" },
                        { id: 202, name: "HSP", emoji: "🍟", desc: "Halal snack pack — chips, meat, cheese, chilli & garlic sauce", price: 14.00, restaurant: "Charlie's Kebabs", restaurantEmoji: "🌯" },
                        { id: 401, name: "Butter Chicken", emoji: "🍗", desc: "Slow-cooked in rich tomato and cream sauce, basmati rice", price: 13.90, restaurant: "Café Spice", restaurantEmoji: "🍛" },
                        { id: 301, name: "Chicken & Bacon Ranch", emoji: "🥖", desc: "6-inch sub, chicken strips, bacon, ranch, fresh veggies", price: 10.50, restaurant: "Subway", restaurantEmoji: "🥖" },
                        { id: 701, name: "Up & Go", emoji: "🥤", desc: "Chilled breakfast drink, 350ml", price: 3.50, restaurant: "IGA", restaurantEmoji: "🛒" },
                      ].map(item => {
                        const inCart = cart.find(c => c.id === item.id);
                        return (
                          <div key={item.id} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:13,display:"flex",gap:12,alignItems:"center"}}>
                            <div style={{width:52,height:52,background:"var(--surface)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>{item.emoji}</div>
                            <div style={{flex:1}}>
                              <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{item.name}</div>
                              <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>{item.restaurantEmoji} {item.restaurant}</div>
                              <div style={{fontWeight:700,fontSize:13}}>${item.price.toFixed(2)}</div>
                            </div>
                            <button className={`add-btn ${inCart?"added":""}`} onClick={() => addToCart(item)}>{inCart?"✓":"+"}</button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Search results */}
              {searchQuery && (() => {
                const q = searchQuery.toLowerCase();
                const matchedDishes = restaurants.flatMap(r => r.items.filter(i => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)).map(i => ({...i, restaurant: r.name, restaurantEmoji: r.emoji})));
                const matchedRests = restaurants.filter(r => r.name.toLowerCase().includes(q) || r.tags.toLowerCase().includes(q));
                const noResults = matchedDishes.length === 0 && matchedRests.length === 0;
                return (
                  <div style={{padding:"0 20px 24px"}}>
                    {noResults && (
                      <div className="empty" style={{padding:"40px 0"}}>
                        <div className="empty-icon">🔍</div>
                        <div className="empty-title">No results</div>
                        <div className="empty-sub">Try searching for "burger", "curry" or "matcha"</div>
                      </div>
                    )}
                    {matchedRests.length > 0 && (
                      <>
                        <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>Restaurants</div>
                        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:16}}>
                          {matchedRests.map(r => (
                            <div key={r.id} {...tap(() => { setSelectedRestaurant(r); setPrevPage(page); setPage("menu"); })}
                              style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:13,display:"flex",alignItems:"center",gap:12,cursor:"pointer"}}>
                              <div style={{width:48,height:48,background:"var(--surface)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{r.emoji}</div>
                              <div style={{flex:1}}>
                                <div style={{fontWeight:600,fontSize:14}}>{r.name}</div>
                                <div style={{fontSize:11,color:"var(--muted)"}}>{r.tags}</div>
                              </div>
                              <span style={{color:"var(--border)",fontSize:18}}>›</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    {matchedDishes.length > 0 && (
                      <>
                        <div style={{fontSize:12,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>Dishes</div>
                        <div style={{display:"flex",flexDirection:"column",gap:10}}>
                          {matchedDishes.map(item => {
                            const inCart = cart.find(c => c.id === item.id);
                            return (
                              <div key={item.id} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:14,padding:13,display:"flex",gap:12,alignItems:"center"}}>
                                <div style={{width:52,height:52,background:"var(--surface)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>{item.emoji}</div>
                                <div style={{flex:1}}>
                                  <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{item.name}</div>
                                  <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>{item.restaurantEmoji} {item.restaurant}</div>
                                  <div style={{fontWeight:700,fontSize:13}}>${item.price.toFixed(2)}</div>
                                </div>
                                <button className={`add-btn ${inCart?"added":""}`} onClick={() => addToCart(item)}>{inCart?"✓":"+"}</button>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}
            </div>
            <BottomNav />
          </div>
        )}

        {/* ═══ MENU ═══ */}
        {page === "menu" && selectedRestaurant && (
          <div className="page">
            <div className="menu-header">
              <button className="back-btn" onClick={() => setPage(prevPage)}>← Back</button>
              <div className="menu-hero">
                <div className="menu-icon">{selectedRestaurant.emoji}</div>
                <div>
                  <div className="menu-name">{selectedRestaurant.name}</div>
                  <div className="menu-meta">
                    <span>⭐ {selectedRestaurant.rating}</span>
                    <span>⏱ {selectedRestaurant.time} min</span>
                    <span>📍 Agora</span>
                  </div>
                </div>
              </div>
              <div className="menu-cats">
                {["All Items","Popular","Specials"].map(c => (
                  <div key={c} className={`menu-cat-tab ${c==="All Items"?"active":""}`}>{c}</div>
                ))}
              </div>
            </div>
            <div className="scrollable">
              <div className="menu-items">
                {selectedRestaurant.items.map(item => {
                  const inCart = cart.find(c => c.id === item.id);
                  return (
                    <div key={item.id} className="menu-item">
                      <div className="item-img">{item.emoji}</div>
                      <div className="item-info">
                        <div className="item-name">{item.name}</div>
                        <div className="item-desc">{item.desc}</div>
                        <div className="item-footer">
                          <div className="item-price">${item.price.toFixed(2)}</div>
                          <button className={`add-btn ${inCart?"added":""}`} onClick={() => addToCart(item)}>{inCart?"✓":"+"}</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {cartCount > 0 && (
              <div style={{padding:"12px 20px 20px"}}>
                <button className="place-order-btn" onClick={() => setPage("cart")}>
                  View Cart · {cartCount} item{cartCount>1?"s":""} · ${cartTotal.toFixed(2)}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ═══ CART ═══ */}
        {page === "cart" && (
          <div className="page">
            <div className="scrollable">
              <div className="cart-page">
                <button className="back-btn" onClick={() => setPage("home")}>← Back</button>
                <div className="cart-title">Your Order</div>
                <div className="cart-sub">Review items and choose your delivery spot</div>
                {cart.length === 0 ? (
                  <div className="empty">
                    <div className="empty-icon">🛒</div>
                    <div className="empty-title">Your cart is empty</div>
                    <div className="empty-sub">Browse the Agora restaurants and add something delicious.</div>
                    <button className="browse-btn" onClick={() => setPage("home")}>Browse Restaurants</button>
                  </div>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map(item => (
                        <div key={item.id} className="cart-item">
                          <div className="cart-item-emoji">{item.emoji}</div>
                          <div className="cart-item-info">
                            <div className="cart-item-name">{item.name}</div>
                            <div className="cart-item-price">${item.price.toFixed(2)} each</div>
                          </div>
                          <div className="qty-ctrl">
                            <button className="qty-btn" onClick={() => changeQty(item.id, -1)}>−</button>
                            <span className="qty-num">{item.qty}</span>
                            <button className="qty-btn" onClick={() => changeQty(item.id, 1)}>+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="delivery-card">
                      <div className="delivery-card-title">Deliver to</div>
                      <div className="location-opts">
                        {locations.map(loc => (
                          <div key={loc.id} className={`loc-opt ${selectedLocation===loc.id?"selected":""}`} {...tap(() => setSelectedLocation(loc.id))}>
                            <span className="loc-opt-icon">{loc.icon}</span>
                            <span className="loc-opt-name">{loc.name}</span>
                            <span className="loc-opt-sub">{loc.sub}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="summary">
                      <div className="summary-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
                      <div className="summary-row"><span>Delivery fee</span><span>$2.00</span></div>
                      <div className="summary-row promo"><span>Student discount</span><span>−$1.00</span></div>
                      <div className="summary-row total"><span>Total</span><span>${(cartTotal+1).toFixed(2)}</span></div>
                    </div>
                    <button className="place-order-btn" onClick={placeOrder}>Place Order · ${(cartTotal+1).toFixed(2)}</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══ TRACKING ═══ */}
        {page === "tracking" && (
          <div className="page">
            <div className="scrollable">
              <div className="tracking-page">
                <div className="nav" style={{padding:"0 0 16px"}}><Logo /></div>
                <div className="tracking-status">
                  <div className="tracking-tag"><span className="tracking-live-dot" />Live Tracking</div>
                  <div className="tracking-title">On the way!</div>
                  <div className="tracking-sub">Your order is being picked up right now</div>
                  <div className="eta">
                    <div><div className="eta-val">8</div><div className="eta-label">mins away</div></div>
                    <div><div className="eta-val">📚</div><div className="eta-label">Borchardt Library</div></div>
                  </div>
                </div>
                <div className="steps">
                  {[
                    {icon:"✓",label:"Order Confirmed",time:"Just now",status:"done"},
                    {icon:"👨‍🍳",label:"Restaurant preparing",time:"~3 min",status:"done"},
                    {icon:"🚴",label:"Rider picking up",time:"Now",status:"active"},
                    {icon:"📦",label:"On the way to you",time:"~8 min",status:"pending"},
                    {icon:"🎉",label:"Delivered",time:"~10 min",status:"pending"},
                  ].map((s,i) => (
                    <div key={i} className="step">
                      <div className={`step-dot ${s.status}`}>{s.icon}</div>
                      <div>
                        <div className={`step-name ${s.status==="pending"?"pending":""}`}>{s.label}</div>
                        <div className="step-time">{s.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rider-card">
                  <div className="rider-avatar">JT</div>
                  <div className="rider-info">
                    <div className="rider-name">James T.</div>
                    <div className="rider-sub">2nd Year · Computer Science</div>
                    <div className="rider-rating">⭐ 4.9 · 47 deliveries</div>
                  </div>
                  <button className="contact-btn">💬 Chat</button>
                </div>
                <button className="place-order-btn" onClick={() => setPage("home")}>Back to Home</button>
              </div>
            </div>
            <BottomNav />
          </div>
        )}

        {/* ═══ PROFILE ═══ */}
        {page === "profile" && !subPage && (
          <div className="page">
            <div className="scrollable">
              <div className="profile-page">
                <div className="profile-header">
                  <div className="profile-header-top">
                    <div className="profile-header-title">My Profile</div>
                    <button className="edit-btn">Edit</button>
                  </div>
                </div>

                <div className="profile-card">
                  <div className="profile-big-avatar">IH</div>
                  <div style={{flex:1}}>
                    <div className="profile-name">Ishaan Hans</div>
                    <div className="profile-email">student@example.com</div>
                    <div className="profile-badges">
                      <span className="profile-badge">🎓 3rd Year</span>
                      <span className="profile-badge">💻 IT</span>
                      <span className="profile-badge">⭐ 4.8</span>
                    </div>
                  </div>
                </div>

                <div className="stats-row">
                  <div className="stat-card"><div className="stat-val">23</div><div className="stat-label">Orders</div></div>
                  <div className="stat-card"><div className="stat-val">$14</div><div className="stat-label">Avg Spend</div></div>
                  <div className="stat-card"><div className="stat-val">180</div><div className="stat-label">Points</div><div className="stat-sub">Redeem →</div></div>
                </div>

                <div className="rider-toggle" {...tap(() => setIsRider(!isRider))}>
                  <span style={{fontSize:26}}>🚲</span>
                  <div style={{flex:1}}>
                    <div className="rider-toggle-title">Rider Mode</div>
                    <div className="rider-toggle-sub">{isRider?"You're available for deliveries":"Earn money between classes"}</div>
                  </div>
                  <div className={`toggle-switch ${isRider?"on":""}`}><div className="toggle-knob" /></div>
                </div>

                <div className="profile-section">
                  <div className="profile-section-title">Recent Orders</div>
                  <div className="order-history">
                    {pastOrders.map(o => (
                      <div key={o.id} className="oh-card">
                        <div className="oh-emoji">{o.emoji}</div>
                        <div className="oh-info">
                          <div className="oh-name">{o.name}</div>
                          <div className="oh-meta">{o.items}</div>
                          <span className="oh-status delivered">Delivered</span>
                        </div>
                        <div style={{textAlign:"right"}}>
                          <div className="oh-price">{o.price}</div>
                          <div className="oh-date">{o.date}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="profile-section">
                  <div className="profile-section-title">Account</div>
                  <div className="profile-menu">
                    {[
                      {icon:"🔔",bg:"neutral",name:"Notifications",sub:"Manage your alerts",tag:"3 new",action:"notifications"},
                      {icon:"💳",bg:"neutral",name:"Payment Methods",sub:"Cards & digital wallet",action:"payment"},
                      {icon:"📍",bg:"sage",name:"Saved Locations",sub:"Library, UniLodge...",action:"locations"},
                      {icon:"⭐",bg:"gold",name:"Loyalty Points",sub:"180 pts · Redeem rewards",tag:"180 pts",action:"loyalty"},
                      {icon:"🎓",bg:"neutral",name:"Student ID",sub:"Verified · 00000000",action:"studentid"},
                      {icon:"🛡️",bg:"neutral",name:"Privacy & Safety",sub:"Data and permissions"},
                    ].map(item => (
                      <div key={item.name} className="profile-menu-item" {...tap(() => item.action && goSub(item.action))}>
                        <div className={`pmi-icon ${item.bg}`}>{item.icon}</div>
                        <div className="pmi-text">
                          <div className="pmi-name">{item.name}</div>
                          <div className="pmi-sub">{item.sub}</div>
                        </div>
                        {item.tag && <span className="pmi-tag">{item.tag}</span>}
                        <span className="pmi-arrow">›</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="profile-section">
                  <div className="profile-section-title">Support</div>
                  <div className="profile-menu">
                    {[
                      {icon:"💬",bg:"sage",name:"Help & Support",sub:"FAQs and live chat",action:"help"},
                      {icon:"⚠️",bg:"neutral",name:"Report an Issue",sub:"Problem with an order?",action:"report"},
                    ].map(item => (
                      <div key={item.name} className="profile-menu-item" {...tap(() => item.action && goSub(item.action))}>
                        <div className={`pmi-icon ${item.bg}`}>{item.icon}</div>
                        <div className="pmi-text">
                          <div className="pmi-name">{item.name}</div>
                          <div className="pmi-sub">{item.sub}</div>
                        </div>
                        <span className="pmi-arrow">›</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className="logout-btn">Log Out</button>
              </div>
            </div>
            <BottomNav />
          </div>
        )}

      </div>
    </>
  );
}