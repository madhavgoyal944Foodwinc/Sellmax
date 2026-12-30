'use client';
import { useEffect, useState } from 'react';
import type { SiteData } from '@/app/sites/[slug]/types';
import { resolveTheme } from '@/app/sites/[slug]/applyAiTheme';
import LeadForm from '@/app/sites/[slug]/LeadForm';
import VisitTracker from '@/app/sites/[slug]/VisitTracker';

export default function GiftStoreTemplate({ site }: { site: SiteData }) {
  const t = resolveTheme(site);

  // Warm editorial palette — works over any AI theme
  const primary   = t.primary;
  const accent    = t.secondary;
  const cream     = '#FAF7F3';
  const border    = '#EDE3D8';
  const dark      = '#1C1410';
  const muted     = '#8C7B6E';

  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [showLead,  setShowLead]  = useState(false);
  const [showAnn,   setShowAnn]   = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const products = site.products.length > 0 ? site.products : DEMO_PRODUCTS;
  const wa = site.waLink;

  return (
    <>
      <VisitTracker slug={site.slug} />

      {/* Load Google Fonts — Playfair Display for headings, DM Sans for body */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&family=DM+Sans:wght@300;400;500;600;700&display=swap"
      />

      <style suppressHydrationWarning>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          font-family: 'DM Sans', system-ui, sans-serif;
          background: #fff; color: ${dark};
          overflow-x: hidden; -webkit-font-smoothing: antialiased;
        }
        a { text-decoration: none; color: inherit; }
        img { display: block; max-width: 100%; }
        button { font-family: inherit; }

        /* ── ANNOUNCEMENT BAR ── */
        .n-ann {
          background: ${primary}; color: #fff;
          text-align: center; padding: 0.55rem 1rem;
          font-size: 0.8rem; font-weight: 500; letter-spacing: 0.01em;
          position: relative; z-index: 200;
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
        }
        .n-ann a { font-weight: 700; text-decoration: underline; opacity: 0.9; }
        .n-ann-close {
          position: absolute; right: 1rem; top: 50%; transform: translateY(-50%);
          background: none; border: none; color: rgba(255,255,255,0.7);
          cursor: pointer; font-size: 1rem; line-height: 1; padding: 0.2rem;
        }

        /* ── NAV ── */
        .n-nav {
          position: sticky; top: 0; left: 0; right: 0; z-index: 100;
          background: rgba(255,255,255,0.97);
          border-bottom: 1px solid ${border};
          backdrop-filter: blur(12px);
          transition: box-shadow 0.3s;
        }
        .n-nav.scrolled { box-shadow: 0 1px 20px rgba(0,0,0,0.07); }
        .n-nav-inner {
          max-width: 1280px; margin: 0 auto; padding: 0 2rem;
          height: 68px; display: flex; align-items: center; gap: 2rem;
        }
        .n-logo {
          font-family: 'Playfair Display', serif;
          font-size: 1.5rem; font-weight: 700; color: ${dark};
          letter-spacing: -0.01em; flex-shrink: 0;
          display: flex; align-items: center; gap: 0.5rem;
        }
        .n-logo-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: ${primary}; display: inline-block;
        }
        .n-nav-links {
          display: flex; align-items: center; gap: 2rem;
          margin: 0 auto;
        }
        .n-nav-links a {
          font-size: 0.88rem; font-weight: 500; color: ${muted};
          letter-spacing: 0.01em; transition: color 0.2s;
          white-space: nowrap;
        }
        .n-nav-links a:hover { color: ${dark}; }
        .n-nav-actions { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; }
        .n-btn-ghost {
          font-size: 0.85rem; font-weight: 600; color: ${muted};
          background: none; border: 1.5px solid ${border};
          padding: 0.5rem 1.1rem; border-radius: 100px; cursor: pointer;
          transition: all 0.2s; white-space: nowrap;
        }
        .n-btn-ghost:hover { border-color: ${primary}; color: ${primary}; }
        .n-btn-primary {
          font-size: 0.85rem; font-weight: 700; color: #fff;
          background: ${primary}; border: none;
          padding: 0.55rem 1.3rem; border-radius: 100px; cursor: pointer;
          transition: all 0.25s; white-space: nowrap;
          box-shadow: 0 2px 10px rgba(0,0,0,0.12);
        }
        .n-btn-primary:hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
        .n-hamburger {
          display: none; flex-direction: column; gap: 5px;
          background: none; border: none; cursor: pointer; padding: 4px; margin-left: auto;
        }
        .n-hamburger span {
          display: block; width: 22px; height: 1.5px;
          background: ${dark}; border-radius: 2px; transition: all 0.3s;
        }

        /* Mobile nav */
        @media (max-width: 900px) {
          .n-nav-links { display: none; }
          .n-nav-links.open {
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            position: fixed; inset: 0; background: rgba(255,255,255,0.98);
            backdrop-filter: blur(16px); z-index: 999; gap: 2.5rem;
          }
          .n-nav-links.open a { font-size: 1.4rem; color: ${dark}; font-weight: 600; }
          .n-hamburger { display: flex; }
          .n-nav-actions .n-btn-ghost { display: none; }
        }

        /* ── HERO ── */
        .n-hero {
          background: ${cream};
          min-height: calc(90vh - 68px);
          display: grid; grid-template-columns: 1fr 1fr;
          align-items: center; gap: 0;
          overflow: hidden; position: relative;
        }
        .n-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 80% at 70% 50%, rgba(200,149,106,0.08) 0%, transparent 60%);
          pointer-events: none;
        }
        .n-hero-left {
          padding: 5rem 4rem 5rem 7vw;
          position: relative; z-index: 1;
        }
        .n-hero-tag {
          display: inline-flex; align-items: center; gap: 7px;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
          color: ${primary}; background: rgba(200,149,106,0.1);
          border: 1px solid rgba(200,149,106,0.25);
          padding: 0.4em 0.9em; border-radius: 100px; margin-bottom: 1.5rem;
        }
        .n-hero-tag-dot {
          width: 5px; height: 5px; border-radius: 50%; background: ${primary};
          animation: ndot 2.5s ease-in-out infinite;
        }
        @keyframes ndot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(1.6)} }
        .n-hero-h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.8rem, 5vw, 4.2rem); font-weight: 700; line-height: 1.1;
          color: ${dark}; letter-spacing: -0.02em; margin-bottom: 1.4rem;
        }
        .n-hero-h1 em { font-style: italic; color: ${primary}; }
        .n-hero-p {
          font-size: 1.05rem; color: ${muted}; line-height: 1.75;
          max-width: 440px; margin-bottom: 2.2rem;
        }
        .n-hero-actions { display: flex; gap: 0.9rem; flex-wrap: wrap; margin-bottom: 2.5rem; }
        .n-cta-main {
          display: inline-flex; align-items: center; gap: 8px;
          background: ${dark}; color: #fff;
          padding: 0.9rem 2rem; border-radius: 100px;
          font-weight: 700; font-size: 0.95rem; cursor: pointer; border: none;
          transition: all 0.25s;
          box-shadow: 0 4px 20px rgba(28,20,16,0.2);
        }
        .n-cta-main:hover { background: ${primary}; transform: translateY(-2px); box-shadow: 0 8px 28px rgba(200,149,106,0.35); }
        .n-cta-wa {
          display: inline-flex; align-items: center; gap: 8px;
          background: #25D366; color: #fff;
          padding: 0.9rem 1.8rem; border-radius: 100px;
          font-weight: 700; font-size: 0.95rem;
          transition: all 0.25s;
          box-shadow: 0 4px 16px rgba(37,211,102,0.3);
        }
        .n-cta-wa:hover { opacity: 0.9; transform: translateY(-2px); }
        .n-cta-outline {
          display: inline-flex; align-items: center; gap: 8px;
          background: transparent; color: ${dark};
          padding: 0.9rem 1.8rem; border-radius: 100px;
          font-weight: 600; font-size: 0.95rem;
          border: 1.5px solid ${border}; cursor: pointer;
          transition: all 0.25s;
        }
        .n-cta-outline:hover { border-color: ${primary}; color: ${primary}; }
        .n-hero-trust {
          display: flex; gap: 1.5rem; flex-wrap: wrap;
        }
        .n-trust-pill {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.8rem; font-weight: 500; color: ${muted};
        }
        .n-trust-pill-icon { font-size: 0.95rem; }
        /* Hero right visual */
        .n-hero-right {
          position: relative; height: 100%;
          min-height: calc(90vh - 68px);
          overflow: hidden;
        }
        .n-hero-mosaic {
          position: absolute; inset: 0;
          display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
          gap: 2px; background: #e8ddd4;
        }
        .n-mosaic-cell {
          display: flex; align-items: center; justify-content: center;
          font-size: 4rem;
          transition: transform 0.6s cubic-bezier(0.23,1,0.32,1);
        }
        .n-mosaic-cell:hover { transform: scale(1.04); }
        .n-mosaic-cell:nth-child(1) { background: #f5ede5; }
        .n-mosaic-cell:nth-child(2) { background: #ecddd3; }
        .n-mosaic-cell:nth-child(3) { background: #e8d6c8; }
        .n-mosaic-cell:nth-child(4) { background: #f0e6dc; }
        .n-mosaic-label {
          position: absolute; bottom: 2rem; left: 2rem; right: 2rem;
          display: flex; gap: 0.75rem;
        }
        .n-mosaic-badge {
          background: rgba(255,255,255,0.92); backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.8);
          padding: 0.6rem 1rem; border-radius: 100px;
          font-size: 0.78rem; font-weight: 600; color: ${dark};
          display: flex; align-items: center; gap: 5px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        }

        /* ── MARQUEE STRIP ── */
        .n-marquee-wrap {
          overflow: hidden; white-space: nowrap;
          background: ${dark}; padding: 0.9rem 0;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .n-marquee-track {
          display: inline-flex; gap: 0;
          animation: nmarquee 28s linear infinite;
        }
        .n-marquee-track:hover { animation-play-state: paused; }
        @keyframes nmarquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .n-marquee-item {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0 2.5rem;
          font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.75);
          letter-spacing: 0.04em; text-transform: uppercase;
        }
        .n-marquee-sep { color: ${primary}; font-size: 0.6rem; }

        /* ── TRUST STRIP ── */
        .n-trust-strip { background: #fff; border-bottom: 1px solid ${border}; padding: 1.5rem 0; }
        .n-trust-row {
          max-width: 1100px; margin: 0 auto; padding: 0 2rem;
          display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem;
        }
        .n-trust-item {
          display: flex; align-items: center; gap: 0.9rem;
        }
        .n-trust-icon-wrap {
          width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: ${cream}; border: 1px solid ${border};
          font-size: 1.1rem;
        }
        .n-trust-label { font-weight: 700; font-size: 0.85rem; color: ${dark}; line-height: 1.3; }
        .n-trust-sub { font-size: 0.75rem; color: ${muted}; margin-top: 1px; }

        /* ── OCCASION SECTION ── */
        .n-section { max-width: 1280px; margin: 0 auto; padding: 0 2rem; }
        .n-occasions { padding: 80px 0; background: ${cream}; }
        .n-section-eyebrow {
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
          color: ${primary}; margin-bottom: 0.6rem;
          display: flex; align-items: center; gap: 0.5rem;
        }
        .n-section-eyebrow::before {
          content: ''; width: 20px; height: 1.5px; background: ${primary}; border-radius: 1px;
        }
        .n-section-h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.8rem, 3.5vw, 2.5rem); font-weight: 700;
          color: ${dark}; letter-spacing: -0.02em; line-height: 1.2;
          margin-bottom: 0.5rem;
        }
        .n-section-h2 em { font-style: italic; color: ${primary}; }
        .n-section-sub { font-size: 1rem; color: ${muted}; line-height: 1.65; }
        .n-section-head { margin-bottom: 2.5rem; }
        .n-occasions-grid {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;
        }
        .n-occ-card {
          background: #fff; border-radius: 16px; overflow: hidden;
          border: 1px solid ${border}; cursor: pointer;
          transition: all 0.35s cubic-bezier(0.23,1,0.32,1);
          display: flex; flex-direction: column;
        }
        .n-occ-card:hover {
          border-color: ${primary};
          box-shadow: 0 12px 36px rgba(200,149,106,0.14);
          transform: translateY(-5px);
        }
        .n-occ-img {
          height: 140px; display: flex; align-items: center; justify-content: center;
          font-size: 3.5rem; transition: transform 0.4s;
          position: relative; overflow: hidden;
        }
        .n-occ-card:hover .n-occ-img { transform: scale(1.05); }
        .n-occ-body { padding: 1rem 1.1rem 1.2rem; flex: 1; }
        .n-occ-name { font-weight: 700; font-size: 0.9rem; color: ${dark}; margin-bottom: 0.2rem; }
        .n-occ-count { font-size: 0.75rem; color: ${muted}; }
        .n-occ-arr {
          margin-top: 0.6rem; font-size: 0.75rem; font-weight: 600;
          color: ${primary}; opacity: 0; transition: opacity 0.25s;
        }
        .n-occ-card:hover .n-occ-arr { opacity: 1; }

        /* Occasion color variants */
        .n-occ-bg-1 { background: linear-gradient(135deg, #FFF0E8, #FFE0CC); }
        .n-occ-bg-2 { background: linear-gradient(135deg, #F0F8F4, #DCEFE6); }
        .n-occ-bg-3 { background: linear-gradient(135deg, #FFF5F5, #FFE4E4); }
        .n-occ-bg-4 { background: linear-gradient(135deg, #F5F0FF, #EBE0FF); }
        .n-occ-bg-5 { background: linear-gradient(135deg, #FFFFF0, #FFFACC); }
        .n-occ-bg-6 { background: linear-gradient(135deg, #F0FAFF, #DCEFFF); }
        .n-occ-bg-7 { background: linear-gradient(135deg, #FFF8F0, #FFEEDD); }
        .n-occ-bg-8 { background: linear-gradient(135deg, #F8F0FF, #EDD9FF); }

        /* ── PRODUCTS SECTION ── */
        .n-products { padding: 80px 0; background: #fff; }
        .n-prod-tabs {
          display: flex; gap: 0; border: 1px solid ${border}; border-radius: 100px;
          overflow: hidden; width: fit-content; margin-bottom: 2.5rem;
        }
        .n-prod-tab {
          padding: 0.55rem 1.4rem; font-size: 0.83rem; font-weight: 600;
          color: ${muted}; background: none; border: none; cursor: pointer;
          transition: all 0.2s; white-space: nowrap;
        }
        .n-prod-tab.active { background: ${dark}; color: #fff; border-radius: 100px; }
        .n-products-grid {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem;
        }
        .n-prod-card {
          border-radius: 14px; overflow: hidden; border: 1px solid ${border};
          background: #fff; cursor: pointer;
          transition: all 0.35s cubic-bezier(0.23,1,0.32,1);
          position: relative;
        }
        .n-prod-card:hover {
          border-color: rgba(200,149,106,0.5);
          box-shadow: 0 16px 44px rgba(200,149,106,0.1);
          transform: translateY(-6px);
        }
        .n-prod-img-wrap {
          aspect-ratio: 4/5; overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          position: relative; background: ${cream};
        }
        .n-prod-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
        .n-prod-card:hover .n-prod-img-wrap img { transform: scale(1.06); }
        .n-prod-emoji-ph {
          font-size: 4rem; transition: transform 0.4s;
          display: flex; align-items: center; justify-content: center;
          width: 100%; height: 100%;
        }
        .n-prod-card:hover .n-prod-emoji-ph { transform: scale(1.1) rotate(-3deg); }
        .n-prod-badge {
          position: absolute; top: 10px; left: 10px;
          font-size: 0.65rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
          padding: 0.25em 0.75em; border-radius: 100px; color: #fff;
          background: ${dark};
        }
        .n-prod-badge.sale { background: #E05252; }
        .n-prod-badge.new  { background: ${primary}; }
        .n-prod-quick {
          position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%) translateY(10px);
          background: rgba(28,20,16,0.92); backdrop-filter: blur(10px);
          color: #fff; font-size: 0.75rem; font-weight: 700;
          padding: 0.5rem 1.2rem; border-radius: 100px; white-space: nowrap;
          opacity: 0; transition: all 0.3s; border: none; cursor: pointer;
          box-shadow: 0 4px 16px rgba(0,0,0,0.2);
        }
        .n-prod-card:hover .n-prod-quick { opacity: 1; transform: translateX(-50%) translateY(0); }
        .n-prod-body { padding: 1rem 1.1rem 1.2rem; }
        .n-prod-name {
          font-weight: 600; font-size: 0.92rem; color: ${dark};
          margin-bottom: 0.3rem; line-height: 1.35;
        }
        .n-prod-desc { font-size: 0.78rem; color: ${muted}; line-height: 1.5; margin-bottom: 0.8rem; }
        .n-prod-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
        .n-prod-price {
          font-family: 'Playfair Display', serif;
          font-size: 1.1rem; font-weight: 700; color: ${dark};
        }
        .n-prod-unit { font-size: 0.72rem; color: ${muted}; font-family: 'DM Sans', sans-serif; font-weight: 400; }
        .n-prod-order {
          font-size: 0.78rem; font-weight: 700; color: ${primary};
          background: rgba(200,149,106,0.1); border: 1px solid rgba(200,149,106,0.25);
          padding: 0.4rem 0.9rem; border-radius: 100px; white-space: nowrap;
          cursor: pointer; border: none; transition: all 0.2s;
        }
        .n-prod-order:hover { background: ${primary}; color: #fff; }

        /* ── BUDGET SECTION ── */
        .n-budget { padding: 70px 0; background: ${cream}; }
        .n-budget-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
        .n-budget-card {
          background: #fff; border-radius: 16px; padding: 2rem 1.5rem;
          border: 1px solid ${border}; text-align: center;
          cursor: pointer; transition: all 0.3s cubic-bezier(0.23,1,0.32,1);
          position: relative; overflow: hidden;
        }
        .n-budget-card::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(circle at 50% 100%, rgba(200,149,106,0.08) 0%, transparent 60%);
          opacity: 0; transition: opacity 0.3s;
        }
        .n-budget-card:hover::before { opacity: 1; }
        .n-budget-card:hover {
          border-color: ${primary};
          box-shadow: 0 12px 36px rgba(200,149,106,0.1);
          transform: translateY(-5px);
        }
        .n-budget-emoji { font-size: 2.5rem; margin-bottom: 0.9rem; display: block; }
        .n-budget-price {
          font-family: 'Playfair Display', serif;
          font-size: 1.5rem; font-weight: 700; color: ${dark}; margin-bottom: 0.3rem;
        }
        .n-budget-label { font-size: 0.82rem; color: ${muted}; margin-bottom: 1rem; }
        .n-budget-cta {
          font-size: 0.78rem; font-weight: 700; color: ${primary};
          display: flex; align-items: center; justify-content: center; gap: 4px;
        }

        /* ── WHY US ── */
        .n-why { padding: 90px 0; background: #fff; }
        .n-why-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5rem; align-items: center; }
        .n-why-visual {
          position: relative; border-radius: 20px; overflow: hidden;
          height: 500px;
        }
        .n-why-visual-bg {
          position: absolute; inset: 0;
          background: linear-gradient(135deg, ${cream} 0%, #EDD5BB 50%, #DEC4A8 100%);
          display: flex; align-items: center; justify-content: center;
          flex-direction: column; gap: 1rem;
        }
        .n-why-big-emoji { font-size: 8rem; animation: nfloat 5s ease-in-out infinite; }
        @keyframes nfloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-16px)} }
        .n-why-visual-badge {
          position: absolute; border-radius: 14px;
          background: rgba(255,255,255,0.92); backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.8);
          padding: 0.75rem 1.1rem; font-size: 0.8rem; font-weight: 600; color: ${dark};
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          display: flex; align-items: center; gap: 0.5rem;
        }
        .n-why-visual-badge:nth-child(2) { top: 1.5rem; right: -1rem; }
        .n-why-visual-badge:nth-child(3) { bottom: 2rem; left: -1rem; }
        .n-why-list { display: flex; flex-direction: column; gap: 1.5rem; margin-top: 2rem; }
        .n-why-item { display: flex; gap: 1.1rem; align-items: flex-start; }
        .n-why-num {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          border: 1.5px solid ${primary}; color: ${primary};
          display: flex; align-items: center; justify-content: center;
          font-size: 0.8rem; font-weight: 800; font-family: 'Playfair Display', serif;
        }
        .n-why-t { font-weight: 700; font-size: 0.95rem; color: ${dark}; margin-bottom: 0.25rem; }
        .n-why-d { font-size: 0.85rem; color: ${muted}; line-height: 1.65; }

        /* ── TESTIMONIALS ── */
        .n-testi { padding: 80px 0; background: ${cream}; }
        .n-testi-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 1.25rem; }
        .n-testi-card {
          background: #fff; border-radius: 16px; padding: 1.75rem;
          border: 1px solid ${border};
          transition: all 0.3s;
        }
        .n-testi-card:hover {
          border-color: rgba(200,149,106,0.4);
          box-shadow: 0 12px 36px rgba(200,149,106,0.08);
          transform: translateY(-4px);
        }
        .n-testi-stars { color: ${primary}; font-size: 0.85rem; letter-spacing: 3px; margin-bottom: 1rem; }
        .n-testi-quote {
          font-family: 'Playfair Display', serif; font-size: 2rem; font-weight: 700;
          color: ${primary}; opacity: 0.3; line-height: 1; margin-bottom: 0.5rem;
        }
        .n-testi-text {
          font-size: 0.88rem; color: #4A3728; line-height: 1.75;
          margin-bottom: 1.25rem; font-style: italic;
        }
        .n-testi-author { display: flex; align-items: center; gap: 0.75rem; }
        .n-testi-ava {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, ${primary}, ${accent});
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-weight: 700; font-size: 0.85rem;
        }
        .n-testi-name { font-weight: 700; font-size: 0.85rem; color: ${dark}; }
        .n-testi-loc { font-size: 0.75rem; color: ${muted}; }

        /* ── GIFT GUIDE STRIP ── */
        .n-guide { padding: 70px 0; background: ${dark}; }
        .n-guide-inner {
          text-align: center; position: relative; z-index: 1;
        }
        .n-guide h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.8rem, 3.5vw, 2.6rem); font-weight: 700;
          color: #fff; margin-bottom: 0.75rem;
        }
        .n-guide h2 em { font-style: italic; color: ${primary}; }
        .n-guide p { font-size: 1rem; color: rgba(255,255,255,0.65); margin-bottom: 2rem; max-width: 460px; margin-left: auto; margin-right: auto; }
        .n-guide-actions { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; }
        .n-guide-btn-p {
          display: inline-flex; align-items: center; gap: 8px;
          background: ${primary}; color: #fff;
          padding: 0.9rem 2rem; border-radius: 100px;
          font-weight: 700; font-size: 0.95rem; border: none; cursor: pointer;
          transition: all 0.25s; box-shadow: 0 4px 20px rgba(200,149,106,0.4);
        }
        .n-guide-btn-p:hover { opacity: 0.9; transform: translateY(-2px); }
        .n-guide-btn-o {
          display: inline-flex; align-items: center; gap: 8px;
          background: transparent; color: rgba(255,255,255,0.85);
          padding: 0.9rem 2rem; border-radius: 100px;
          font-weight: 600; font-size: 0.95rem;
          border: 1.5px solid rgba(255,255,255,0.2);
          cursor: pointer; transition: all 0.25s;
        }
        .n-guide-btn-o:hover { border-color: rgba(255,255,255,0.5); }

        /* ── CONTACT ── */
        .n-contact { padding: 80px 0; background: #fff; }
        .n-contact-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 5rem; align-items: start; }
        .n-contact-info { display: flex; flex-direction: column; gap: 1.5rem; }
        .n-contact-row { display: flex; gap: 1rem; align-items: flex-start; }
        .n-contact-icon {
          width: 42px; height: 42px; border-radius: 10px; flex-shrink: 0;
          background: ${cream}; border: 1px solid ${border};
          display: flex; align-items: center; justify-content: center; font-size: 1rem;
        }
        .n-contact-lbl { font-size: 0.72rem; font-weight: 700; color: ${primary}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.2rem; }
        .n-contact-val { font-size: 0.95rem; font-weight: 600; color: ${dark}; }

        /* ── FOOTER ── */
        .n-footer { background: ${cream}; border-top: 1px solid ${border}; padding: 60px 0 24px; }
        .n-footer-top {
          display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 3rem; margin-bottom: 3rem;
        }
        .n-footer-brand {}
        .n-footer-brand-name {
          font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 700;
          color: ${dark}; margin-bottom: 0.75rem;
        }
        .n-footer-brand-desc { font-size: 0.85rem; color: ${muted}; line-height: 1.65; margin-bottom: 1.25rem; }
        .n-footer-socials { display: flex; gap: 0.5rem; }
        .n-footer-social {
          width: 36px; height: 36px; border-radius: 50%;
          background: #fff; border: 1px solid ${border};
          display: flex; align-items: center; justify-content: center;
          font-size: 0.85rem; color: ${muted}; cursor: pointer;
          transition: all 0.2s;
        }
        .n-footer-social:hover { border-color: ${primary}; color: ${primary}; }
        .n-footer-col-title { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: ${dark}; margin-bottom: 1rem; }
        .n-footer-links { display: flex; flex-direction: column; gap: 0.6rem; }
        .n-footer-links a { font-size: 0.85rem; color: ${muted}; transition: color 0.2s; }
        .n-footer-links a:hover { color: ${primary}; }
        .n-footer-bottom {
          border-top: 1px solid ${border}; padding-top: 1.5rem;
          display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: 0.5rem;
        }
        .n-footer-copy { font-size: 0.8rem; color: ${muted}; }
        .n-footer-made { font-size: 0.8rem; color: ${muted}; }
        .n-footer-made span { color: ${primary}; font-weight: 600; }

        /* ── WA FLOAT ── */
        .n-wa-float {
          position: fixed; bottom: 1.75rem; right: 1.75rem; z-index: 999;
          width: 54px; height: 54px; border-radius: 50%;
          background: #25D366; color: #fff;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 20px rgba(37,211,102,0.4);
          transition: all 0.3s;
        }
        .n-wa-float:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(37,211,102,0.5); }

        /* ── RESPONSIVE ── */
        @media (max-width: 1100px) {
          .n-products-grid { grid-template-columns: repeat(3,1fr); }
          .n-footer-top { grid-template-columns: 1fr 1fr; gap: 2rem; }
        }
        @media (max-width: 900px) {
          .n-hero { grid-template-columns: 1fr; min-height: auto; }
          .n-hero-left { padding: 5rem 2rem 3rem; }
          .n-hero-right { display: none; }
          .n-occasions-grid { grid-template-columns: repeat(2,1fr); }
          .n-products-grid { grid-template-columns: repeat(2,1fr); }
          .n-budget-grid { grid-template-columns: repeat(2,1fr); }
          .n-why-grid { grid-template-columns: 1fr; gap: 3rem; }
          .n-testi-grid { grid-template-columns: 1fr 1fr; }
          .n-contact-grid { grid-template-columns: 1fr; gap: 2.5rem; }
          .n-trust-row { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 600px) {
          .n-occasions-grid { grid-template-columns: repeat(2,1fr); }
          .n-products-grid { grid-template-columns: repeat(2,1fr); }
          .n-budget-grid { grid-template-columns: repeat(2,1fr); }
          .n-testi-grid { grid-template-columns: 1fr; }
          .n-footer-top { grid-template-columns: 1fr; }
          .n-hero-actions { flex-direction: column; align-items: flex-start; }
          .n-cta-main, .n-cta-wa, .n-cta-outline { width: 100%; justify-content: center; }
        }
      `}</style>

      {/* ── ANNOUNCEMENT BAR ── */}
      {showAnn && (
        <div className="n-ann">
          <span>🎁</span>
          <span>Free gift wrapping on all orders · Same day delivery available in {site.city}</span>
          <span className="n-marquee-sep">·</span>
          <a href="#products">Shop now →</a>
          <button className="n-ann-close" onClick={() => setShowAnn(false)}>✕</button>
        </div>
      )}

      {/* ── NAV ── */}
      <nav className={`n-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="n-nav-inner">
          <div className="n-logo">
            {site.businessName}
            <span className="n-logo-dot" />
          </div>

          <div className={`n-nav-links${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)}>
            <a href="#occasions">Occasions</a>
            <a href="#products">Shop</a>
            <a href="#budget">Budget</a>
            <a href="#why-us">Our Story</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="n-nav-actions">
            <button className="n-btn-ghost" onClick={() => setShowLead(true)}>Enquire</button>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="n-btn-primary">
                💬 WhatsApp
              </a>
            )}
          </div>

          <button className="n-hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="n-hero">
        <div className="n-hero-left">
          <div className="n-hero-tag">
            <span className="n-hero-tag-dot" />
            {site.city} · Premium Gift Boutique
          </div>

          <h1 className="n-hero-h1">
            Gifts That Say<br />
            <em>Everything</em><br />
            Words Cannot
          </h1>

          <p className="n-hero-p">
            {site.description ||
              `${site.businessName} handpicks, beautifully wraps and delivers the most thoughtful gifts for every celebration in ${site.city}.`}
          </p>

          <div className="n-hero-actions">
            <button className="n-cta-main" onClick={() => { document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); }}>
              🎀 Shop Gifts
            </button>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="n-cta-wa">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a9.5 9.5 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.564 4.14 1.546 5.874L0 24l6.336-1.516A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.001-1.368l-.359-.214-3.72.89.927-3.618-.234-.371A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/></svg>
                Order on WhatsApp
              </a>
            ) : (
              <a href="#contact" className="n-cta-outline">📞 Contact Us</a>
            )}
          </div>

          <div className="n-hero-trust">
            {['✨ Free Gift Wrapping', '⚡ Same Day Delivery', '✍️ Personalised Cards', '🔄 Easy Returns'].map(t => (
              <div key={t} className="n-trust-pill">
                <span className="n-trust-pill-icon">{t.slice(0,2)}</span>
                <span>{t.slice(2).trim()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="n-hero-right">
          <div className="n-hero-mosaic">
            {['🎀', '🌸', '🍫', '🎊'].map((e, i) => (
              <div key={i} className={`n-mosaic-cell n-occ-bg-${i + 1}`}>{e}</div>
            ))}
          </div>
          <div className="n-mosaic-label">
            <div className="n-mosaic-badge">⭐ 4.9 Rated</div>
            <div className="n-mosaic-badge">🎁 500+ Gifts</div>
            <div className="n-mosaic-badge">✨ Trending Now</div>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="n-marquee-wrap">
        <div className="n-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="n-marquee-item">
              {item} <span className="n-marquee-sep">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── TRUST STRIP ── */}
      <div className="n-trust-strip">
        <div className="n-trust-row">
          {TRUST_ITEMS.map(tr => (
            <div key={tr.label} className="n-trust-item">
              <div className="n-trust-icon-wrap">{tr.icon}</div>
              <div>
                <div className="n-trust-label">{tr.label}</div>
                <div className="n-trust-sub">{tr.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SHOP BY OCCASION ── */}
      <section id="occasions" className="n-occasions">
        <div className="n-section">
          <div className="n-section-head">
            <div className="n-section-eyebrow">Browse by Occasion</div>
            <h2 className="n-section-h2">Find the <em>Perfect Gift</em></h2>
            <p className="n-section-sub">Whatever the moment, we have something beautiful for it.</p>
          </div>
          <div className="n-occasions-grid">
            {OCCASIONS.map((occ, i) => (
              <div key={occ.name} className="n-occ-card" onClick={() => setShowLead(true)}>
                <div className={`n-occ-img n-occ-bg-${(i % 8) + 1}`}>{occ.icon}</div>
                <div className="n-occ-body">
                  <div className="n-occ-name">{occ.name}</div>
                  <div className="n-occ-count">{occ.count} curated gifts</div>
                  <div className="n-occ-arr">Shop now →</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCTS ── */}
      <section id="products" className="n-products">
        <div className="n-section">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div className="n-section-eyebrow">Our Collection</div>
              <h2 className="n-section-h2">Gifts They'll <em>Treasure</em></h2>
            </div>
            <div className="n-prod-tabs">
              {PROD_TABS.map((tab, i) => (
                <button key={tab} className={`n-prod-tab${activeTab === i ? ' active' : ''}`} onClick={() => setActiveTab(i)}>
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="n-products-grid" style={{ marginTop: '2rem' }}>
            {products.map((p, i) => (
              <div key={p.id ?? i} className="n-prod-card">
                <div className="n-prod-img-wrap">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} />
                    : <div className={`n-prod-emoji-ph n-occ-bg-${(i % 8) + 1}`}>{GIFT_EMOJIS[i % GIFT_EMOJIS.length]}</div>
                  }
                  {i < 2 && <div className={`n-prod-badge${i === 0 ? ' sale' : ' new'}`}>{i === 0 ? 'Bestseller' : 'New'}</div>}
                  <button className="n-prod-quick" onClick={() => setShowLead(true)}>
                    Quick Enquire →
                  </button>
                </div>
                <div className="n-prod-body">
                  <div className="n-prod-name">{p.name}</div>
                  {p.description && <div className="n-prod-desc">{p.description}</div>}
                  <div className="n-prod-row">
                    <div>
                      <div className="n-prod-price">
                        {p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '—'}
                      </div>
                      <div className="n-prod-unit">{p.priceUnit || 'onwards'}</div>
                    </div>
                    {wa ? (
                      <a href={`${wa}&text=Hi%2C+I'm+interested+in+${encodeURIComponent(p.name)}`}
                        target="_blank" rel="noopener noreferrer" className="n-prod-order">
                        Order 🎀
                      </a>
                    ) : (
                      <button className="n-prod-order" onClick={() => setShowLead(true)}>
                        Order 🎀
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOP BY BUDGET ── */}
      <section id="budget" className="n-budget">
        <div className="n-section">
          <div className="n-section-head">
            <div className="n-section-eyebrow">Every Budget</div>
            <h2 className="n-section-h2">Shop by <em>Budget</em></h2>
            <p className="n-section-sub">Beautiful gifts at every price point — because thoughtfulness is priceless.</p>
          </div>
          <div className="n-budget-grid">
            {BUDGET_TIERS.map(b => (
              <div key={b.label} className="n-budget-card" onClick={() => setShowLead(true)}>
                <span className="n-budget-emoji">{b.icon}</span>
                <div className="n-budget-price">{b.price}</div>
                <div className="n-budget-label">{b.label}</div>
                <div className="n-budget-cta">Explore gifts →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY US ── */}
      <section id="why-us" className="n-why">
        <div className="n-section">
          <div className="n-why-grid">
            <div className="n-why-visual">
              <div className="n-why-visual-bg">
                <span className="n-why-big-emoji">🎊</span>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.1rem', color: dark, opacity: 0.6 }}>
                  {site.businessName}
                </div>
              </div>
              <div className="n-why-visual-badge">⭐ 4.9/5 · 2,000+ happy customers</div>
              <div className="n-why-visual-badge">🚀 Same day delivery since 2020</div>
            </div>
            <div>
              <div className="n-section-eyebrow">Our Story</div>
              <h2 className="n-section-h2">Why Choose <em>{site.businessName}?</em></h2>
              <p style={{ fontSize: '0.95rem', color: muted, lineHeight: 1.75, marginTop: '0.75rem' }}>
                {site.usp || `We believe every gift is a story waiting to be told. At ${site.businessName}, we handpick every product, wrap it with love, and deliver smiles across ${site.city}.`}
              </p>
              <div className="n-why-list">
                {WHY_POINTS.map((w, i) => (
                  <div key={w.title} className="n-why-item">
                    <div className="n-why-num">{String(i + 1).padStart(2, '0')}</div>
                    <div>
                      <div className="n-why-t">{w.title}</div>
                      <div className="n-why-d">{w.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      {(site.testimonials.length > 0 || DEMO_TESTIMONIALS.length > 0) && (
        <section className="n-testi">
          <div className="n-section">
            <div className="n-section-head" style={{ textAlign: 'center' }}>
              <div className="n-section-eyebrow" style={{ justifyContent: 'center' }}>Customer Love</div>
              <h2 className="n-section-h2">What Our <em>Customers</em> Say</h2>
            </div>
            <div className="n-testi-grid">
              {(site.testimonials.length > 0 ? site.testimonials : DEMO_TESTIMONIALS).map((t, i) => (
                <div key={i} className="n-testi-card">
                  <div className="n-testi-stars">{'★'.repeat(t.rating || 5)}</div>
                  <div className="n-testi-quote">"</div>
                  <div className="n-testi-text">{t.text}</div>
                  <div className="n-testi-author">
                    <div className="n-testi-ava">{t.name[0]}</div>
                    <div>
                      <div className="n-testi-name">{t.name}</div>
                      {t.designation && <div className="n-testi-loc">{t.designation}</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA / GUIDE ── */}
      <section className="n-guide">
        <div className="n-section">
          <div className="n-guide-inner">
            <h2>Need Help Choosing the <em>Right Gift?</em></h2>
            <p>Tell us the occasion and budget — our gift experts will curate the perfect surprise within minutes.</p>
            <div className="n-guide-actions">
              <button className="n-guide-btn-p" onClick={() => setShowLead(true)}>
                🎀 Get a Gift Recommendation
              </button>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="n-guide-btn-o">
                  💬 Chat on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="n-contact">
        <div className="n-section">
          <div className="n-contact-grid">
            <div>
              <div className="n-section-eyebrow">Get in Touch</div>
              <h2 className="n-section-h2">We're Here to <em>Help</em></h2>
              <p style={{ fontSize: '0.95rem', color: muted, lineHeight: 1.75, margin: '0.75rem 0 2rem' }}>
                Have a question or need something custom? Reach out — we love making gifts extra special.
              </p>
              <div className="n-contact-info">
                {site.phone && (
                  <div className="n-contact-row">
                    <div className="n-contact-icon">📞</div>
                    <div>
                      <div className="n-contact-lbl">Phone</div>
                      <div className="n-contact-val">{site.phone}</div>
                    </div>
                  </div>
                )}
                {site.email && (
                  <div className="n-contact-row">
                    <div className="n-contact-icon">✉️</div>
                    <div>
                      <div className="n-contact-lbl">Email</div>
                      <div className="n-contact-val">{site.email}</div>
                    </div>
                  </div>
                )}
                {site.address && (
                  <div className="n-contact-row">
                    <div className="n-contact-icon">📍</div>
                    <div>
                      <div className="n-contact-lbl">Address</div>
                      <div className="n-contact-val">{site.address}</div>
                    </div>
                  </div>
                )}
                <div className="n-contact-row">
                  <div className="n-contact-icon">🏙️</div>
                  <div>
                    <div className="n-contact-lbl">City</div>
                    <div className="n-contact-val">{site.city}, {site.state}</div>
                  </div>
                </div>
              </div>
            </div>
            <LeadForm slug={site.slug} primaryColor={primary} phone={site.phone} />
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="n-footer">
        <div className="n-section">
          <div className="n-footer-top">
            <div className="n-footer-brand">
              <div className="n-footer-brand-name">{site.businessName}</div>
              <div className="n-footer-brand-desc">
                {site.description || `Premium gift boutique in ${site.city}. Handpicked gifts, beautiful wrapping, and heartfelt delivery for every celebration.`}
              </div>
              <div className="n-footer-socials">
                {['📘', '📸', '🐦', '▶️'].map((icon, i) => (
                  <div key={i} className="n-footer-social">{icon}</div>
                ))}
              </div>
            </div>
            <div>
              <div className="n-footer-col-title">Shop</div>
              <div className="n-footer-links">
                {['Birthday Gifts', 'Anniversary', 'Wedding Gifts', 'Baby Shower', 'Corporate Gifts'].map(l => (
                  <a key={l} href="#occasions" onClick={() => setShowLead(true)}>{l}</a>
                ))}
              </div>
            </div>
            <div>
              <div className="n-footer-col-title">By Budget</div>
              <div className="n-footer-links">
                {['Under ₹499', '₹500 – ₹999', '₹1,000 – ₹1,999', '₹2,000 & above'].map(l => (
                  <a key={l} href="#budget">{l}</a>
                ))}
              </div>
            </div>
            <div>
              <div className="n-footer-col-title">Info</div>
              <div className="n-footer-links">
                {['About Us', 'Contact', 'Gift Wrapping', 'Delivery Info', 'Return Policy'].map(l => (
                  <a key={l} href="#contact">{l}</a>
                ))}
              </div>
            </div>
          </div>
          <div className="n-footer-bottom">
            <div className="n-footer-copy">© {new Date().getFullYear()} {site.businessName} · {site.city}, {site.state}</div>
            <div className="n-footer-made">Powered by <span>SellMax</span></div>
          </div>
        </div>
      </footer>

      {/* ── WA FLOAT ── */}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="n-wa-float" aria-label="WhatsApp">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.564 4.14 1.546 5.874L0 24l6.336-1.516A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.001-1.368l-.359-.214-3.72.89.927-3.618-.234-.371A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/>
          </svg>
        </a>
      )}

      {/* ── LEAD MODAL ── */}
      {showLead && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(28,20,16,0.6)',
            backdropFilter: 'blur(10px)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          }}
          onClick={() => setShowLead(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: '20px', padding: '2rem',
              width: '100%', maxWidth: '480px',
              boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.3rem', fontWeight: 700, color: dark }}>
                  Send Enquiry
                </div>
                <div style={{ fontSize: '0.82rem', color: muted, marginTop: '2px' }}>
                  We'll get back to you within minutes
                </div>
              </div>
              <button onClick={() => setShowLead(false)} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: muted, lineHeight: 1 }}>✕</button>
            </div>
            <LeadForm slug={site.slug} primaryColor={primary} phone={site.phone} />
          </div>
        </div>
      )}
    </>
  );
}

// ── Static data ───────────────────────────────────────────────────────────────

const GIFT_EMOJIS = ['🎀', '🧸', '💐', '🕯️', '🍫', '📿', '🎨', '🧁'];

const MARQUEE_ITEMS = [
  'Free Gift Wrapping', 'Same Day Delivery', 'Personalised Cards',
  'Premium Quality', 'Easy Returns', '500+ Gifts', '4.9 ★ Rating',
  'Mumbai\'s Favourite', 'Handpicked with Love',
];

const TRUST_ITEMS = [
  { icon: '🎀', label: 'Free Gift Wrapping', sub: 'On every order' },
  { icon: '⚡', label: 'Same Day Delivery', sub: 'Order before 2 PM' },
  { icon: '✍️', label: 'Personalised Cards', sub: 'Hand-written messages' },
  { icon: '🔄', label: 'Easy Returns', sub: '7-day hassle-free' },
];

const OCCASIONS = [
  { icon: '🎂', name: 'Birthday', count: 45, bg: 'n-occ-bg-1' },
  { icon: '💍', name: 'Wedding', count: 32, bg: 'n-occ-bg-2' },
  { icon: '💑', name: 'Anniversary', count: 28, bg: 'n-occ-bg-3' },
  { icon: '👶', name: 'Baby Shower', count: 22, bg: 'n-occ-bg-4' },
  { icon: '🎓', name: 'Graduation', count: 20, bg: 'n-occ-bg-5' },
  { icon: '🏠', name: 'Housewarming', count: 18, bg: 'n-occ-bg-6' },
  { icon: '👨‍💼', name: 'Corporate', count: 35, bg: 'n-occ-bg-7' },
  { icon: '🪄', name: 'Just Because', count: 50, bg: 'n-occ-bg-8' },
];

const PROD_TABS = ['All', 'Bestsellers', 'New Arrivals', 'Under ₹999'];

const BUDGET_TIERS = [
  { icon: '🌼', price: 'Under ₹499', label: 'Sweet gestures', link: '' },
  { icon: '🌸', price: '₹500 – ₹999', label: 'Thoughtful picks', link: '' },
  { icon: '🌹', price: '₹1,000 – ₹1,999', label: 'Premium gifts', link: '' },
  { icon: '👑', price: '₹2,000+', label: 'Luxury hampers', link: '' },
];

const WHY_POINTS = [
  { title: 'Handpicked with Love', desc: 'Every product is personally curated by our team for quality, presentation and emotional value.' },
  { title: 'Premium Gift Wrapping', desc: 'Luxurious wrapping with ribbon, bow and your personalised hand-written message — always free.' },
  { title: 'Same Day Delivery', desc: 'Order before 2 PM and your gift arrives beautifully packed at the recipient\'s doorstep by evening.' },
  { title: '100% Satisfaction', desc: 'Not happy? We\'ll make it right — exchange or refund within 7 days, no questions asked.' },
];

const DEMO_PRODUCTS = [
  { id: '1', name: 'Premium Gift Hamper', description: 'Curated hamper with chocolates, candles & wellness goodies', price: 1299, priceUnit: 'onwards', imageUrl: null },
  { id: '2', name: 'Personalised Photo Frame', description: 'Hand-crafted frame with custom engraving & LED accent', price: 699, priceUnit: 'onwards', imageUrl: null },
  { id: '3', name: 'Luxury Chocolate Box', description: 'Belgian chocolates in an elegant gift-wrapped box', price: 849, priceUnit: 'onwards', imageUrl: null },
  { id: '4', name: 'Fresh Floral Bouquet', description: 'Seasonal flowers with a personalised greeting card', price: 599, priceUnit: 'onwards', imageUrl: null },
  { id: '5', name: 'Scented Candle Gift Set', description: 'Set of 3 premium soy-wax candles with wooden wicks', price: 799, priceUnit: 'onwards', imageUrl: null },
  { id: '6', name: 'Birthday Surprise Box', description: 'Complete birthday kit — cake, balloons, confetti & more', price: 1499, priceUnit: 'onwards', imageUrl: null },
  { id: '7', name: 'Spa & Wellness Kit', description: 'Luxury bath salts, essential oils and skincare essentials', price: 999, priceUnit: 'onwards', imageUrl: null },
  { id: '8', name: 'Personalised Mug Set', description: 'Premium ceramic mugs with custom name and message', price: 449, priceUnit: 'onwards', imageUrl: null },
];

const DEMO_TESTIMONIALS = [
  { name: 'Priya Sharma', text: 'Ordered a birthday hamper and it was absolutely gorgeous. The packaging was stunning and delivery was right on time. Everyone at the party was amazed!', rating: 5, designation: 'Delhi' },
  { name: 'Rahul Verma', text: 'The personalised photo frame brought tears of joy to my wife on our anniversary. The hand-written card was such a thoughtful touch. Will order again!', rating: 5, designation: 'Mumbai' },
  { name: 'Anjali Patel', text: 'Best gift boutique I\'ve come across. Quality products, gorgeous wrapping and incredibly helpful service. Already placed my third order!', rating: 5, designation: 'Pune' },
];
