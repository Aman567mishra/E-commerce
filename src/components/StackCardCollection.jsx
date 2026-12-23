import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { Link } from "react-router-dom";
import "./stack.css";

// Inject custom animations only once
const styles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 0.2; }
  }
  .animate-pulse-opacity {
    animation: pulse 4s ease-in-out infinite;
  }
`;
if (typeof document !== "undefined" && !document.getElementById("float-animations")) {
  const styleSheet = document.createElement("style");
  styleSheet.id = "float-animations";
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}

const StackCardCollection = () => {
  const [products, setProducts] = useState([]);
  const [isHovered, setIsHovered] = useState(false);
  const [loading, setLoading] = useState(true);
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

  useEffect(() => {
    const fetchRandomProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const allProducts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        const shuffled = allProducts.sort(() => 0.5 - Math.random());
        const randomProducts = shuffled.slice(0, 8);
        setProducts(randomProducts);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRandomProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" style={{ backgroundColor: "#fcf8f3" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-2" style={{ borderColor: "#d494a6", borderTopColor: "#6e223a" }}></div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-20" style={{ backgroundColor: "#fcf8f3" }}>
        <p className="text-sm" style={{ color: "#6e223a", opacity: 0.6 }}>No products found</p>
      </div>
    );
  }

  // Theme colors
  const theme = {
    cream: "#fcf8f3",
    burgundy: "#6e223a",
    rose: "#d8849e",
    roseLight: "#d494a6",
    frosting: "#fff8f5",
  };

  return (
    <div className="py-8 md:py-16 px-4 relative overflow-hidden" style={{ backgroundColor: theme.cream }}>
      
      {/* Background Decorative Emojis – subtle burgundy/rose tones */}
      <div className="absolute top-8 left-8 text-2xl md:text-3xl opacity-10 animate-bounce" style={{ color: theme.burgundy }}>🎂</div>
      <div className="absolute top-12 right-12 text-xl md:text-2xl opacity-10 animate-pulse-opacity" style={{ color: theme.rose }}>🧁</div>
      <div className="absolute bottom-12 left-12 text-2xl md:text-3xl opacity-10 animate-bounce delay-1000" style={{ color: theme.burgundy }}>🍪</div>
      <div className="absolute bottom-16 right-8 text-lg md:text-xl opacity-10 animate-pulse-opacity delay-500" style={{ color: theme.rose }}>🍰</div>

      {/* Floating Particles – updated to Rose / Burgundy tones */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 rounded-full animate-float" style={{ backgroundColor: theme.roseLight }}></div>
        <div className="absolute top-3/4 right-1/4 w-2 h-2 rounded-full animate-float delay-700" style={{ backgroundColor: theme.burgundy, opacity: 0.4 }}></div>
        <div className="absolute top-1/2 left-1/3 w-1 h-1 rounded-full animate-float delay-300" style={{ backgroundColor: theme.rose }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-1.5 h-1.5 rounded-full animate-float delay-1000" style={{ backgroundColor: theme.roseLight }}></div>
      </div>

      {/* 👇 REMOVED max-w-7xl so it goes full width 👇 */}
      <div className="w-full px-4 md:px-8 relative z-10">
        
        {/* Header – classy, theme-matched typography */}
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-light tracking-wide mb-3" style={{ fontFamily: 'var(--font-serif)', color: theme.burgundy }}>
            Fresh treats made daily just for you
          </h2>

          <div className="flex justify-center items-center gap-4 mb-4">
            <div className="h-px bg-gradient-to-r from-transparent via-roseLight to-transparent w-12 md:w-16"></div>
            <span className="text-base" style={{ color: theme.rose }}>✦</span>
            <div className="h-px bg-gradient-to-r from-transparent via-roseLight to-transparent w-12 md:w-16"></div>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-4 md:gap-8">
            <span className="flex items-center gap-1.5 text-xs font-medium tracking-wide" style={{ color: theme.burgundy, opacity: 0.7 }}>
              <span className="text-base" style={{ color: theme.rose }}>🏆</span> Premium Quality
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium tracking-wide" style={{ color: theme.burgundy, opacity: 0.7 }}>
              <span className="text-base" style={{ color: theme.rose }}>🚚</span> Fresh Delivery
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium tracking-wide" style={{ color: theme.burgundy, opacity: 0.7 }}>
              <span className="text-base" style={{ color: theme.rose }}>💝</span> Made with Love
            </span>
          </div>
        </div>

        {/* Cards Stack */}
        <div className="flex justify-center items-center">
          <div
            className={`relative cursor-pointer transition-all duration-700 ease-out mx-auto stack-up
              ${isHovered ? 'w-full sm:w-[700px] lg:w-[1200px]' : 'w-[240px] sm:w-[320px] lg:w-[320px]'}
            `}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              /* 👇 ONLY HEIGHT IS NOW HANDLED HERE 👇 */
              height: isMobile ? "200px" : "340px",
            }}
          >
            {products.map((product, index) => {
              const total = products.length;
              const mid = Math.floor(total / 2);

              // Elegant Stack Effect (UNTOUCHED)
              const stackedStyle = {
                transform: `translateX(${(index - mid) * 12}px) translateY(${(index - mid) * (isMobile ? 8 : 6)}px) rotate(${(index - mid) * (isMobile ? 1 : 8)}deg)`,
                zIndex: total - Math.abs(index - mid),
              };

              // 👇 PERFECTLY CENTERED SPREAD 👇
              const spreadStyle = {
                transform: `translateX(${(index - mid) * (isMobile ? 45 : 130)}px) translateY(${Math.sin((index - mid) * 0.4) * (isMobile ? 6 : 12)}px) rotate(${(index - mid) * (isMobile ? 3 : -4)}deg)`,
                zIndex: total - Math.abs(index - mid),
              };

              // Theme-based gradient cycles (Soft Cream, Rose, Burgundy)
              const cardGradients = [
                `linear-gradient(145deg, ${theme.frosting}, ${theme.cream})`,
                `linear-gradient(145deg, ${theme.cream}, #f5ebe6)`,
                `linear-gradient(145deg, #fff0f3, ${theme.cream})`,
                `linear-gradient(145deg, ${theme.cream}, #fce8e0)`,
              ];

              return (
                <div
                  key={product.id}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out hover:scale-105 group"
                  style={{
                    ...(!isHovered ? stackedStyle : spreadStyle),
                    transitionDelay: `${index * 50}ms`,
                  }}
                >
                  <div
                    className="relative overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300"
                    style={{
                      width: isMobile ? "130px" : "170px",
                      height: isMobile ? "170px" : "240px",
                      borderRadius: "24px",
                      background: cardGradients[index % cardGradients.length],
                      border: `1.5px solid ${theme.roseLight}`,
                      boxShadow: "0 15px 35px rgba(110, 34, 58, 0.08)",
                    }}
                  >
                    {/* Decorative subtle corner accent */}
                    <div className="absolute -top-8 -right-8 w-16 h-16 rounded-full opacity-20" style={{ background: theme.rose }}></div>
                    <div className="absolute -bottom-8 -left-8 w-16 h-16 rounded-full opacity-10" style={{ background: theme.burgundy }}></div>

                    {/* Image Container */}
                    <div className="absolute inset-4 flex items-center justify-center">
                      <div className="relative w-full h-full">
                        <img
                          src={product.imageUrl || "/placeholder.png"}
                          alt={product.name}
                          className="w-full h-full object-cover rounded-2xl shadow-sm"
                          loading="lazy"
                          onError={(e) => { e.currentTarget.src = "/placeholder.png"; }}
                        />
                        
                        {/* Elegant Gradient Overlay for text readability */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent rounded-2xl"></div>

                        {/* Price Badge (Classy) */}
                        <div className="absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm" style={{ 
                          background: theme.frosting, 
                          color: theme.burgundy,
                          border: `1px solid ${theme.roseLight}`
                        }}>
                          ₹{product.price || "199"}
                        </div>

                        {/* Product Name */}
                        <div className="absolute bottom-3 left-3 right-3">
                          <h4 className="text-white font-medium text-xs md:text-sm drop-shadow-md line-clamp-1 tracking-wide" style={{ fontFamily: 'var(--font-serif)' }}>
                            {product.name || "Delicious Treat"}
                          </h4>
                        </div>
                      </div>
                    </div>

                    {/* Subtle glow on hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-20 transition-opacity duration-300" style={{ 
                      background: `linear-gradient(135deg, ${theme.roseLight}, ${theme.burgundy})` 
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Button – Matches Banner exactly */}
        <div className="text-center mt-8 md:mt-12">
          <Link to="/category/cakes">
            <button 
              className="px-8 py-3 rounded-full font-semibold text-sm transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
              style={{ 
                backgroundColor: theme.burgundy, 
                color: theme.frosting 
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = "#50182a"}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = theme.burgundy}
            >
              Order Your Favorites Now
            </button>
          </Link>
          <p className="mt-2 text-[11px] tracking-wide" style={{ color: theme.burgundy, opacity: 0.6 }}>
            ⏰ Same day delivery available
          </p>
        </div>
      </div>
    </div>
  );
};

export default StackCardCollection;