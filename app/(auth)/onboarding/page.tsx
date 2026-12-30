'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, Building2, Palette, Package, Target, Rocket } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { id: 'CLOTHING',     label: 'Clothing Store',     emoji: '👗' },
  { id: 'RESTAURANT',   label: 'Restaurant / Café',  emoji: '🍽️' },
  { id: 'SALON_SPA',    label: 'Salon & Spa',         emoji: '✂️' },
  { id: 'JEWELLERY',    label: 'Jewellery',           emoji: '💍' },
  { id: 'REAL_ESTATE',  label: 'Real Estate',         emoji: '🏠' },
  { id: 'COACHING',     label: 'Coaching',            emoji: '📚' },
  { id: 'CLINIC',       label: 'Clinic / Doctor',     emoji: '🏥' },
  { id: 'FURNITURE',    label: 'Furniture',           emoji: '🛋️' },
  { id: 'MANUFACTURER', label: 'Manufacturer',        emoji: '🏭' },
  { id: 'PHARMACY',     label: 'Pharmacy',            emoji: '💊' },
  { id: 'GYM_FITNESS',  label: 'Gym / Fitness',       emoji: '💪' },
  { id: 'OTHER',        label: 'Other',               emoji: '🏢' },
];

const STATES = [
  'Maharashtra','Karnataka','Tamil Nadu','Gujarat','Rajasthan','Uttar Pradesh',
  'West Bengal','Telangana','Andhra Pradesh','Kerala','Madhya Pradesh',
  'Bihar','Punjab','Haryana','Delhi','Other',
];

const STEPS = [
  { icon: Building2, title: 'Business Details',  sub: 'Tell us about your business' },
  { icon: Palette,   title: 'Brand Identity',    sub: 'Your brand colours and voice' },
  { icon: Package,   title: 'Products & Services', sub: 'What you sell' },
  { icon: Target,    title: 'Marketing Goals',   sub: 'What you want to achieve' },
  { icon: Rocket,    title: 'All Done!',          sub: 'Setting everything up' },
];

