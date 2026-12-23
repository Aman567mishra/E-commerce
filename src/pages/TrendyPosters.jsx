import React, { useState, useEffect, useRef } from "react";
import { db } from "../firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";

const TrendyPosters = () => {
  const [posters, setPosters] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const fetchPosters = async () => {
      try {
        const q = query(collection(db, "posters"), where("active", "==", true));
        const querySnapshot = await getDocs(q);
        const fetchedPosters = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosters(fetchedPosters);
      } catch (error) {
        console.error("Error fetching posters:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosters();
  }, []);

  useEffect(() => {
    if (posters.length === 0 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % posters.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [posters.length, isHovered]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + posters.length) % posters.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % posters.length);
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#fffcf5]">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
          <p className="text-amber-800 font-medium">Loading our fresh creations...</p>
        </div>
      </div>
    );
  }

  if (posters.length === 0) return null;

  return (
    <div>
      <div 
        ref={containerRef}
        className="min-h-screen w-full bg-[#fffcf5] flex items-center py-16 md:py-20"
        style={{ minHeight: '100vh' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            {/* LEFT: Rotating Poster Gallery (unchanged) */}
            <div 
              className="relative"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div className="relative group">
                <div className="relative bg-white p-6 rounded-2xl shadow-2xl transform transition-transform duration-500 group-hover:scale-[1.02]">
                  <div className="absolute inset-0 border-2 border-amber-100 rounded-2xl pointer-events-none"></div>
                  <div className="relative overflow-hidden rounded-xl shadow-inner h-[375px] md:h-[500px] mx-auto w-2/3 bg-gray-50">
                    {posters.map((poster, index) => (
                      <div
                        key={poster.id}
                        className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                          index === currentIndex 
                            ? "opacity-100 scale-100" 
                            : "opacity-0 scale-105"
                        }`}
                      >
                        <img
                          src={poster.imageUrl}
                          alt="Artisanal Bakery Creation"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="absolute -top-4 left-10 w-20 h-8 bg-amber-100 transform -rotate-6 shadow-lg rounded-md"></div>
                  <div className="absolute -top-4 right-10 w-20 h-8 bg-amber-100 transform rotate-6 shadow-lg rounded-md"></div>
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <div className="relative">
                      <div className="w-6 h-6 bg-amber-600 rounded-full shadow-xl"></div>
                      <div className="absolute inset-0 rounded-full bg-white/20 animate-ping"></div>
                    </div>
                  </div>
                  {posters.length > 1 && (
                    <>
                      <button
                        onClick={handlePrev}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                        aria-label="Previous image"
                      >
                        <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        onClick={handleNext}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                        aria-label="Next image"
                      >
                        <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
                {posters.length > 1 && (
                  <div className="flex justify-center mt-8 space-x-3">
                    {posters.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        className={`relative w-10 h-1 rounded-full transition-all duration-300 ${
                          currentIndex === idx 
                            ? "bg-amber-600" 
                            : "bg-amber-200 hover:bg-amber-300"
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      >
                        {currentIndex === idx && (
                          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-5 h-5 bg-amber-600 rounded-full shadow-md border-2 border-white"></div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Even smaller, more refined text */}
            <div className="space-y-5">
              {/* Script tagline – very small */}
              <p className="font-script text-base md:text-lg text-amber-600/80 tracking-wide" style={{ fontFamily: "'Brush Script MT', 'Playfair Display', cursive" }}>
                Freshly Baked with Love
              </p>
              <div className="w-8 h-px bg-amber-300 rounded-full"></div>

              {/* Main heading – small but elegant */}
              <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-light text-amber-900 leading-snug tracking-tight">
                Taste the <br />
                <span className="text-amber-600 italic font-extralight">Warmth of</span><br />
                Home Bakery
              </h2>

              {/* Description – smaller */}
              <p className="text-sm text-stone-500 leading-relaxed font-sans border-l border-amber-300 pl-3">
                Every bite tells a story of craftsmanship, natural ingredients, and the joy of sharing. 
                From our oven to your table – unpretentious, honest, and unforgettable.
              </p>

              {/* Three reasons – compact */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="flex items-center gap-2 bg-white/50 p-2 rounded-lg shadow-sm hover:shadow transition">
                  <div className="w-7 h-7 bg-amber-100 rounded-full flex items-center justify-center text-base">🥖</div>
                  <div>
                    <h3 className="font-serif font-medium text-amber-800 text-xs">Artisan Recipe</h3>
                    <p className="text-[10px] text-stone-500">Time‑honoured methods</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-white/50 p-2 rounded-lg shadow-sm hover:shadow transition">
                  <div className="w-7 h-7 bg-amber-100 rounded-full flex items-center justify-center text-base">🌿</div>
                  <div>
                    <h3 className="font-serif font-medium text-amber-800 text-xs">Clean Label</h3>
                    <p className="text-[10px] text-stone-500">No preservatives</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-white/50 p-2 rounded-lg shadow-sm hover:shadow transition">
                  <div className="w-7 h-7 bg-amber-100 rounded-full flex items-center justify-center text-base">🚚</div>
                  <div>
                    <h3 className="font-serif font-medium text-amber-800 text-xs">Doorstep Fresh</h3>
                    <p className="text-[10px] text-stone-500">Baked today, delivered</p>
                  </div>
                </div>
              </div>

              {/* Call to action – smallest */}
              <div className="pt-2">
                <a
                  href="/category/all"
                  className="inline-flex items-center gap-1 text-amber-600 hover:text-amber-800 text-xs font-medium group transition"
                >
                  <span className="border-b border-amber-300 pb-0.5">Explore collection</span>
                  <svg className="w-3 h-3 transform group-hover:translate-x-0.5 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendyPosters;