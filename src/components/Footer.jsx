import React, { useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Send, ArrowRight } from 'lucide-react';

const BakeryFooter = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = () => {
    console.log('Subscribed:', email);
    setEmail('');
  };

  // Brand Colors based on your design system
  const colors = {
    creamBg: '#f5efe8',    // Slightly darker warm cream (Adds depth)
    burgundy: '#6e223a',   // Berry Burgundy
    burgundyLight: '#8a3b55',
    burgundyDark: '#50182a',
    rose: '#d8849e',       // Rose
    roseLt: '#d494a6',     // Rose Light
    frosting: '#fff8f5',   // Frosting
    espresso: '#3d2b2a',   // Espresso
  };

  return (
    <footer
      className="relative overflow-hidden font-sans"
      style={{ background: colors.creamBg, color: colors.burgundy }}
    >
      {/* Soft accent glows (adjusted for light background) */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div
          className="absolute top-24 left-10 w-72 h-72 rounded-full blur-[100px]"
          style={{ background: colors.roseLt }}
        />
        <div
          className="absolute bottom-24 right-10 w-96 h-96 rounded-full blur-[120px]"
          style={{ background: colors.rose }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

          {/* ── Brand ── */}
          <div>
            <h3
              className="text-2xl md:text-3xl font-light mb-3 tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: colors.burgundy }}
            >
              So Fresh Delights
            </h3>
            <div
              className="w-14 h-1 rounded-full mb-4"
              style={{ background: `linear-gradient(90deg, ${colors.burgundy}, ${colors.rose})` }}
            />
            <p className="text-sm leading-relaxed mb-6" style={{ color: colors.burgundy, opacity: 0.75 }}>
              Handmade pastries, elegant cakes, and artisan sweets crafted fresh every day with love and quality ingredients.
            </p>
            <div className="flex space-x-3">
              {[Facebook, Instagram, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200"
                  style={{ 
                    background: 'rgba(110, 34, 58, 0.10)', 
                    border: `1px solid ${colors.roseLt}`,
                    color: colors.burgundy
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = colors.burgundy;
                    e.currentTarget.style.borderColor = colors.burgundy;
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(110, 34, 58, 0.10)';
                    e.currentTarget.style.borderColor = colors.roseLt;
                    e.currentTarget.style.color = colors.burgundy;
                  }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* ── Treats ── */}
          <div>
            <h4
              className="text-sm font-semibold mb-5 uppercase tracking-widest"
              style={{ color: colors.rose }}
            >
              Treats
            </h4>
            <ul className="space-y-2.5 text-sm" style={{ color: colors.burgundy, opacity: 0.75 }}>
              {['Cakes', 'Cookies', 'Cupcakes', 'Pastries', 'Gift Boxes', 'Seasonal'].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="flex items-center group transition"
                    onMouseEnter={e => (e.currentTarget.style.color = colors.burgundyLight)}
                    onMouseLeave={e => (e.currentTarget.style.color = '')}
                  >
                    <ArrowRight
                      size={12}
                      className="mr-2 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200"
                      style={{ color: colors.rose }}
                    />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── About ── */}
          <div>
            <h4
              className="text-sm font-semibold mb-5 uppercase tracking-widest"
              style={{ color: colors.rose }}
            >
              About
            </h4>
            <ul className="space-y-2.5 text-sm" style={{ color: colors.burgundy, opacity: 0.75 }}>
              {['Our Story', 'Careers', 'Press', 'Contact', 'FAQs'].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="flex items-center group transition"
                    onMouseEnter={e => (e.currentTarget.style.color = colors.burgundyLight)}
                    onMouseLeave={e => (e.currentTarget.style.color = '')}
                  >
                    <ArrowRight
                      size={12}
                      className="mr-2 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200"
                      style={{ color: colors.rose }}
                    />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Newsletter + Contact ── */}
          <div>
            <h4
              className="text-sm font-semibold mb-5 uppercase tracking-widest"
              style={{ color: colors.rose }}
            >
              Stay in Touch
            </h4>
            <p className="text-sm mb-4" style={{ color: colors.burgundy, opacity: 0.75 }}>
              Join our sweet list for exclusive updates &amp; seasonal offers.
            </p>
            <div 
              className="flex mb-6 rounded-xl overflow-hidden border" 
              style={{ borderColor: colors.roseLt }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="flex-1 px-3 py-2 text-sm outline-none placeholder-gray-400"
                style={{
                  background: 'rgba(110, 34, 58, 0.05)',
                  color: colors.burgundy,
                }}
              />
              <button
                onClick={handleSubscribe}
                className="px-4 flex items-center justify-center transition-all duration-200 text-white"
                style={{ background: colors.burgundy }}
                onMouseEnter={e => (e.currentTarget.style.background = colors.burgundyDark)}
                onMouseLeave={e => (e.currentTarget.style.background = colors.burgundy)}
              >
                <Send size={15} />
              </button>
            </div>

            <div className="space-y-2.5 text-sm" style={{ color: colors.burgundy, opacity: 0.75 }}>
              {[
                { Icon: Phone, text: '+91 9440051099' },
                { Icon: Mail,  text: 'sofreshdelights@gmail.com' },
                { Icon: MapPin, text: 'Rampally, Hyderabad – 501301' },
              ].map(({ Icon, text }, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Icon size={13} style={{ color: colors.rose }} className="flex-shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CTA Banner ── */}
        <div
          className="text-center rounded-2xl py-10 px-6 mb-12"
          style={{
            background: `linear-gradient(135deg, ${colors.burgundy} 0%, ${colors.rose} 100%)`,
            border: `1px solid ${colors.roseLt}`,
          }}
        >
          <h3
            className="text-2xl sm:text-3xl font-light mb-3 tracking-tight text-white"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Let us bake your next celebration.
          </h3>
          <p className="text-sm sm:text-base mb-6 text-white" style={{ opacity: 0.85 }}>
            Weddings, birthdays, or just because — it's sweeter with So Fresh Delights.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="#"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm transition-all duration-200 active:scale-95 shadow-md"
              style={{ background: colors.creamBg, color: colors.burgundy }}
              onMouseEnter={e => (e.currentTarget.style.background = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.background = colors.creamBg)}
            >
              <Mail size={16} />
              Start an Order
            </a>
            <a
              href="/Gallery"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                border: '1.5px solid rgba(255,255,255,0.4)',
                color: '#fff',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)')}
            >
              View Gallery
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="w-full h-px mb-6" style={{ background: colors.roseLt, opacity: 0.4 }} />

        {/* ── Bottom Bar ── */}
        <div
          className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs"
          style={{ color: colors.burgundy, opacity: 0.6 }}
        >
          <div className="flex flex-col items-center sm:items-start gap-1">
            <span>© {new Date().getFullYear()} So Fresh Delights. All rights reserved.</span>
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-1.5 text-[10px]">
              <span>Developed by</span>
              <a
                href="mailto:aman5678mishra@outlook.com"
                className="flex items-center gap-0.5 transition"
                onMouseEnter={e => (e.currentTarget.style.color = colors.rose)}
                onMouseLeave={e => (e.currentTarget.style.color = '')}
              >
                <Mail size={9} />
                <span>Aman Mishra</span>
              </a>
              <span>•</span>
              <a
                href="https://instagram.com/aman_mishra_692"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-0.5 transition"
                onMouseEnter={e => (e.currentTarget.style.color = colors.rose)}
                onMouseLeave={e => (e.currentTarget.style.color = '')}
              >
                <Instagram size={9} />
                <span>@aman_mishra_692</span>
              </a>
            </div>
          </div>
          <div className="flex space-x-5">
            {['Privacy Policy', 'Terms', 'Accessibility'].map((item) => (
              <a
                key={item}
                href="#"
                className="transition"
                onMouseEnter={e => (e.currentTarget.style.color = colors.rose)}
                onMouseLeave={e => (e.currentTarget.style.color = '')}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default BakeryFooter;