type Product = { name: string; description: string; price: string };

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const [step1, setStep1] = useState({
    businessName: '', category: '', phone: '', whatsappNumber: '', city: '', state: '',
  });
  const [step2, setStep2] = useState({
    description: '', tagline: '', targetAudience: '', usp: '',
    primaryColor: '#0EA5E9', secondaryColor: '#F59E0B',
  });
  const [step3, setStep3] = useState<{ products: Product[] }>({
    products: [{ name: '', description: '', price: '' }],
  });
  const [step4, setStep4] = useState({
    marketingGoals: '', monthlyAdBudget: '', competitors: '',
  });

  function addProduct() {
    setStep3(s => ({ products: [...s.products, { name: '', description: '', price: '' }] }));
  }
  function updateProduct(i: number, key: keyof Product, val: string) {
    setStep3(s => {
      const p = [...s.products];
      p[i] = { ...p[i], [key]: val };
      return { products: p };
    });
  }
  function removeProduct(i: number) {
    setStep3(s => ({ products: s.products.filter((_, idx) => idx !== i) }));
  }

  async function handleNext() {
    if (step < 3) { setStep(s => s + 1); return; }
    // Final step — submit
    setLoading(true);
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step1, step2, step3, step4 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Setup failed');
      setStep(4);
      setDone(true);
      setTimeout(() => router.push('/dashboard'), 3000);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isStepValid = () => {
    if (step === 0) return step1.businessName && step1.category && step1.city && step1.state;
    if (step === 1) return step2.description && step2.targetAudience;
    if (step === 2) return step3.products.some(p => p.name);
    if (step === 3) return step4.marketingGoals;
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-slate-50 py-10 px-4">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-8 text-center">
        <div className="flex items-center gap-2 justify-center mb-4">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center font-black text-white text-lg font-display">S</div>
          <span className="text-slate-800 font-bold text-xl font-display">GrowthMark</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 font-display mb-2">Set up your business profile</h1>
        <p className="text-slate-500">This information powers your website, creatives and marketing strategy.</p>
      </div>

      {/* Step indicators */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="flex items-center justify-between gap-1">
          {STEPS.slice(0, 4).map((s, i) => (
            <div key={i} className="flex items-center flex-1">
              <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all
                ${step > i ? 'bg-green-500' : step === i ? 'bg-primary-600' : 'bg-slate-200'}`}>
                {step > i ? <CheckCircle2 size={18} className="text-white" /> :
                  <s.icon size={16} className={step >= i ? 'text-white' : 'text-slate-500'} />}
              </div>
              {i < 3 && <div className={`flex-1 h-0.5 mx-1 ${step > i ? 'bg-green-500' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          {STEPS.slice(0, 4).map((s, i) => (
            <div key={i} className="flex-1 text-center" style={{ maxWidth: '25%' }}>
              <div className={`text-xs font-semibold truncate ${step === i ? 'text-slate-900' : 'text-slate-400'}`}>{s.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Form card */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl">

          {/* STEP 0: Business Details */}
          {step === 0 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 font-display">Tell us about your business</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Business Name *</label>
                  <input value={step1.businessName} onChange={e => setStep1(s => ({ ...s, businessName: e.target.value }))}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    placeholder="e.g. Ravi's Clothing Store" required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Business Category *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map(c => (
                      <label key={c.id} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all text-sm
                        ${step1.category === c.id ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-white/15 text-slate-500 hover:border-white/30'}`}>
                        <input type="radio" name="category" value={c.id}
                          checked={step1.category === c.id}
                          onChange={() => setStep1(s => ({ ...s, category: c.id }))}
                          className="sr-only" />
                        <span>{c.emoji}</span> <span className="font-medium truncate">{c.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Business Phone *</label>
                  <input type="tel" value={step1.phone} onChange={e => setStep1(s => ({ ...s, phone: e.target.value }))}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    placeholder="9876543210" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">WhatsApp Number</label>
                  <input type="tel" value={step1.whatsappNumber} onChange={e => setStep1(s => ({ ...s, whatsappNumber: e.target.value }))}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    placeholder="Same as above or different" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">City *</label>
                  <input value={step1.city} onChange={e => setStep1(s => ({ ...s, city: e.target.value }))}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    placeholder="e.g. Nashik" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">State *</label>
                  <select value={step1.state} onChange={e => setStep1(s => ({ ...s, state: e.target.value }))}
                    className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500" required>
                    <option value="">Select state</option>
                    {STATES.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Brand Identity */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 font-display">Brand Identity</h2>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Business Description *</label>
                <textarea value={step2.description} onChange={e => setStep2(s => ({ ...s, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
                  placeholder="Describe your business — what you sell, your story, what makes you different..."
                  rows={3} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tagline <span className="text-slate-500 font-normal">(optional)</span></label>
                <input value={step2.tagline} onChange={e => setStep2(s => ({ ...s, tagline: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  placeholder="e.g. 'Nashik's Finest Clothing Since 2010'" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Audience *</label>
                <textarea value={step2.targetAudience} onChange={e => setStep2(s => ({ ...s, targetAudience: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
                  placeholder="Who are your customers? e.g. Women aged 25-45 in Nashik who buy ethnic wear for festivals"
                  rows={2} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">What makes you unique?</label>
                <input value={step2.usp} onChange={e => setStep2(s => ({ ...s, usp: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  placeholder="e.g. Widest ethnic range in city, same-day alteration, lowest prices" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Brand Colours</label>
                <div className="flex gap-4">
                  <div className="flex items-center gap-3">
                    <input type="color" value={step2.primaryColor}
                      onChange={e => setStep2(s => ({ ...s, primaryColor: e.target.value }))}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300" />
                    <span className="text-slate-600 text-sm">Primary</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="color" value={step2.secondaryColor}
                      onChange={e => setStep2(s => ({ ...s, secondaryColor: e.target.value }))}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300" />
                    <span className="text-slate-600 text-sm">Secondary</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Products */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 font-display">Products & Services</h2>
              <p className="text-slate-500 text-sm">Add your main products or services. AI will use these in creatives and your website.</p>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {step3.products.map((p, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-700 text-sm font-semibold">Product / Service {i + 1}</span>
                      {step3.products.length > 1 && (
                        <button onClick={() => removeProduct(i)} className="text-red-500 hover:text-red-700 text-xs">Remove</button>
                      )}
                    </div>
                    <input value={p.name} onChange={e => updateProduct(i, 'name', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                      placeholder="Product / service name" />
                    <div className="grid grid-cols-3 gap-2">
                      <input value={p.description} onChange={e => updateProduct(i, 'description', e.target.value)}
                        className="col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                        placeholder="Short description" />
                      <input value={p.price} onChange={e => updateProduct(i, 'price', e.target.value)}
                        className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                        placeholder="Price (₹)" />
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={addProduct} type="button"
                className="w-full py-2.5 border border-dashed border-white/30 text-slate-500 hover:text-white hover:border-white/50 rounded-xl text-sm font-medium transition-all">
                + Add another product
              </button>
            </div>
          )}

          {/* STEP 3: Marketing Goals */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold text-slate-900 font-display">Marketing Goals</h2>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">What do you want to achieve? *</label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {['More walk-in customers', 'Online enquiries / leads', 'Brand awareness', 'Festive season sales', 'Repeat customers', 'Social media followers'].map(goal => (
                    <label key={goal} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer text-sm transition-all
                      ${step4.marketingGoals.includes(goal) ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-white/15 text-slate-500 hover:border-white/30'}`}>
                      <input type="checkbox" checked={step4.marketingGoals.includes(goal)}
                        onChange={e => setStep4(s => ({
                          ...s,
                          marketingGoals: e.target.checked
                            ? (s.marketingGoals ? s.marketingGoals + ', ' + goal : goal)
                            : s.marketingGoals.split(', ').filter(g => g !== goal).join(', ')
                        }))}
                        className="accent-primary-600" />
                      {goal}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Monthly advertising budget</label>
                <select value={step4.monthlyAdBudget} onChange={e => setStep4(s => ({ ...s, monthlyAdBudget: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30">
                  <option value="">Not sure yet</option>
                  <option value="under_5000">Under ₹5,000/month</option>
                  <option value="5000_10000">₹5,000 – ₹10,000/month</option>
                  <option value="10000_25000">₹10,000 – ₹25,000/month</option>
                  <option value="over_25000">Over ₹25,000/month</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Main competitors <span className="text-slate-500 font-normal">(optional)</span></label>
                <input value={step4.competitors} onChange={e => setStep4(s => ({ ...s, competitors: e.target.value }))}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  placeholder="e.g. XYZ Store, ABC Mall" />
              </div>
            </div>
          )}

          {/* STEP 4: Done */}
          {step === 4 && (
            <div className="text-center py-8 animate-fade-in">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 font-display mb-3">You're all set! 🎉</h2>
              <p className="text-slate-500 mb-6">We're generating your website and preparing your first creatives. Redirecting to your dashboard...</p>
              <div className="flex items-center justify-center gap-2 text-primary-600">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-sm">Setting up your dashboard...</span>
              </div>
            </div>
          )}

          {/* Navigation */}
          {step < 4 && (
            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <button onClick={() => setStep(s => s - 1)}
                  className="flex-1 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all">
                  ← Back
                </button>
              )}
              <button onClick={handleNext} disabled={!isStepValid() || loading}
                className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed
                           text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2
                           shadow-lg shadow-primary-600/30">
                {loading && <Loader2 size={18} className="animate-spin" />}
                {step === 3 ? (loading ? 'Setting up...' : 'Complete Setup →') : 'Continue →'}
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-slate-400 text-xs mt-4">
          Step {Math.min(step + 1, 4)} of 4 — Your information is used only to run your marketing.
        </p>
      </div>
    </div>
  );
}
