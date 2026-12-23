import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import DividerFooter from '../components/DividerAndFooter';
import logo from '/logoM.png';

const About = () => {
  const [aboutImage, setAboutImage] = useState(null);

  useEffect(() => {
    const fetchAboutImage = async () => {
      try {
        const aboutQuery = query(collection(db, 'aboutImages'), where('active', '==', true));
        const snapshot = await getDocs(aboutQuery);
        const activeImage = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
          .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))[0];
        if (activeImage?.imageUrl) setAboutImage(activeImage.imageUrl);
      } catch (error) {
        console.error('Failed to load About Us image:', error);
      }
    };
    fetchAboutImage();
  }, []);

  return (
    <>
      <div className="font-sans" style={{ background: "var(--color-cream)" }}>

        {/* ── Hero ── */}
        <div className="relative overflow-hidden" style={{ background: "var(--color-frosting)" }}>
          {/* Soft rose blob */}
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ background: "var(--color-rose)" }} />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none"
            style={{ background: "var(--color-burgundy)" }} />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 text-center relative z-10">
            <div className="flex justify-center mb-6">
              <img
                src={logo}
                alt="So Fresh Delights"
                className="h-20 w-20 md:h-24 md:w-24 rounded-full object-cover shadow-md"
                style={{ border: "3px solid var(--color-rose-lt)" }}
              />
            </div>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-5"
              style={{
                background: "var(--color-cream)",
                color: "var(--color-burgundy)",
                border: "1.5px solid var(--color-rose-lt)",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--color-burgundy)" }} />
              Our journey began in 2023 • Baked with Love
            </div>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-4"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}
            >
              So Fresh Delights
            </h1>
            <p className="text-base md:text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: "var(--color-rose)" }}>
              Freshly baked, specially made, and delivered with love.
            </p>
          </div>
          {/* Bottom gradient strip */}
          <div className="absolute bottom-0 left-0 right-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, var(--color-rose-lt), transparent)" }} />
        </div>

        {/* ── Our Story ── */}
        <section className="w-full px-5 sm:px-8 lg:px-12 py-14 md:py-20">
          <div className="w-full mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-14 items-center mb-14">
              <div className="w-full overflow-hidden rounded-lg bg-white shadow-lg">
                {aboutImage ? (
                  <img src={aboutImage} alt="Freshly baked treats from So Fresh Delights" className="block w-full h-auto object-contain" />
                ) : (
                  <div className="w-full min-h-72 flex items-center justify-center" style={{ background: "var(--color-frosting)" }}>
                    <img src={logo} alt="So Fresh Delights" className="h-32 w-32 rounded-full object-cover" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: "var(--color-rose)" }}>Welcome to So Fresh Delights</p>
                <h2 className="text-3xl md:text-4xl font-light leading-tight mb-4" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                  Baked with Love, Made Fresh for You
                </h2>
                <div className="section-divider md:mx-0" />
                <p className="text-sm md:text-base leading-7 mt-5" style={{ color: "var(--color-espresso)", opacity: 0.78 }}>
                  We are a home bakery born from a passion for baking and the simple joy of creating sweet moments.
                  What began in 2023 has grown into a place where every cake, dessert, and celebration creation
                  receives the care it deserves. We bake only after you order, because every fresh bake begins with you.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-16">
              {[
                { emoji: "🥣", title: "Freshly Baked to Order", desc: "Every item is prepared after you place your order, so it reaches you at its delicious best." },
                { emoji: "🌾", title: "No Pre-Stored Products", desc: "We never keep ready-made baked goods waiting. Fresh means fresher taste and feeling." },
                { emoji: "💛", title: "Made with Love", desc: "Every creation carries care, passion, and dedication from our kitchen to your celebration." },
                { emoji: "🎨", title: "Customized for You", desc: "Your ideas and preferences inspire our designs, flavours, and personal touches." },
              ].map(({ emoji, title, desc }) => (
                <div key={title} className="p-6 rounded-2xl text-center transition-all duration-200" style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", boxShadow: "0 2px 10px rgba(128,26,53,0.06)" }}>
                  <div className="text-3xl mb-3">{emoji}</div>
                  <h3 className="font-semibold mb-2 text-base" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>{title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--color-espresso)", opacity: 0.7 }}>{desc}</p>
                </div>
              ))}
            </div>

            <div className="text-center max-w-2xl mx-auto p-7 rounded-2xl" style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-rose-lt)", boxShadow: "0 2px 12px rgba(128,26,53,0.08)" }}>
              <span className="text-4xl block mb-3">🍃</span>
              <p className="italic text-sm leading-relaxed" style={{ color: "var(--color-espresso)", opacity: 0.8 }}>
                "Freshness you can taste. Care you can feel. A little sweetness that makes every celebration feel complete."
              </p>
              <p className="text-xs mt-3 font-semibold" style={{ color: "var(--color-burgundy)" }}>— So Fresh Delights Team</p>
            </div>
          </div>
        </section>

        {/* ── Product Highlights ── */}
        <div className="py-12" style={{ background: "var(--color-cream-dk)" }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
              {[
                { emoji: "🎂", title: "Classic Cakes",    sub: "Moist, fluffy, custom-designed" },
                { emoji: "🍪", title: "Artisan Cookies",  sub: "Buttery, crunchy, melt-in-mouth" },
                { emoji: "�", title: "Jar Cakes",        sub: "Layered happiness, portable joy" },
              ].map(({ emoji, title, sub }) => (
                <div key={title}>
                  <div className="text-3xl mb-2">{emoji}</div>
                  <h3 className="font-semibold text-sm uppercase tracking-wide" style={{ color: "var(--color-burgundy)" }}>
                    {title}
                  </h3>
                  <p className="text-xs mt-1" style={{ color: "var(--color-rose)" }}>{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CTA ── */}
        <div className="py-14 text-center" style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
          <div className="max-w-2xl mx-auto px-4">
            <h3 className="text-xl mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Come, taste the love.
            </h3>
            <p className="text-sm mb-7" style={{ color: "var(--color-rose)" }}>
              Order online or drop by our bakery – we're waiting to welcome you with a warm smile (and a free sample).
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="/"
                className="inline-block px-7 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-sm active:scale-95"
                style={{ background: "var(--color-burgundy)", color: "#fff" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}
              >
                View Full Menu
              </a>
              <a
                href="/contact"
                className="inline-block px-7 py-2.5 rounded-full text-sm font-medium transition-all duration-200"
                style={{
                  border: "1.5px solid var(--color-burgundy)",
                  color: "var(--color-burgundy)",
                  background: "transparent",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream-dk)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                Contact Us
              </a>
            </div>
            <p className="text-xs mt-6" style={{ color: "var(--color-rose)" }}>
              ✨ Made from scratch, baked fresh daily, served with love ✨
            </p>
          </div>
        </div>
      </div>

      <DividerFooter />
    </>
  );
};

export default About;
