import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { db } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import DividerFooter from "../components/DividerAndFooter";

// ── Image helpers ──────────────────────────────────────────────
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

const getImageSrc = (raw, { prefer = "uc", size = 1200 } = {}) => {
  const placeholder = "/placeholder.png";
  if (!raw) return placeholder;
  const url = String(raw).trim();
  if (/photos\.app\.goo\.gl/i.test(url)) return placeholder;
  if (isLikelyImageFile(url)) return url;
  if (/drive\.google\.com/i.test(url)) {
    const id = extractDriveId(url);
    if (!id) return placeholder;
    return prefer === "thumbnail"
      ? `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`
      : `https://drive.google.com/uc?export=view&id=${id}`;
  }
  return url;
};

// ── Default address shape ──────────────────────────────────────
const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  preferredDate: "",
  preferredTime: "",
};

// ── Address Form Modal ─────────────────────────────────────────
const DeliveryAddressModal = ({ onConfirm, onClose }) => {
  const [addr, setAddr] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});

  const field = (name, label, type = "text", placeholder = "", required = true) => {
    const err = errors[name];
    return (
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>
          {label}{required && <span style={{ color: "var(--color-rose)" }}> *</span>}
        </label>
        <input
          type={type}
          value={addr[name]}
          onChange={(e) => setAddr((p) => ({ ...p, [name]: e.target.value }))}
          placeholder={placeholder}
          className="w-full rounded-xl px-3 py-2 text-sm outline-none transition-all"
          style={{
            background: "var(--color-cream)",
            border: `1.5px solid ${err ? "#ef4444" : "var(--color-cream-dk)"}`,
            color: "var(--color-espresso)",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--color-rose)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = err ? "#ef4444" : "var(--color-cream-dk)")}
        />
        {err && <p className="text-xs mt-0.5" style={{ color: "#ef4444" }}>{err}</p>}
      </div>
    );
  };

  const validate = () => {
    const e = {};
    if (!addr.fullName.trim()) e.fullName = "Full name is required";
    if (!/^[6-9]\d{9}$/.test(addr.phone.trim())) e.phone = "Enter a valid 10-digit Indian mobile number";
    if (!addr.addressLine1.trim()) e.addressLine1 = "Address is required";
    if (!addr.city.trim()) e.city = "City is required";
    if (!addr.state.trim()) e.state = "State is required";
    if (!/^\d{6}$/.test(addr.pincode.trim())) e.pincode = "Enter a valid 6-digit PIN code";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onConfirm(addr);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4 py-6 overflow-y-auto">
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl p-6 my-auto"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Delivery Details
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-rose)" }}>
              Tell us where to deliver your order
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition"
            style={{ color: "var(--color-rose)" }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("fullName", "Full Name", "text", "Recipient's full name")}
            {field("phone", "Mobile Number", "tel", "10-digit mobile number")}
          </div>
          {field("addressLine1", "Address Line 1", "text", "House no., Street, Area")}
          {field("addressLine2", "Address Line 2 (optional)", "text", "Landmark, Colony", false)}
          {/* Row 2 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {field("city", "City", "text", "City")}
            {field("state", "State", "text", "State")}
            {field("pincode", "PIN Code", "text", "6-digit PIN")}
          </div>
          {/* Preferred delivery */}
          <div className="pt-1">
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--color-burgundy)" }}>
              Preferred Delivery Schedule <span className="font-normal" style={{ color: "var(--color-rose)" }}>(optional)</span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--color-rose)" }}>Date</label>
                <input type="date" value={addr.preferredDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setAddr((p) => ({ ...p, preferredDate: e.target.value }))}
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--color-rose)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")} />
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--color-rose)" }}>Time Slot</label>
                <select value={addr.preferredTime}
                  onChange={(e) => setAddr((p) => ({ ...p, preferredTime: e.target.value }))}
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
                  <option value="">Any time</option>
                  <option value="9 AM – 12 PM">9 AM – 12 PM</option>
                  <option value="12 PM – 3 PM">12 PM – 3 PM</option>
                  <option value="3 PM – 6 PM">3 PM – 6 PM</option>
                  <option value="6 PM – 9 PM">6 PM – 9 PM</option>
                </select>
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-full text-sm font-medium transition"
              style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-frosting)")}>
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-2.5 rounded-full text-sm font-semibold transition active:scale-95 flex items-center justify-center gap-2"
              style={{ background: "var(--color-burgundy)", color: "#fff", boxShadow: "0 2px 10px rgba(128,26,53,0.25)" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.149-.67.149-.197.297-.767.967-.94 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.76-1.653-2.058-.173-.298-.018-.459.13-.608.13-.13.297-.347.446-.495.148-.148.198-.297.297-.495.099-.198.05-.396-.05-.594-.099-.198-.89-2.144-1.22-2.933-.32-.764-.644-.66-.891-.66-.198 0-.445-.05-.693-.05-.247 0-.643.099-.98.446-.347.347-1.31 1.28-1.31 3.12 0 1.84 1.34 3.62 1.53 3.87.198.248 2.62 4.02 6.32 5.64.89.39 1.58.62 2.12.79.89.3 1.7.26 2.34.16.71-.1 1.6-.65 1.83-1.28.23-.63.23-1.17.16-1.28-.07-.1-.23-.15-.45-.25z" />
              </svg>
              Confirm &amp; Place Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main CartPage ──────────────────────────────────────────────
const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, addToCart } = useCart();
  const navigate = useNavigate();
  const { user, loginWithGoogle } = useAuth();

  const [showLoginModal, setShowLoginModal]         = useState(false);
  const [showAddressModal, setShowAddressModal]     = useState(false);
  const [savingOrder, setSavingOrder]               = useState(false);

  const subtotal    = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = subtotal >= 499 ? 0 : 89;
  const total       = subtotal + deliveryFee;
  const itemCount   = cart.reduce((s, i) => s + i.quantity, 0);

  // qty helpers
  const handleIncrease  = (item) => updateQuantity ? updateQuantity(item.id, item.quantity + 1) : addToCart(item);
  const handleDecrease  = (item) => { if (item.quantity <= 1) { removeFromCart(item.id); return; } updateQuantity ? updateQuantity(item.id, item.quantity - 1) : removeFromCart(item.id); };
  const handleDirectQty = (item, val) => { const q = parseInt(val) || 1; if (q < 1) { removeFromCart(item.id); return; } updateQuantity?.(item.id, q); };

  // ── WhatsApp message builder (includes address) ────────────────
  const buildWhatsAppMsg = (addr) => {
    let msg = "🛒 *New Order – So Fresh Delights*\n\n";
    msg += "*📦 Order Items:*\n";
    cart.forEach((item, i) => {
      msg += `${i + 1}. *${item.name}*  ×${item.quantity}  =  ₹${(item.price * item.quantity).toLocaleString()}\n`;
    });
    msg += `\n*💰 Order Summary:*\n`;
    msg += `Subtotal: ₹${subtotal.toLocaleString()}\n`;
    msg += `Delivery: ${deliveryFee === 0 ? "Free 🎉" : `₹${deliveryFee}`}\n`;
    msg += `*Total: ₹${total.toLocaleString()}*\n\n`;
    msg += `*📍 Delivery Address:*\n`;
    msg += `Name: ${addr.fullName}\n`;
    msg += `Phone: ${addr.phone}\n`;
    msg += `Address: ${addr.addressLine1}${addr.addressLine2 ? ", " + addr.addressLine2 : ""}\n`;
    msg += `City: ${addr.city},  State: ${addr.state},  PIN: ${addr.pincode}\n`;
    if (addr.preferredDate) msg += `\n*🗓️ Preferred Delivery:* ${addr.preferredDate}${addr.preferredTime ? " · " + addr.preferredTime : ""}\n`;
    msg += `\nPlease confirm this order. Thank you! 🙏`;
    return encodeURIComponent(msg);
  };

  // ── Save order + open WhatsApp ────────────────────────────────
  const finaliseOrder = async (addr) => {
    setShowAddressModal(false);
    if (!user) { setShowLoginModal(true); return; }
    setSavingOrder(true);
    try {
      await addDoc(collection(db, "user_orders"), {
        userId:    user.uid,
        userName:  user.displayName || "Anonymous",
        userEmail: user.email,
        userPhoto: user.photoURL || null,
        items: cart.map(({ id, name, price, quantity, imageUrl }) => ({ id, name, price, quantity, imageUrl })),
        subtotal, deliveryFee, total, itemCount,
        deliveryAddress: addr,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      window.open(`https://wa.me/919440051099?text=${buildWhatsAppMsg(addr)}`, "_blank");
    } catch (e) {
      console.error(e);
      alert("Failed to save order. Please try again.");
    } finally {
      setSavingOrder(false);
    }
  };

  // ── "Place Order" button click ────────────────────────────────
  const handlePlaceOrderClick = () => {
    if (!cart.length) { alert("Your cart is empty!"); return; }
    if (!user) { setShowLoginModal(true); return; }
    setShowAddressModal(true);
  };

  // ── After Google login, re-open address modal ─────────────────
  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      setShowLoginModal(false);
      setShowAddressModal(true);
    } catch (e) { console.error(e); }
  };

  // ── Login modal ───────────────────────────────────────────────
  const LoginModal = () => (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
      <div className="rounded-2xl shadow-xl p-6 w-[90%] max-w-md text-center"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
        <h2 className="text-xl mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
          Login Required
        </h2>
        <p className="text-sm mb-5" style={{ color: "var(--color-rose)" }}>
          Please sign in to place your order.
        </p>
        <button onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full font-semibold text-sm transition active:scale-95"
          style={{ background: "var(--color-burgundy)", color: "#fff" }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
          onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-4 h-4" />
          Sign In with Google
        </button>
        <button onClick={() => setShowLoginModal(false)}
          className="mt-3 text-xs underline" style={{ color: "var(--color-rose)" }}>
          Cancel
        </button>
      </div>
    </div>
  );

  // ── Empty cart ────────────────────────────────────────────────
  if (!cart.length) {
    return (
      <>
        <div className="min-h-screen py-16 font-sans" style={{ background: "var(--color-cream)" }}>
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "var(--color-cream-dk)" }}>
              <span className="text-5xl">🛒</span>
            </div>
            <h2 className="text-2xl mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Your cart is empty
            </h2>
            <p className="text-sm mb-6" style={{ color: "var(--color-rose)" }}>
              Looks like you haven't added anything yet.
            </p>
            <button onClick={() => navigate("/")}
              className="px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-sm active:scale-95"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              Continue Shopping
            </button>
          </div>
        </div>
        <DividerFooter />
      </>
    );
  }

  // ── Cart UI ───────────────────────────────────────────────────
  return (
    <>
      <div className="min-h-screen py-8 md:py-12 font-sans" style={{ background: "var(--color-cream)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h1 className="text-2xl md:text-3xl font-light tracking-tight"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Your Cart
              <span className="text-base ml-2 font-sans font-normal" style={{ color: "var(--color-rose)" }}>
                ({itemCount} item{itemCount !== 1 ? "s" : ""})
              </span>
            </h1>
            <button onClick={() => navigate("/")}
              className="flex items-center gap-1 text-sm font-medium transition"
              style={{ color: "var(--color-burgundy)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--color-burgundy)")}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Continue Shopping
            </button>
          </div>

          {/* Checkout steps indicator */}
          <div className="flex items-center gap-2 mb-6 text-xs font-medium">
            {["Cart", "Delivery Details", "WhatsApp Confirmation"].map((step, i) => (
              <React.Fragment key={step}>
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{ background: i === 0 ? "var(--color-burgundy)" : "var(--color-cream-dk)", color: i === 0 ? "#fff" : "var(--color-rose)" }}>
                    {i + 1}
                  </div>
                  <span style={{ color: i === 0 ? "var(--color-burgundy)" : "var(--color-rose)" }}>{step}</span>
                </div>
                {i < 2 && <div className="flex-1 h-px" style={{ background: "var(--color-cream-dk)" }} />}
              </React.Fragment>
            ))}
          </div>

          {/* Cart items */}
          <div className="rounded-2xl overflow-hidden mb-6"
            style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)", boxShadow: "0 2px 12px rgba(128,26,53,0.07)" }}>
            {cart.map((item, idx) => (
              <div key={item.id}
                className="p-4 sm:p-5 flex flex-wrap sm:flex-nowrap gap-4 items-center transition-colors"
                style={{ borderBottom: idx < cart.length - 1 ? "1px solid var(--color-cream-dk)" : "none" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <div className="flex-shrink-0 cursor-pointer rounded-xl overflow-hidden"
                  onClick={() => navigate(`/product/${item.id}`)}>
                  <img src={getImageSrc(item.imageUrl || item.image, { prefer: "uc", size: 1200 })}
                    alt={item.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover"
                    style={{ border: "1px solid var(--color-cream-dk)" }}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const orig = (item?.imageUrl || "").trim();
                      if (/drive\.google\.com/i.test(orig)) {
                        const id = extractDriveId(orig);
                        if (id && !e.currentTarget.dataset.fallbackTried) {
                          e.currentTarget.dataset.fallbackTried = "1";
                          e.currentTarget.src = `https://drive.google.com/thumbnail?id=${id}&sz=w800`;
                          return;
                        }
                      }
                      e.currentTarget.src = "/placeholder.png";
                    }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm cursor-pointer truncate" style={{ color: "var(--color-espresso)" }}
                    onClick={() => navigate(`/product/${item.id}`)}>
                    {item.name}
                  </h4>
                  <p className="text-sm mt-0.5" style={{ color: "var(--color-rose)" }}>₹{item.price?.toLocaleString()} each</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full p-1"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-rose-lt)" }}>
                  <button onClick={() => handleDecrease(item)}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition active:scale-95"
                    style={{ background: "var(--color-frosting)", color: "var(--color-burgundy)" }}>−</button>
                  <input type="number" min="1" value={item.quantity}
                    onChange={(e) => handleDirectQty(item, e.target.value)}
                    className="w-10 text-center text-sm font-semibold bg-transparent border-none outline-none"
                    style={{ color: "var(--color-burgundy)" }} />
                  <button onClick={() => handleIncrease(item)}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition active:scale-95"
                    style={{ background: "var(--color-burgundy)", color: "#fff" }}>+</button>
                </div>
                <div className="text-right min-w-[90px]">
                  <p className="text-base font-bold" style={{ color: "var(--color-burgundy)" }}>
                    ₹{((item.price || 0) * item.quantity).toLocaleString()}
                  </p>
                  {item.quantity > 1 && (
                    <p className="text-xs" style={{ color: "var(--color-rose)" }}>
                      {item.quantity} × ₹{item.price?.toLocaleString()}
                    </p>
                  )}
                </div>
                <button onClick={() => removeFromCart(item.id)}
                  className="p-1 transition rounded-lg"
                  style={{ color: "rgba(128,26,53,0.35)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--color-burgundy)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(128,26,53,0.35)")}
                  title="Remove">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}

            {/* Summary */}
            <div className="p-5 sm:p-6" style={{ background: "var(--color-cream)", borderTop: "1px solid var(--color-cream-dk)" }}>
              <div className="max-w-md ml-auto">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between" style={{ color: "var(--color-espresso)" }}>
                    <span>Subtotal ({itemCount} items)</span><span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between" style={{ color: "var(--color-espresso)" }}>
                    <span>Delivery</span>
                    <span style={{ color: deliveryFee === 0 ? "#059669" : "var(--color-espresso)" }}>
                      {deliveryFee === 0 ? "Free 🎉" : `₹${deliveryFee}`}
                    </span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="text-xs" style={{ color: "var(--color-rose)" }}>
                      Add ₹{499 - subtotal} more for free delivery
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-3"
                    style={{ borderTop: "1px solid var(--color-cream-dk)", color: "var(--color-burgundy)" }}>
                    <span>Total</span><span>₹{total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => { if (window.confirm("Remove all items?")) clearCart(); }}
                    className="flex-1 py-2.5 rounded-full text-sm font-medium transition"
                    style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream-dk)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "var(--color-frosting)")}>
                    Clear Cart
                  </button>
                  <button
                    onClick={handlePlaceOrderClick}
                    disabled={savingOrder}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-sm active:scale-95 disabled:opacity-50"
                    style={{ background: "var(--color-burgundy)", color: "#fff" }}
                    onMouseEnter={e => !savingOrder && (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
                    {savingOrder ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                        Proceed to Delivery Details
                      </>
                    )}
                  </button>
                </div>
                <p className="text-center text-xs mt-3" style={{ color: "var(--color-rose)" }}>
                  Free delivery above ₹499 • Secure checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddressModal && (
        <DeliveryAddressModal
          onConfirm={finaliseOrder}
          onClose={() => setShowAddressModal(false)}
        />
      )}
      {showLoginModal && <LoginModal />}
      <DividerFooter />
    </>
  );
};

export default CartPage;
