// src/components/ProductCard.jsx
import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25' viewBox='0 0 24 24'%3E%3Crect width='100%25' height='100%25' fill='%23faf3ec'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23d8708c' font-size='11' font-family='serif'%3ENo image%3C/text%3E%3C/svg%3E";

const isLikelyImageFile = (url) =>
  /^data:image\/|^https?:\/\/.+\.(png|jpg|jpeg|gif|webp|avif)(\?|#|$)/i.test(url);

const extractDriveId = (raw) => {
  if (!raw) return null;
  const url = String(raw).trim();
  if (isLikelyImageFile(url)) return null;
  if (/photos\.app\.goo\.gl/i.test(url)) return null;
  if (/drive\.google\.com\/drive\/(u\/\d\/)?folders\//i.test(url)) return null;
  try {
    const u = new URL(url);
    const mPath = u.pathname.match(/\/file\/d\/([^/]+)/);
    if (mPath) return mPath[1];
    if ((/\/uc$/i.test(u.pathname) || /\/open$/i.test(u.pathname)) && u.searchParams.get("id"))
      return u.searchParams.get("id");
    const qid = u.searchParams.get("id");
    if (qid) return qid;
    const mAny = u.href.match(/[-\w]{25,}/);
    if (mAny) return mAny[0];
  } catch {
    const m = url.match(/[-\w]{25,}/);
    if (m) return m[0];
  }
  return null;
};

const getImageSrc = (raw, { prefer = "uc", size = 1600 } = {}) => {
  if (!raw) return PLACEHOLDER_IMAGE;
  const url = String(raw).trim();
  if (/photos\.app\.goo\.gl/i.test(url)) return PLACEHOLDER_IMAGE;
  if (isLikelyImageFile(url)) return url;
  if (/drive\.google\.com/i.test(url)) {
    const id = extractDriveId(url);
    if (!id) return PLACEHOLDER_IMAGE;
    return prefer === "thumbnail"
      ? `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`
      : `https://drive.google.com/uc?export=view&id=${id}`;
  }
  return url;
};

const formatINR = (value) => {
  if (value == null || isNaN(Number(value))) return null;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));
  } catch {
    return null;
  }
};

