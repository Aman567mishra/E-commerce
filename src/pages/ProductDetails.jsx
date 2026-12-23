import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, auth, provider } from "../firebaseConfig";
import { useCart } from "../context/CartContext";
import { signInWithPopup, onAuthStateChanged } from "firebase/auth";
import BakeryFAQ from "../components/BakeryFAQ";
import DividerFooter from "../components/DividerAndFooter";
import StackCardCollection from "../components/StackCardCollection";
import TrendyPosters from "./TrendyPosters";
import BottomBanner from "./BannerBottom";

const getImageSrc = (url) => {
  if (!url) return "/placeholder.png";
  const m = url.match(/\/file\/d\/(.+?)\/view/);
  if (m) return `https://drive.google.com/uc?export=view&id=${m[1]}`;
  if (url.includes("drive.google.com/uc")) return url;
  return url;
};

const ProductDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    const fetch = async () => {
      setProduct(null);
      setQuantity(1);
      if (location.state?.product?.id === id) { setProduct(location.state.product); return; }
      try {
        const snap = await getDoc(doc(db, "products", id));
        if (snap.exists()) setProduct({ id: snap.id, ...snap.data() });
      } catch (e) { console.error(e); }
    };
    if (id) fetch();
  }, [id, location.state]);

  const handleQty = (type) =>
    setQuantity((p) => (type === "inc" ? p + 1 : p > 1 ? p - 1 : 1));

  const handleAddToCart = () => {
    if (!user) { setShowLoginModal(true); return; }
    addToCart({ ...product, quantity });
    navigate("/cart");
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      setShowLoginModal(false);
      addToCart({ ...product, quantity });
      navigate("/cart");
    } catch (e) { console.error(e); }
  };

  // Loading
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-cream)" }}>
        <div className="text-center">
          <div className="inline-block w-8 h-8 rounded-full animate-spin border-2 border-t-2 mb-3"
            style={{ borderColor: "var(--color-cream-dk)", borderTopColor: "var(--color-burgundy)" }} />
          <p className="text-sm" style={{ color: "var(--color-rose)" }}>Loading product details...</p>
        </div>
      </div>
    );
  }

  const stockStatus = product.stockStatus || "In Stock";
  const isOutOfStock = stockStatus.toLowerCase() === "out of stock";
  const isLowStock   = stockStatus.toLowerCase() === "low stock";
  const isPreorder   = stockStatus.toLowerCase() === "pre-order";
  const canOrder     = !isOutOfStock;

  const hasDiscount = product.oldPrice && product.oldPrice > product.price;
  const discountPct = hasDiscount ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  const stockStyle = isOutOfStock
    ? { bg: "#f3f4f6", color: "#6b7280", border: "#e5e7eb" }
    : isLowStock
    ? { bg: "#fffbeb", color: "#92400e", border: "#fde68a" }
    : isPreorder
    ? { bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" }
    : { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" };

  return (
    <>
      <div className="font-sans min-h-screen py-8" style={{ background: "var(--color-cream)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">

          {/* Breadcrumb */}
          <nav className="mb-5">
            <ol className="flex items-center gap-1.5 text-xs flex-wrap" style={{ color: "var(--color-rose)" }}>
              <li><a href="/" style={{ color: "var(--color-rose)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--color-burgundy)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--color-rose)")}>Home</a></li>
              <li>/</li>
              <li style={{ color: "var(--color-burgundy)", fontWeight: 600 }}>{product.name}</li>
            </ol>
          </nav>

          {/* Product card */}
          <div className="rounded-2xl overflow-hidden"
            style={{
              background: "var(--color-frosting)",
              border: "1px solid var(--color-cream-dk)",
              boxShadow: "0 4px 20px rgba(128,26,53,0.09)",
            }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">

              {/* Image */}
              <div className="flex items-center justify-center p-5" style={{ background: "var(--color-cream)" }}>
                <div className="w-full max-w-[280px] md:max-w-full">
                  <img
                    src={getImageSrc(product.imageUrl)}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-xl shadow-sm"
                    style={{ border: "1px solid var(--color-cream-dk)" }}
                    onError={(e) => {
                      const m = product.imageUrl?.match(/\/file\/d\/(.+?)\/view/);
                      if (m) e.target.src = `https://lh3.googleusercontent.com/d/${m[1]}`;
                      else e.target.src = "/placeholder.png";
                    }}
                  />
                </div>
              </div>

              {/* Details */}
              <div className="p-5 md:p-6 flex flex-col space-y-4">
                {/* Name + stock */}
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h1 className="text-xl md:text-2xl font-light tracking-tight"
                      style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                      {product.name}
                    </h1>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border"
                      style={{ background: stockStyle.bg, color: stockStyle.color, borderColor: stockStyle.border }}>
                      {stockStatus}
                    </span>
                  </div>
                  {product.category && (
                    <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: "var(--color-rose)" }}>
                      {product.category}
                    </p>
                  )}
                </div>

                {/* Price */}
                <div className="pb-3" style={{ borderBottom: "1px solid var(--color-cream-dk)" }}>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-2xl font-bold" style={{ color: "var(--color-burgundy)" }}>
                      ₹{product.price.toLocaleString()}
                    </span>
                    {hasDiscount && (
                      <>
                        <span className="line-through text-xs" style={{ color: "var(--color-rose)" }}>
                          ₹{product.oldPrice.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full border"
                          style={{ background: "var(--color-rose-lt)", color: "var(--color-burgundy)", borderColor: "var(--color-rose)" }}>
                          -{discountPct}%
                        </span>
                      </>
                    )}
                  </div>
                  {isLowStock && (
                    <p className="text-[10px] mt-1 flex items-center gap-1" style={{ color: "#d97706" }}>
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#d97706" }} />
                      Only a few left – order soon!
                    </p>
                  )}
                </div>

                {/* Unit / weight */}
                {(product.unit || product.weight) && (
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--color-rose)" }}>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                    </svg>
                    {product.unit || `${product.weight}g`}
                  </div>
                )}

                {/* Qty + Add to Cart */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium" style={{ color: "var(--color-espresso)" }}>Qty</span>
                    <div className="flex items-center rounded-full overflow-hidden"
                      style={{ border: "1.5px solid var(--color-rose-lt)" }}>
                      <button onClick={() => handleQty("dec")}
                        className="w-8 h-8 flex items-center justify-center text-sm font-bold transition"
                        style={{ color: "var(--color-burgundy)" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        −
                      </button>
                      <span className="w-10 text-center text-sm font-semibold" style={{ color: "var(--color-burgundy)" }}>
                        {quantity}
                      </span>
                      <button onClick={() => handleQty("inc")}
                        className="w-8 h-8 flex items-center justify-center text-sm font-bold transition"
                        style={{ color: "var(--color-burgundy)" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        +
                      </button>
                    </div>
                  </div>

                  <button onClick={handleAddToCart} disabled={!canOrder}
                    className="w-full py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95"
                    style={canOrder
                      ? { background: "var(--color-burgundy)", color: "#fff", boxShadow: "0 2px 10px rgba(128,26,53,0.25)" }
                      : { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" }}
                    onMouseEnter={e => canOrder && (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                    onMouseLeave={e => canOrder && (e.currentTarget.style.background = "var(--color-burgundy)")}>
                    {isOutOfStock ? "Out of Stock" : isPreorder ? "Pre-order Now" : "Add to Cart"}
                  </button>

                  {!isOutOfStock && (
                    <p className="text-[10px] flex items-center gap-1 justify-center" style={{ color: "var(--color-rose)" }}>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Free delivery above ₹499
                    </p>
                  )}
                </div>

                {/* Trust badges */}
                <div className="flex justify-between gap-2 pt-3"
                  style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
                  {[
                    { icon: "🎁", label: "Gift Ready" },
                    { icon: "🕒", label: "Fresh Baked" },
                    { icon: "💳", label: "Secure" },
                  ].map(({ icon, label }) => (
                    <div key={label} className="text-center flex-1">
                      <div className="text-base">{icon}</div>
                      <p className="text-[9px] mt-0.5" style={{ color: "var(--color-rose)" }}>{label}</p>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-sm font-light mb-1" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                    Description
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--color-espresso)", opacity: 0.75 }}>
                    {product.description || "No description available. But trust us – it's delicious!"}
                  </p>
                  {product.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {product.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full"
                          style={{ background: "var(--color-cream)", color: "var(--color-rose)", border: "1px solid var(--color-rose-lt)" }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="rounded-2xl shadow-xl px-6 py-6 w-[90%] max-w-md text-center"
            style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
            <h2 className="text-xl mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Login Required
            </h2>
            <p className="text-sm mb-5" style={{ color: "var(--color-rose)" }}>
              Please sign in with Google to add this item to your cart.
            </p>
            <button onClick={handleGoogleLogin}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full font-semibold text-sm transition active:scale-95"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
              Continue with Google
            </button>
            <button onClick={() => setShowLoginModal(false)}
              className="mt-3 text-xs underline" style={{ color: "var(--color-rose)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <BottomBanner />
      <TrendyPosters />
      <StackCardCollection />
      <BakeryFAQ />
      <DividerFooter />
    </>
  );
};

export default ProductDetail;
