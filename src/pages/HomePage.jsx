import React, { useEffect, useState, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, auth, provider } from "../firebaseConfig";
import { signInWithPopup } from "firebase/auth";
import ProductCard from "../components/ProductCard";
import DividerFooter from "../components/DividerAndFooter";
import BottomBanner from "./BannerBottom";
import TrendyPosters from "./TrendyPosters";
import CustomerReviews from "../components/CustomerReviews";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const searchRef = useRef(null);
  
  // 👇 GLOBAL REFS FOR DESKTOP ARROWS
  const scrollRefs = useRef({});
  const intervalIds = useRef({});

  const heroMessages = [
    "✨ Baked fresh every morning",
    "🎂 Custom cakes for every celebration",
    "🚚 Same-day delivery available",
    "💝 Made with love, always",
  ];

  const seasonalOffer = {
    active: true,
    title: "🌸 Easter Special",
    description: "20% off on all eggless cakes",
    endDate: new Date(2025, 3, 20),
  };

  const featuredCategories = ["Cakes", "Cookies", "Cupcakes", "Pastries"];

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, "products"));
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(items);
        setFilteredProducts(items);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    const filtered = products.filter((item) =>
      (item?.name || "").toLowerCase().includes(search.toLowerCase())
    );
    setFilteredProducts(filtered);
    if (search.trim().length > 1) {
      setSearchSuggestions(
        products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5).map((p) => p.name)
      );
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [search, products]);

  useEffect(() => {
    const id = setInterval(() => setHeroIndex((p) => (p + 1) % heroMessages.length), 4000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!seasonalOffer.active) return;
    const tick = () => {
      const diff = seasonalOffer.endDate - new Date();
      if (diff <= 0) { setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 }); return; }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const h = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const handleGoogleLogin = async () => {
    try { await signInWithPopup(auth, provider); setShowLoginModal(false); }
    catch (e) { console.error(e); }
  };

  const groupedByCategory = filteredProducts.reduce((g, p) => {
    const cat = p?.category || "Uncategorized";
    if (!g[cat]) g[cat] = [];
    g[cat].push(p);
    return g;
  }, {});

  const SkeletonCard = () => (
    <div className="min-w-[190px] max-w-[210px] flex-shrink-0 animate-pulse rounded-2xl overflow-hidden"
      style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
      <div className="w-full aspect-square" style={{ background: "var(--color-cream)" }} />
      <div className="p-3 space-y-2">
        <div className="h-3 rounded-full w-3/4" style={{ background: "var(--color-cream-dk)" }} />
        <div className="h-2 rounded-full w-1/2" style={{ background: "var(--color-cream-dk)" }} />
        <div className="flex justify-between items-center mt-3">
          <div className="h-4 rounded-full w-1/3" style={{ background: "var(--color-cream-dk)" }} />
          <div className="h-7 w-16 rounded-full" style={{ background: "var(--color-cream-dk)" }} />
        </div>
      </div>
    </div>
  );

  const categoryEmoji = (cat) =>
    cat === "Cakes" ? "🎂" : cat === "Cookies" ? "🍪" : cat === "Cupcakes" ? "🧁" : "🍰";

  return (
    <>
      <style>{`
        .hide-scrollbar { overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>

      <div className="min-h-screen font-sans overflow-x-hidden" style={{ background: "var(--color-cream)" }}>
        <div className="relative">
          {/* Subtle background blobs */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-30"
              style={{ background: "var(--color-rose-lt)" }} />
            <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20"
              style={{ background: "var(--color-cream-dk)" }} />
          </div>

          {/* 👇 RESPONSIVE WIDTH: Mobile = 100%, Desktop = 90% centered */}
          <div className="w-full lg:max-w-[90%] lg:mx-auto py-6 md:py-10 relative z-10">

            {/* Rotating hero tagline */}
            <div className="text-center mb-5">
              <p className="text-sm font-medium animate-fade-in" style={{ color: "var(--color-burgundy)" }}>
                {heroMessages[heroIndex]}
              </p>
            </div>

            {/* Main header */}
            <div className="text-center mb-8">
              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight mb-2"
                style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}
              >
                So Fresh Delights
              </h1>
              <p className="text-sm sm:text-base max-w-2xl mx-auto" style={{ color: "var(--color-rose)" }}>
                Crafting sweet moments with artisanal delights
              </p>
              <div className="section-divider mt-3" />
            </div>

            {/* Seasonal offer banner */}
            {seasonalOffer.active && timeLeft.days + timeLeft.hours + timeLeft.minutes + timeLeft.seconds > 0 && (
              <div
                className="mb-8 rounded-2xl p-4 text-center"
                style={{
                  background: "linear-gradient(135deg, var(--color-frosting) 0%, var(--color-cream) 100%)",
                  border: "1.5px solid var(--color-rose-lt)",
                  boxShadow: "0 2px 12px rgba(128,26,53,0.08)",
                }}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <span className="text-2xl mr-2">🎉</span>
                    <span className="font-semibold" style={{ color: "var(--color-burgundy)", fontFamily: "var(--font-serif)" }}>
                      {seasonalOffer.title}
                    </span>
                    <span className="text-sm ml-2" style={{ color: "var(--color-rose)" }}>
                      {seasonalOffer.description}
                    </span>
                  </div>
                  <div className="flex gap-2 text-sm">
                    {[
                      { val: timeLeft.days,    label: "d" },
                      { val: timeLeft.hours,   label: "h" },
                      { val: timeLeft.minutes, label: "m" },
                      { val: timeLeft.seconds, label: "s" },
                    ].map(({ val, label }) => (
                      <div
                        key={label}
                        className="rounded-lg px-2.5 py-1 font-mono font-semibold shadow-sm text-sm"
                        style={{ background: "var(--color-frosting)", color: "var(--color-burgundy)", border: "1px solid var(--color-rose-lt)" }}
                      >
                        {String(val).padStart(2, "0")}{label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Search */}
            <div className="mb-8 max-w-xl mx-auto relative" ref={searchRef}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search cakes, cookies, gifts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => search.trim().length > 1 && setShowSuggestions(true)}
                  className="w-full pl-4 pr-10 py-3 rounded-xl text-sm transition-all duration-200 outline-none"
                  style={{
                    background: "var(--color-frosting)",
                    border: "1.5px solid var(--color-cream-dk)",
                    color: "var(--color-espresso)",
                    boxShadow: "0 2px 8px rgba(128,26,53,0.06)",
                  }}
                  onFocusCapture={(e) => {
                    e.currentTarget.style.borderColor = "var(--color-rose)";
                    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(216,112,140,0.15)";
                  }}
                  onBlurCapture={(e) => {
                    e.currentTarget.style.borderColor = "var(--color-cream-dk)";
                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(128,26,53,0.06)";
                  }}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--color-rose)" }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              {/* Suggestions */}
              {showSuggestions && searchSuggestions.length > 0 && (
                <div
                  className="absolute z-20 mt-1 w-full rounded-xl overflow-hidden shadow-lg"
                  style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}
                >
                  {searchSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-4 py-2.5 text-sm transition-colors"
                      style={{ color: "var(--color-espresso)" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-cream)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      onClick={() => { setSearch(sug); setShowSuggestions(false); }}
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Category badges */}
            <div className="mb-10 flex justify-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
              {featuredCategories.map((cat) => (
                <a
                  key={cat}
                  href={`/category/${cat.toLowerCase()}`}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 shadow-sm whitespace-nowrap"
                  style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-rose-lt)", color: "var(--color-burgundy)" }}
                >
                  {cat}
                </a>
              ))}
            </div>

            {/* Product sections */}
            {loading ? (
              <div className="space-y-12">
                {[1, 2, 3].map((_, idx) => (
                  <div key={idx}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full animate-pulse" style={{ background: "var(--color-cream-dk)" }} />
                      <div className="flex-grow">
                        <div className="h-5 rounded-full w-32 animate-pulse" style={{ background: "var(--color-cream-dk)" }} />
                        <div className="h-px w-16 mt-1" style={{ background: "var(--color-cream-dk)" }} />
                      </div>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-3 hide-scrollbar">
                      {[1, 2, 3, 4].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : Object.entries(groupedByCategory).length === 0 ? (
              <div className="text-center py-16">
                <div
                  className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ background: "var(--color-cream)" }}
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    style={{ color: "var(--color-rose)" }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg mb-1" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                  No products found
                </h3>
                <p className="text-sm" style={{ color: "var(--color-rose)" }}>Try adjusting your search terms</p>
              </div>
            ) : (
              Object.entries(groupedByCategory).map(([category, items]) => {
                const scrollId = `scroll_${category}`;
                const isDesktop = typeof window !== "undefined" && window.innerWidth > 1024;

                // Desktop Arrow Logic (Continuous Scroll)
                const startScroll = (direction) => {
                  if (intervalIds.current[scrollId]) {
                    clearInterval(intervalIds.current[scrollId]);
                  }
                  intervalIds.current[scrollId] = setInterval(() => {
                    if (scrollRefs.current[scrollId]) {
                      scrollRefs.current[scrollId].scrollBy({ left: direction * 30, behavior: "auto" });
                    }
                  }, 50);
                };

                const stopScroll = () => {
                  if (intervalIds.current[scrollId]) {
                    clearInterval(intervalIds.current[scrollId]);
                    delete intervalIds.current[scrollId];
                  }
                };

                return (
                  <div key={category} className="mb-12 animate-fade-in relative group">
                    <div className="mb-5">
                      <div className="flex items-center gap-3 group">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110"
                          style={{ background: "var(--color-cream-dk)" }}
                        >
                          <span className="text-xl">{categoryEmoji(category)}</span>
                        </div>
                        <div className="flex-grow">
                          <h2
                            className="text-xl md:text-2xl font-light tracking-wide"
                            style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}
                          >
                            {category}
                          </h2>
                          <div
                            className="h-px w-14 mt-1 rounded-full transition-all duration-300 group-hover:w-24"
                            style={{ background: "linear-gradient(90deg, var(--color-burgundy), var(--color-rose))" }}
                          />
                        </div>
                        <span className="text-xs font-medium" style={{ color: "var(--color-rose)" }}>
                          {items.length} item{items.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>

                    {/* 
                       ═══════════════════════════════════════════
                       CONDITIONAL RENDER:
                       - Mobile/Tablet: Simple scroll (no arrows)
                       - Desktop: Continuous scroll arrows
                       ═══════════════════════════════════════════
                    */}
                    {isDesktop ? (

                      /* ─── DESKTOP LAYOUT (Arrows + Continuous Scroll) ─── */
                      <div className="relative flex items-center">
                        {/* Left Arrow */}
                        <button
                          onMouseDown={() => startScroll(-1)}
                          onMouseUp={stopScroll}
                          onMouseLeave={stopScroll}
                          className="absolute -left-2 lg:-left-6 z-20 w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
                          style={{
                            background: "var(--color-frosting)",
                            border: "1.5px solid var(--color-rose-lt)",
                            color: "var(--color-burgundy)",
                            boxShadow: "0 4px 14px rgba(128,26,53,0.15)",
                          }}
                          aria-label="Scroll Left"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>

                        {/* Scrollable Container */}
                        <div
                          ref={(el) => { scrollRefs.current[scrollId] = el; }}
                          className="relative overflow-x-auto hide-scrollbar pb-3 w-full mx-2 lg:mx-6"
                        >
                          <div className="flex gap-4 px-1">
                            {items.map((product, i) => (
                              <div
                                key={product.id}
                                className="min-w-[190px] max-w-[210px] flex-shrink-0 transition-all duration-300 hover:scale-[1.02]"
                                style={{ transitionDelay: `${i * 30}ms` }}
                              >
                                <ProductCard product={product} onLoginRequired={() => setShowLoginModal(true)} />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Right Arrow */}
                        <button
                          onMouseDown={() => startScroll(1)}
                          onMouseUp={stopScroll}
                          onMouseLeave={stopScroll}
                          className="absolute -right-2 lg:-right-6 z-20 w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
                          style={{
                            background: "var(--color-frosting)",
                            border: "1.5px solid var(--color-rose-lt)",
                            color: "var(--color-burgundy)",
                            boxShadow: "0 4px 14px rgba(128,26,53,0.15)",
                          }}
                          aria-label="Scroll Right"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>

                    ) : (

                      /* ─── MOBILE / TABLET LAYOUT (Simple Scroll, No Arrows) ─── */
                      <div className="relative hide-scrollbar pb-3">
                        <div className="flex gap-4 px-1">
                          {items.map((product, i) => (
                            <div
                              key={product.id}
                              className="min-w-[190px] max-w-[210px] flex-shrink-0 transition-all duration-300 hover:scale-[1.02]"
                              style={{ transitionDelay: `${i * 30}ms` }}
                            >
                              <ProductCard product={product} onLoginRequired={() => setShowLoginModal(true)} />
                            </div>
                          ))}
                        </div>
                      </div>

                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Scroll to top */}
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-24 right-6 z-40 p-2.5 rounded-full shadow-md transition-all duration-300 hover:scale-110 active:scale-95"
            style={{
              background: "var(--color-frosting)",
              border: "1.5px solid var(--color-rose-lt)",
              color: "var(--color-burgundy)",
              boxShadow: "0 4px 14px rgba(128,26,53,0.18)",
            }}
            aria-label="Scroll to top"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        )}

        {/* Login Modal */}
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div
              className="rounded-2xl shadow-xl px-6 py-6 w-[90%] max-w-md text-center"
              style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}
            >
              <h2
                className="text-xl mb-2"
                style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}
              >
                Login Required
              </h2>
              <p className="text-sm mb-5" style={{ color: "var(--color-rose)" }}>
                Please sign in with Google to add items to your cart.
              </p>
              <button
                onClick={handleGoogleLogin}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full font-semibold text-sm transition-all duration-200 shadow-sm active:scale-95"
                style={{ background: "var(--color-burgundy)", color: "#fff" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-burgundy)")}
              >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
                Continue with Google
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="mt-3 text-xs underline transition"
                style={{ color: "var(--color-rose)" }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <CustomerReviews />
      <BottomBanner />
      <TrendyPosters />
      <DividerFooter />
    </>
  );
};

export default HomePage;