const ProductCard = ({ product, onLoginRequired, debug = false, index }) => {
  const { addToCart, cartItems = [], updateCartItemQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const currentCartItem = Array.isArray(cartItems)
    ? cartItems.find((item) => item && item.id === product?.id)
    : null;
  const currentQuantity = currentCartItem?.quantity || 0;

  const handleCardClick = () => navigate(`/product/${product.id}`, { state: { product } });

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!auth.currentUser) { onLoginRequired?.(); return; }
    if (!product?.id || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, quantity: 1 });
      setTimeout(() => setIsAdding(false), 400);
    } catch (err) {
      console.error("Add to cart:", err);
      setIsAdding(false);
    }
  };

  const handleIncrement = async (e) => {
    e.stopPropagation();
    if (!auth.currentUser) { onLoginRequired?.(); return; }
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      await addToCart({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, quantity: 1 });
      setTimeout(() => setIsUpdating(false), 200);
    } catch (err) {
      console.error(err);
      setIsUpdating(false);
    }
  };

  const handleDecrement = async (e) => {
    e.stopPropagation();
    if (!auth.currentUser) { onLoginRequired?.(); return; }
    if (isUpdating || currentQuantity <= 0) return;
    setIsUpdating(true);
    try {
      if (currentQuantity === 1) {
        removeFromCart?.(product.id);
      } else {
        updateCartItemQuantity?.(product.id, currentQuantity - 1);
      }
      setTimeout(() => setIsUpdating(false), 200);
    } catch (err) {
      console.error(err);
      setIsUpdating(false);
    }
  };

  const imgSrc = getImageSrc(product?.imageUrl, { prefer: "uc", size: 400 });
  const showQtyControls = currentQuantity > 0;

  const rating = product?.rating;
  const reviewCount = product?.reviewCount;
  const isBestSeller = product?.isBestSeller;
  const unit = product?.unit || product?.weight;
  const oldPrice = product?.oldPrice;
  const actualPrice = product?.price;
  const stockStatus = product?.stockStatus || "In Stock";
  const isOutOfStock = stockStatus?.toLowerCase() === "out of stock";

  let discountPercent = null;
  if (oldPrice && actualPrice && oldPrice > actualPrice)
    discountPercent = Math.round(((oldPrice - actualPrice) / oldPrice) * 100);

  const formattedActual = formatINR(actualPrice);
  const formattedOld = formatINR(oldPrice);

  const stockStyle = (() => {
    switch (stockStatus?.toLowerCase()) {
      case "in stock":    return { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" };
      case "low stock":   return { bg: "#fffbeb", color: "#92400e", border: "#fde68a" };
      case "out of stock":return { bg: "#f3f4f6", color: "#6b7280", border: "#e5e7eb" };
      case "pre-order":   return { bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" };
      default:            return { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" };
    }
  })();

  return (
    <div
      className="group relative rounded-2xl overflow-hidden cursor-pointer w-full transition-all duration-200"
      style={{
        background: "var(--color-frosting)",
        border: "1px solid var(--color-cream-dk)",
        boxShadow: "0 2px 10px rgba(128,26,53,0.07)",
      }}
      onClick={handleCardClick}
      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 8px 28px rgba(128,26,53,0.15)")}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 2px 10px rgba(128,26,53,0.07)")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleCardClick()}
      aria-label={`Open ${product?.name}`}
    >
      {/* Best Seller badge */}
      {isBestSeller && (
        <div className="absolute top-2 left-2 z-10">
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm"
            style={{ background: "var(--color-burgundy)", color: "#fff" }}
          >
            ⭐ Best Seller
          </span>
        </div>
      )}

      {/* Stock badge */}
      <div className="absolute top-2 right-2 z-10">
        <span
          className="text-[10px] font-medium px-2 py-0.5 rounded-full border"
          style={{ background: stockStyle.bg, color: stockStyle.color, borderColor: stockStyle.border }}
        >
          {stockStatus}
        </span>
      </div>

      {/* Image */}
      <div className="relative w-full aspect-square overflow-hidden" style={{ background: "var(--color-cream)" }}>
        <img
          src={imgSrc}
          alt={product?.name || "Product"}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
        />
        {/* Quick view overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ background: "rgba(128,26,53,0.08)" }}
        >
          <span
            className="text-xs font-medium px-3 py-1 rounded-full shadow-sm"
            style={{ background: "rgba(255,255,255,0.92)", color: "var(--color-burgundy)" }}
          >
            Quick view
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-2.5">
        {/* Rating */}
        {typeof rating === "number" && (
          <div className="flex items-center gap-1 mb-1 flex-wrap">
            <span style={{ color: "var(--color-rose)" }} className="text-[11px]">★</span>
            <span className="text-[11px] font-semibold" style={{ color: "var(--color-espresso)" }}>{rating}</span>
            {typeof reviewCount === "number" && (
              <span className="text-[9px]" style={{ color: "var(--color-rose)" }}>
                ({reviewCount.toLocaleString()})
              </span>
            )}
          </div>
        )}

        {/* Name */}
        <h3
          className="font-medium text-sm leading-tight line-clamp-2 min-h-[2.25rem]"
          style={{ color: "var(--color-espresso)" }}
        >
          {product?.name || "Unnamed product"}
        </h3>

        {/* Unit */}
        {unit && (
          <p className="text-[10px] mt-0.5" style={{ color: "var(--color-rose)" }}>{unit}</p>
        )}

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between mt-2 gap-1">
          {/* Price */}
          <div className="flex flex-col flex-shrink-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              {formattedActual && (
                <span className="text-base font-bold" style={{ color: "var(--color-burgundy)" }}>
                  {formattedActual}
                </span>
              )}
              {formattedOld && (
                <span className="text-[10px] line-through" style={{ color: "#b08a8a" }}>
                  {formattedOld}
                </span>
              )}
              {discountPercent && (
                <span
                  className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full border"
                  style={{ background: "var(--color-rose-lt)", color: "var(--color-burgundy)", borderColor: "var(--color-rose)" }}
                >
                  -{discountPercent}%
                </span>
              )}
            </div>
          </div>

          {/* Cart controls */}
          {!showQtyControls ? (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding || isOutOfStock}
              className="flex-shrink-0 flex items-center justify-center gap-1 px-3 py-1.5 rounded-full font-semibold text-xs transition-all duration-200 active:scale-95 focus:outline-none"
              style={
                isAdding || isOutOfStock
                  ? { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" }
                  : { background: "var(--color-burgundy)", color: "#fff", boxShadow: "0 2px 8px rgba(128,26,53,0.25)" }
              }
              aria-label={`Add ${product?.name} to cart`}
            >
              {isAdding ? (
                <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Add</span>
                </>
              )}
            </button>
          ) : (
            <div
              className="flex-shrink-0 flex items-center gap-1.5 rounded-full p-0.5"
              style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-rose-lt)" }}
            >
              <button
                onClick={handleDecrement}
                disabled={isUpdating}
                className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold transition-all disabled:opacity-50 active:scale-95"
                style={{ background: "var(--color-frosting)", color: "var(--color-burgundy)" }}
                aria-label="Decrease"
              >
                −
              </button>
              <span
                className="text-xs font-bold min-w-[18px] text-center"
                style={{ color: "var(--color-burgundy)" }}
              >
                {currentQuantity}
              </span>
              <button
                onClick={handleIncrement}
                disabled={isUpdating}
                className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold transition-all disabled:opacity-50 active:scale-95"
                style={{ background: "var(--color-burgundy)", color: "#fff" }}
                aria-label="Increase"
              >
                +
              </button>
            </div>
          )}
        </div>

        {/* Free delivery note */}
        <div className="flex items-center gap-1 mt-1.5 text-[9px]" style={{ color: "var(--color-rose)" }}>
          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Free delivery above ₹499</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
