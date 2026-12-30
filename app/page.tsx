'use client';
import { useEffect } from 'react';
import './marketing.css';

const WaSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const WaSmSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export default function HomePage() {
  useEffect(() => {
    const scripts: HTMLScriptElement[] = [];

    const loadScript = (src: string): Promise<void> =>
      new Promise((res, rej) => {
        if (document.querySelector(`script[data-mkt="${src}"]`)) { res(); return; }
        const s = document.createElement('script');
        s.src = src;
        s.dataset.mkt = src;
        s.onload = () => res();
        s.onerror = rej;
        document.body.appendChild(s);
        scripts.push(s);
      });

    (async () => {
      try {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js');
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js');
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js');
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/vanilla-tilt/1.8.1/vanilla-tilt.min.js');
        await loadScript('/marketing.js');
      } catch (e) {
        console.warn('[marketing] script error', e);
      }
    })();

    return () => { scripts.forEach(s => s.remove()); };
  }, []);

  return (
    <>
      {/* ── NAVBAR ── */}
      <nav className="navbar" id="navbar">
        <div className="container nav-inner">
          <a href="#home" className="nav-brand">
            <div className="brand-icon">S</div>
            <span className="brand-name">GrowthMark</span>
          </a>
          <ul className="nav-links" id="navLinks">
            <li><a href="#services">Services</a></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#customers">Industries</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
          <div className="nav-cta">
            <a href="https://wa.me/919000000000?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20GrowthMark" className="btn btn-wa-sm" target="_blank" rel="noopener">
              <WaSmSvg /> WhatsApp Us
            </a>
            <a href="/register" className="btn btn-primary-sm">Get Started Free</a>
          </div>
          <button className="menu-toggle" id="menuToggle" aria-label="Open menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      <main>

        {/* ── HERO ── */}
        <section className="hero" id="home">
          <canvas id="hero-canvas"></canvas>
          <div className="hero-glow g1"></div>
          <div className="hero-glow g2"></div>
          <div className="hero-orb hero-orb-1"></div>
          <div className="hero-orb hero-orb-2"></div>
          <div className="container hero-container">
            <div className="hero-content" id="heroContent">
              <div className="hero-badge">
                <span className="badge-dot"></span>
                AI-Powered · Made for Indian SMBs · ₹999/month
              </div>
              <h1 className="hero-title">
                Sell More.<br />
                <span className="gradient-text">Work Less.</span>
              </h1>
              <p className="hero-subtitle">
                Website + Marketing Creatives + Meta Ads — all managed for you.
                No agencies. No jargon. Just results.
              </p>
              <div className="hero-actions">
                <a href="/register" className="btn btn-primary btn-lg">
                  Start Growing Today
                  <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/>
                  </svg>
                </a>
                <a href="#how-it-works" className="btn btn-glass btn-lg">
                  <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"/>
                  </svg>
                  See How It Works
                </a>
              </div>
              <div className="hero-trust">
                <div className="trust-avatars">
                  <div className="avatar">R</div><div className="avatar">P</div>
                  <div className="avatar">A</div><div className="avatar">S</div>
                  <div className="avatar">+</div>
                </div>
                <span className="trust-text"><strong>500+</strong> businesses already growing</span>
              </div>
              <div className="hero-bullets">
                <span>✓ No Setup Fee</span>
                <span>✓ Cancel Anytime</span>
                <span>✓ Live in 24 Hours</span>
              </div>
            </div>
            <div className="hero-visual" id="heroVisual">
              <div className="dashboard-wrapper">
                <div className="dashboard-mockup">
                  <div className="dm-topbar">
                    <div className="dm-dots">
                      <span className="dot dot-r"></span>
                      <span className="dot dot-y"></span>
                      <span className="dot dot-g"></span>
                    </div>
                    <div className="dm-url">platform.growthmark.in/dashboard</div>
                  </div>
                  <div className="dm-body">
                    <aside className="dm-sidebar">
                      <div className="dm-logo">S</div>
                      <div className="dm-nav-items">
                        <div className="dm-ni active" title="Dashboard">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"/><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"/></svg>
                        </div>
                        <div className="dm-ni" title="Leads">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg>
                        </div>
                        <div className="dm-ni" title="Creatives">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/></svg>
                        </div>
                        <div className="dm-ni" title="Campaigns">
                          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/></svg>
                        </div>
                      </div>
                    </aside>
                    <div className="dm-main">
                      <div className="dm-greeting">Good morning, Ravi 👋</div>
                      <div className="dm-stats-row">
                        <div className="dm-stat">
                          <div className="dm-stat-val" style={{color:'#38BDF8'}}>47</div>
                          <div className="dm-stat-lbl">New Leads</div>
                        </div>
                        <div className="dm-stat">
                          <div className="dm-stat-val" style={{color:'#34d399'}}>₹2.4L</div>
                          <div className="dm-stat-lbl">Revenue</div>
                        </div>
                        <div className="dm-stat">
                          <div className="dm-stat-val" style={{color:'#60a5fa'}}>12K</div>
                          <div className="dm-stat-lbl">Reach</div>
                        </div>
                      </div>
                      <div className="dm-chart">
                        <div className="dm-chart-label">Leads this month</div>
                        <div className="dm-bars">
                          <div className="dm-bar" style={{height:'38%'}}></div>
                          <div className="dm-bar" style={{height:'55%'}}></div>
                          <div className="dm-bar" style={{height:'48%'}}></div>
                          <div className="dm-bar" style={{height:'72%'}}></div>
                          <div className="dm-bar" style={{height:'65%'}}></div>
                          <div className="dm-bar" style={{height:'88%'}}></div>
                          <div className="dm-bar dm-bar-active" style={{height:'95%'}}></div>
                        </div>
                      </div>
                      <div className="dm-leads-list">
                        <div className="dm-lead">
                          <div className="dm-ava">R</div>
                          <div className="dm-lead-info">
                            <div className="dm-lead-name">Rahul Shah</div>
                            <div className="dm-lead-time">2 mins ago · Website</div>
                          </div>
                          <div className="dm-badge dm-new">NEW</div>
                        </div>
                        <div className="dm-lead">
                          <div className="dm-ava dm-ava-2">P</div>
                          <div className="dm-lead-info">
                            <div className="dm-lead-name">Priya Nair</div>
                            <div className="dm-lead-time">18 mins ago · Meta Ad</div>
                          </div>
                          <div className="dm-badge dm-cont">CALLED</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="dash-glow"></div>
              </div>
              <div className="notification-pop" id="notifPop">
                <div className="notif-icon">🔔</div>
                <div className="notif-text"><strong>New Lead!</strong> Amit Kumar just enquired</div>
              </div>
            </div>
          </div>
          <a href="#stats" className="scroll-hint">
            <span>Scroll</span>
            <div className="scroll-arrow"></div>
          </a>
        </section>

        {/* ── MARQUEE ── */}
        <div className="marquee-strip">
          <div className="marquee-track">
            <span>🍽️ Restaurants</span><span>💇 Salons &amp; Spas</span>
            <span>🏥 Clinics</span><span>🏋️ Gyms</span>
            <span>📚 Coaching</span><span>🏠 Real Estate</span>
            <span>💍 Jewellery</span><span>💊 Pharmacy</span>
            <span>🛒 Retail</span><span>🔧 Services</span>
            <span>🍽️ Restaurants</span><span>💇 Salons &amp; Spas</span>
            <span>🏥 Clinics</span><span>🏋️ Gyms</span>
            <span>📚 Coaching</span><span>🏠 Real Estate</span>
            <span>💍 Jewellery</span><span>💊 Pharmacy</span>
            <span>🛒 Retail</span><span>🔧 Services</span>
          </div>
        </div>

        {/* ── STATS ── */}
        <section className="section stats-section" id="stats">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-card reveal" data-tilt="" data-tilt-max="10" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="stat-num" data-target="500">0</div>
                <div className="stat-suffix">+</div>
                <div className="stat-label">Businesses Growing</div>
              </div>
              <div className="stat-card reveal" data-tilt="" data-tilt-max="10" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="stat-num" data-target="50000">0</div>
                <div className="stat-suffix">+</div>
                <div className="stat-label">Leads Generated</div>
              </div>
              <div className="stat-card reveal" data-tilt="" data-tilt-max="10" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="stat-num">₹2.5Cr</div>
                <div className="stat-suffix"></div>
                <div className="stat-label">Ad Budget Managed</div>
              </div>
              <div className="stat-card reveal" data-tilt="" data-tilt-max="10" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="stat-num" data-target="98">0</div>
                <div className="stat-suffix">%</div>
                <div className="stat-label">Client Satisfaction</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── PROBLEM ── */}
        <section className="section problem-section">
          <div className="container">
            <div className="section-label reveal">The Problem</div>
            <h2 className="section-title reveal">Most Indian SMBs Are Invisible Online</h2>
            <div className="problem-grid">
              <div className="problem-card old-way reveal">
                <div className="problem-card-title">❌ The Old Way</div>
                <ul className="problem-list">
                  <li>Expensive agency retainers (₹15,000–₹50,000/month)</li>
                  <li>No clear ROI — just promises</li>
                  <li>Website takes 2–3 months to build</li>
                  <li>You manage 4 different vendors</li>
                  <li>No leads dashboard — calls come randomly</li>
                  <li>Creatives delayed by weeks</li>
                  <li>Hidden charges every month</li>
                </ul>
              </div>
              <div className="problem-vs">VS</div>
              <div className="problem-card new-way reveal">
                <div className="problem-card-title">✅ The GrowthMark Way</div>
                <ul className="problem-list">
                  <li>All-in-one from ₹999/month — one bill, nothing hidden</li>
                  <li>Dashboard shows every lead and rupee spent</li>
                  <li>Website live in 24 hours, not 2 months</li>
                  <li>One platform does it all</li>
                  <li>Leads in a CRM, WhatsApp alerts on every enquiry</li>
                  <li>Fresh creatives every month, auto-branded</li>
                  <li>No lock-in — cancel anytime</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── SERVICES ── */}
        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-label reveal">What You Get</div>
            <h2 className="section-title reveal">Everything Your Business Needs Online</h2>
            <p className="section-subtitle reveal">One subscription. Six powerful tools. Zero headaches.</p>
            <div className="services-grid">
              {[
                { icon: '🌐', title: 'Business Website', desc: 'Mobile-ready, SEO-optimised website live in 24 hours. Free subdomain + option for custom domain.', tag: 'Included in all plans' },
                { icon: '🎨', title: 'Marketing Creatives', desc: '8–30 branded posts/month for Instagram, Facebook, WhatsApp. Festive offers, product highlights, more.', tag: 'Auto-designed, every month' },
                { icon: '📱', title: 'Meta Ads Management', desc: 'Facebook + Instagram campaigns created and monitored by our team. You set the budget, we do the work.', tag: 'Growth & Pro plans' },
                { icon: '📊', title: 'Lead Dashboard', desc: 'Every enquiry tracked in one place. WhatsApp alert on every new lead. Pipeline view to close faster.', tag: 'Growth & Pro plans' },
                { icon: '🤖', title: 'AI Copy Generator', desc: 'Generate ad copy in English, Hindi, and Hinglish instantly. 7 formats — reels, stories, offers, and more.', tag: 'All plans' },
                { icon: '📈', title: 'Monthly Reports', desc: 'Clear performance reports: reach, leads, ad spend, conversions. Know exactly what\'s working.', tag: 'All plans' },
              ].map((s, i) => (
                <div key={i} className="service-card reveal" data-tilt="" data-tilt-max="8" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.1">
                  <div className="service-icon">{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <div className="service-tag">{s.tag}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="section how-section" id="how-it-works">
          <div className="container">
            <div className="section-label reveal">The Process</div>
            <h2 className="section-title reveal">From Sign-Up to First Lead in 24 Hours</h2>
            <div className="steps-container">
              <div className="step reveal">
                <div className="step-num">01</div>
                <div className="step-body">
                  <h3>Sign Up &amp; Tell Us About Your Business</h3>
                  <p>Fill a simple 5-minute onboarding form — business name, category, city, services. That&apos;s it.</p>
                </div>
              </div>
              <div className="step-connector"></div>
              <div className="step reveal">
                <div className="step-num">02</div>
                <div className="step-body">
                  <h3>We Build Your Website in 24 Hours</h3>
                  <p>Our team (+ AI) builds your branded website and publishes it on <code>yourbiz.growthmark.in</code>.</p>
                </div>
              </div>
              <div className="step-connector"></div>
              <div className="step reveal">
                <div className="step-num">03</div>
                <div className="step-body">
                  <h3>Creatives &amp; Ads Go Live</h3>
                  <p>Your first batch of marketing creatives is delivered. Ads are set up and running within 48 hours.</p>
                </div>
              </div>
              <div className="step-connector"></div>
              <div className="step reveal">
                <div className="step-num">04</div>
                <div className="step-body">
                  <h3>Leads Come to You — Track Everything</h3>
                  <p>Leads hit your dashboard. You get a WhatsApp ping on every enquiry. Close deals, grow revenue.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── INDUSTRIES ── */}
        <section className="section industries-section" id="customers">
          <div className="container">
            <div className="section-label reveal">Who We Serve</div>
            <h2 className="section-title reveal">Built for Every Indian Business</h2>
            <p className="section-subtitle reveal">Click any category to see a live sample website — exactly what yours would look like.</p>
            <div className="industries-grid">
              {[
                { icon: '🍽️', name: 'Restaurant & Café', slug: 'RESTAURANT' },
                { icon: '💇', name: 'Salon & Spa', slug: 'SALON_SPA' },
                { icon: '🏥', name: 'Clinic & Healthcare', slug: 'CLINIC' },
                { icon: '🏋️', name: 'Gym & Fitness', slug: 'GYM_FITNESS' },
                { icon: '📚', name: 'Coaching & Tuition', slug: 'COACHING' },
                { icon: '🏠', name: 'Real Estate', slug: 'REAL_ESTATE' },
                { icon: '💍', name: 'Jewellery & Fashion', slug: 'JEWELLERY' },
                { icon: '💊', name: 'Pharmacy & Wellness', slug: 'PHARMACY' },
                { icon: '🛒', name: 'Retail & More', slug: 'OTHER' },
              ].map((ind, i) => (
                <a key={i} href={`/demo/${ind.slug}`} className="industry-card reveal" target="_blank" rel="noopener" data-tilt="" data-tilt-max="12" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.1">
                  <div className="industry-icon">{ind.icon}</div>
                  <div className="industry-name">{ind.name}</div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRICING ── */}
        <section className="section pricing-section" id="pricing">
          <div className="container">
            <div className="section-label reveal">Simple Pricing</div>
            <h2 className="section-title reveal">Plans That Grow With You</h2>
            <p className="section-subtitle reveal">No hidden fees. No long-term contracts. Cancel anytime.</p>
            <div className="pricing-grid">
              <div className="pricing-card reveal" data-tilt="" data-tilt-max="6" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="plan-name">Starter</div>
                <div className="plan-price">₹999<span>/month</span></div>
                <div className="plan-desc">Get online and start getting noticed.</div>
                <ul className="plan-features">
                  <li>✓ Business website + subdomain</li>
                  <li>✓ 8 marketing creatives/month</li>
                  <li>✓ WhatsApp lead button</li>
                  <li>✓ AI copy generator</li>
                  <li>✓ Monthly performance report</li>
                  <li className="dim">✗ Meta Ads management</li>
                  <li className="dim">✗ Lead dashboard CRM</li>
                </ul>
                <a href="/register" className="plan-btn plan-btn-outline">Get Started</a>
                <div className="plan-note">Ad spend billed separately via Meta</div>
              </div>
              <div className="pricing-card popular reveal" data-tilt="" data-tilt-max="5" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.1">
                <div className="popular-badge">Most Popular</div>
                <div className="plan-name">Growth</div>
                <div className="plan-price">₹2,999<span>/month</span></div>
                <div className="plan-desc">For businesses serious about online leads.</div>
                <ul className="plan-features">
                  <li>✓ Business website + subdomain</li>
                  <li>✓ 15 marketing creatives/month</li>
                  <li>✓ 2 short videos/month</li>
                  <li>✓ Meta Ads management</li>
                  <li>✓ Lead dashboard CRM</li>
                  <li>✓ WhatsApp lead alerts</li>
                  <li>✓ Monthly performance report</li>
                </ul>
                <a href="/register" className="plan-btn plan-btn-primary">Start Growing</a>
                <div className="plan-note">Ad spend billed separately via Meta</div>
              </div>
              <div className="pricing-card reveal" data-tilt="" data-tilt-max="6" data-tilt-speed="400" data-tilt-glare="" data-tilt-max-glare="0.08">
                <div className="plan-name">Professional</div>
                <div className="plan-price">₹5,999<span>/month</span></div>
                <div className="plan-desc">Maximum growth with full AI-powered optimisation.</div>
                <ul className="plan-features">
                  <li>✓ Advanced custom website</li>
                  <li>✓ 30 marketing creatives/month</li>
                  <li>✓ 6 short videos/month</li>
                  <li>✓ Meta Ads + campaign optimisation</li>
                  <li>✓ Full lead management CRM</li>
                  <li>✓ Priority WhatsApp support</li>
                  <li>✓ Monthly strategy call</li>
                </ul>
                <a href="/register" className="plan-btn plan-btn-outline">Get Started</a>
                <div className="plan-note">Ad spend billed separately via Meta</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── AI SECTION ── */}
        <section className="section ai-section">
          <div className="container">
            <div className="ai-inner reveal">
              <div className="ai-content">
                <div className="section-label">AI-Powered</div>
                <h2 className="section-title" style={{textAlign:'left'}}>Write in English.<br />Sell in Hindi.</h2>
                <p className="section-subtitle" style={{textAlign:'left'}}>
                  Our AI copy generator creates ads, captions, and offers in English, Hindi, and Hinglish — instantly.
                  7 formats: reels, stories, carousel, festive offers, product highlights, and more.
                </p>
                <ul className="ai-list">
                  <li><span>🇮🇳</span> Hindi &amp; Hinglish ad copy</li>
                  <li><span>⚡</span> Generate 10 variations in seconds</li>
                  <li><span>🎯</span> Optimised for each platform</li>
                  <li><span>💡</span> Festive offers auto-generated</li>
                </ul>
                <a href="/register" className="btn btn-primary" style={{marginTop:'2rem'}}>Try AI Copy Free</a>
              </div>
              <div className="ai-visual">
                <div className="ai-card">
                  <div className="ai-card-label">AI Generated · Festive Offer</div>
                  <div className="ai-output">
                    <div className="ai-lang">🇬🇧 English</div>
                    <div className="ai-text">&quot;This Diwali, celebrate with our special offer — 30% off on all services! Limited time only. Book now! 🎆&quot;</div>
                  </div>
                  <div className="ai-output">
                    <div className="ai-lang">🇮🇳 Hindi</div>
                    <div className="ai-text">&quot;इस दिवाली, हमारे खास ऑफर का लाभ उठाएं — सभी सेवाओं पर 30% छूट! अभी बुक करें! 🎆&quot;</div>
                  </div>
                  <div className="ai-output">
                    <div className="ai-lang">🇮🇳 Hinglish</div>
                    <div className="ai-text">&quot;Yeh Diwali, humara special offer pakdo — 30% off sab services pe! Limited time. Abhi book karo! 🎆&quot;</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="section testi-section">
          <div className="container">
            <div className="section-label reveal">Real Results</div>
            <h2 className="section-title reveal">Businesses Already Growing with GrowthMark</h2>
            <div className="testi-grid">
              {[
                { quote: 'Before GrowthMark I was paying ₹15,000/month to an agency and not seeing results. Now at ₹2,999 I get a website, regular creatives and my Facebook ads are running. My enquiries doubled in 2 months.', name: 'Ravi Patel', biz: 'Electronics Store · Surat', av: 'R' },
                { quote: 'I never had a website because I thought it would cost ₹30,000+. GrowthMark gave me a beautiful website and they manage my Instagram too. Now customers find me online and walk into my salon.', name: 'Meera Singh', biz: 'Beauty Salon · Pune', av: 'M' },
                { quote: 'GrowthMark transformed our online presence. Our restaurant went from zero online leads to 40+ table bookings every month from Facebook ads. The dashboard makes it easy to track everything.', name: 'Amit Joshi', biz: 'Restaurant · Mumbai', av: 'A' },
              ].map((t, i) => (
                <div key={i} className="testi-card reveal" data-tilt="" data-tilt-max="5" data-tilt-speed="400">
                  <div className="testi-stars">★★★★★</div>
                  <p className="testi-text">&quot;{t.quote}&quot;</p>
                  <div className="testi-author">
                    <div className="testi-avatar">{t.av}</div>
                    <div>
                      <div className="testi-name">{t.name}</div>
                      <div className="testi-biz">{t.biz}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── REVENUE CALCULATOR ── */}
        <section className="section calc-section" id="calculator">
          <div className="container">
            <div className="calc-inner reveal">
              <div className="calc-header">
                <div className="section-label">ROI Calculator</div>
                <h2 className="section-title" style={{textAlign:'left'}}>How Much Could You Earn Online?</h2>
                <p className="section-subtitle" style={{textAlign:'left'}}>
                  Businesses on GrowthMark see on average 2–4× more leads within 60 days. See your potential.
                </p>
              </div>
              <div className="calc-body">
                <div className="calc-sliders">
                  <div className="calc-row">
                    <label>Current monthly customers <span id="custVal">100</span></label>
                    <input type="range" id="custSlider" min="10" max="1000" defaultValue="100" step="10" />
                  </div>
                  <div className="calc-row">
                    <label>Average order value <span id="aovVal">₹500</span></label>
                    <input type="range" id="aovSlider" min="100" max="10000" defaultValue="500" step="100" />
                  </div>
                  <div className="calc-row">
                    <label>% customers from online (currently) <span id="onlineVal">10%</span></label>
                    <input type="range" id="onlineSlider" min="0" max="80" defaultValue="10" step="5" />
                  </div>
                </div>
                <div className="calc-results">
                  <div className="calc-result-card">
                    <div className="calc-result-label">Current Online Revenue/month</div>
                    <div className="calc-result-val" id="currentRevenue">₹5,000</div>
                  </div>
                  <div className="calc-arrow">→</div>
                  <div className="calc-result-card calc-result-after">
                    <div className="calc-result-label">Potential with GrowthMark</div>
                    <div className="calc-result-val calc-result-big" id="potentialRevenue">₹20,000</div>
                    <div className="calc-result-note">At 2× improvement · minus ₹2,999 subscription</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="section faq-section" id="faq">
          <div className="container faq-container">
            <div className="section-label reveal">FAQ</div>
            <h2 className="section-title reveal">Common Questions</h2>
            <div className="faq-list" id="faqList">
              {[
                { q: 'How fast will my website go live?', a: 'Your website is live within 24 hours of completing onboarding. We build it, you review it, we publish it.' },
                { q: "What's included in the monthly subscription?", a: 'Depending on your plan: a business website, monthly marketing creatives (images + videos), Meta Ads management, lead dashboard CRM, AI copy generator, and monthly performance reports. Everything except your Meta ad spend — that goes directly to Facebook/Instagram.' },
                { q: 'Can I use my own domain (like www.mybusiness.in)?', a: 'Yes. By default your site is at yourbiz.growthmark.in. You can connect any custom domain you own — we handle the full setup for you.' },
                { q: 'Do I need to manage the ads myself?', a: 'Not at all. Our team creates, monitors, and optimises all Meta ad campaigns for you. You only decide the monthly ad budget — everything else is handled.' },
                { q: 'Can I upgrade or change plans later?', a: 'Yes, anytime. Upgrade, downgrade, or cancel from your dashboard. No penalties, no lock-in.' },
                { q: 'How do I track my leads and results?', a: 'Every lead from your website and ads lands in your GrowthMark dashboard. You get a WhatsApp notification on every new enquiry. Monthly reports show your reach, clicks, and ROI.' },
              ].map((item, i) => (
                <div key={i} className="faq-item">
                  <button className="faq-q">{item.q} <span className="faq-icon">+</span></button>
                  <div className="faq-a">{item.a}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="cta-section">
          <div className="cta-orb cta-orb-1"></div>
          <div className="cta-orb cta-orb-2"></div>
          <div className="cta-orb cta-orb-3"></div>
          <div className="cta-orb cta-orb-4"></div>
          <div className="container">
            <div className="cta-inner reveal">
              <h2 className="cta-title">Ready to Grow Your Business Online?</h2>
              <p className="cta-sub">Join 500+ Indian businesses already growing with GrowthMark. No credit card required. Set up in 24 hours.</p>
              <div className="cta-actions">
                <a href="/register" className="btn btn-primary btn-xl">Start Free Today</a>
                <a href="https://wa.me/919000000000?text=Hi%2C%20I%27m%20interested%20in%20GrowthMark%20for%20my%20business" target="_blank" rel="noopener" className="btn btn-whatsapp btn-xl">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="brand-icon">S</div>
              <span className="brand-name">GrowthMark</span>
            </div>
            <p className="footer-tagline">India&apos;s AI-powered digital marketing platform for small businesses.</p>
            <div className="footer-social">
              <a href="https://wa.me/919000000000" target="_blank" rel="noopener" aria-label="WhatsApp">
                <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <div className="footer-col-title">Platform</div>
              <a href="/dashboard">Dashboard</a>
              <a href="#pricing">Pricing</a>
              <a href="/demo">Demo Sites</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Company</div>
              <a href="#services">Services</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#faq">FAQ</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Contact</div>
              <a href="mailto:hello@growthmark.in">hello@growthmark.in</a>
              <a href="https://wa.me/919000000000" target="_blank" rel="noopener">WhatsApp Us</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <span>© 2025 GrowthMark. All rights reserved. Made with ❤️ in India 🇮🇳</span>
            <span>Every client website hosted on subdomain.growthmark.in</span>
          </div>
        </div>
      </footer>

      {/* ── WhatsApp Float ── */}
      <a href="https://wa.me/919000000000?text=Hi%2C%20I%27m%20interested%20in%20GrowthMark%20for%20my%20business" className="wa-float" target="_blank" rel="noopener" aria-label="WhatsApp">
        <WaSvg />
      </a>
    </>
  );
}
