// src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useCallback } from "react";
import { db, auth } from "../firebaseConfig";
import {
  collection, getDocs, doc, getDoc, updateDoc, deleteDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import DividerFooter from "../components/DividerAndFooter";

// ── Helpers ────────────────────────────────────────────────────
const fmt = (ts) => {
  if (!ts) return "—";
  if (ts.toDate) return ts.toDate().toLocaleString("en-IN");
  return "—";
};
const fmtDate = (ts) => {
  if (!ts) return "—";
  if (ts.toDate) return ts.toDate().toLocaleDateString("en-IN");
  return "—";
};

const statusColor = (s) => {
  switch ((s || "").toLowerCase()) {
    case "pending":   return { bg: "#fef9c3", color: "#854d0e", border: "#fde68a" };
    case "confirmed": return { bg: "#dbeafe", color: "#1e40af", border: "#bfdbfe" };
    case "shipped":   return { bg: "#ede9fe", color: "#5b21b6", border: "#c4b5fd" };
    case "delivered": return { bg: "#dcfce7", color: "#166534", border: "#86efac" };
    case "cancelled": return { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5" };
    default:          return { bg: "var(--color-cream)", color: "var(--color-rose)", border: "var(--color-rose-lt)" };
  }
};

const Spinner = ({ size = "md" }) => {
  const s = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" }[size];
  return (
    <div className="flex justify-center items-center">
      <div className={`${s} border-4 border-t-2 rounded-full animate-spin`}
        style={{ borderColor: "var(--color-cream-dk)", borderTopColor: "var(--color-burgundy)" }} />
    </div>
  );
};

const Badge = ({ label }) => {
  const sc = statusColor(label);
  return (
    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize border"
      style={{ background: sc.bg, color: sc.color, borderColor: sc.border }}>
      {label || "pending"}
    </span>
  );
};

// ── WhatsApp notify builder (admin → customer) ─────────────────
const buildAdminNotifyMsg = (order) => {
  const addr = order.deliveryAddress || {};
  const pickup = order.pickupDetails || {};
  let msg = `🎂 *So Fresh Delights – Order Update*\n\n`;
  msg += `Hi ${addr.fullName || order.userName || "Customer"} 👋\n\n`;
  msg += `Your order has been *${order.status || "confirmed"}*!\n\n`;
  msg += `*📦 Items:*\n`;
  (order.items || []).forEach((item, i) => {
    msg += `${i + 1}. ${item.name}  ×${item.quantity}  =  ₹${(item.price * item.quantity).toLocaleString()}\n`;
  });
  msg += `\n*💰 Total: ₹${order.total?.toLocaleString() || "0"}*\n`;
  msg += `Delivery: ${order.deliveryFee === 0 ? "Free 🎉" : `₹${order.deliveryFee}`}\n\n`;
  if (addr.addressLine1) {
    msg += `*📍 Delivery Address:*\n`;
    msg += `${addr.addressLine1}${addr.addressLine2 ? ", " + addr.addressLine2 : ""}\n`;
    msg += `${addr.city}, ${addr.state} – ${addr.pincode}\n\n`;
  }
  if (pickup.pickupDate || pickup.awbNumber || pickup.trackingUrl) {
    msg += `*🚚 Shipment Details:*\n`;
    if (pickup.pickupDate) msg += `Pickup Date: ${pickup.pickupDate}${pickup.pickupTime ? " · " + pickup.pickupTime : ""}\n`;
    if (pickup.awbNumber)  msg += `AWB Number: ${pickup.awbNumber}\n`;
    if (pickup.pickupId)   msg += `Pickup ID: ${pickup.pickupId}\n`;
    if (pickup.courier)    msg += `Courier: ${pickup.courier}\n`;
    if (pickup.trackingUrl) msg += `Track Order: ${pickup.trackingUrl}\n`;
    msg += `\n`;
  }
  msg += `For queries, reply to this message or call us at +91 9440051099 🙏\n`;
  msg += `\n_So Fresh Delights – Baked with Love_ 🎂`;
  return encodeURIComponent(msg);
};

// ── Order Detail / Edit Modal ──────────────────────────────────
const OrderModal = ({ order, onClose, onSave }) => {
  const [form, setForm] = useState({
    status: order.status || "pending",
    // pickup / Delhivery fields
    pickupDate:   order.pickupDetails?.pickupDate   || "",
    pickupTime:   order.pickupDetails?.pickupTime   || "",
    awbNumber:    order.pickupDetails?.awbNumber    || "",
    pickupId:     order.pickupDetails?.pickupId     || "",
    labelUrl:     order.pickupDetails?.labelUrl     || "",
    courier:      order.pickupDetails?.courier      || "Delhivery",
    trackingUrl:  order.pickupDetails?.trackingUrl  || "",
    adminNote:    order.adminNote || "",
  });

  const addr    = order.deliveryAddress || {};
  const itemsStr = (order.items || []).map(i => `${i.name} ×${i.quantity}`).join(", ");
  const custPhone = addr.phone || "";

  const inp = (label, key, type = "text", placeholder = "") => (
    <div>
      <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>{label}</label>
      <input type={type} value={form[key]} placeholder={placeholder}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        className="w-full rounded-xl px-3 py-2 text-sm outline-none transition-all"
        style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
        onFocus={e => (e.currentTarget.style.borderColor = "var(--color-rose)")}
        onBlur={e => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")} />
    </div>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      status: form.status,
      adminNote: form.adminNote,
      pickupDetails: {
        pickupDate:  form.pickupDate,
        pickupTime:  form.pickupTime,
        awbNumber:   form.awbNumber,
        pickupId:    form.pickupId,
        labelUrl:    form.labelUrl,
        courier:     form.courier,
        trackingUrl: form.trackingUrl,
      },
    });
  };

  const notifyCustomer = () => {
    const updated = {
      ...order,
      status: form.status,
      pickupDetails: {
        pickupDate: form.pickupDate, pickupTime: form.pickupTime,
        awbNumber: form.awbNumber, pickupId: form.pickupId,
        labelUrl: form.labelUrl, courier: form.courier, trackingUrl: form.trackingUrl,
      },
    };
    const phone = custPhone.replace(/\D/g, "");
    const dialCode = phone.length === 10 ? "91" + phone : phone;
    window.open(`https://wa.me/${dialCode}?text=${buildAdminNotifyMsg(updated)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center px-4 py-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl shadow-2xl my-auto"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid var(--color-cream-dk)" }}>
          <div>
            <h2 className="text-xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Order Details
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-rose)" }}>
              {order.userName} · {fmt(order.createdAt)}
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

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-5">

            {/* Order summary */}
            <div className="rounded-xl p-4 space-y-1 text-sm"
              style={{ background: "var(--color-cream)", border: "1px solid var(--color-cream-dk)" }}>
              <p className="font-semibold text-xs uppercase tracking-wide mb-2" style={{ color: "var(--color-burgundy)" }}>
                Order Summary
              </p>
              <p style={{ color: "var(--color-espresso)" }}><span className="font-medium">Items:</span> {itemsStr || "—"}</p>
              <p style={{ color: "var(--color-espresso)" }}>
                <span className="font-medium">Total:</span> ₹{order.total?.toLocaleString() || "0"}
                {" "}<span style={{ color: "var(--color-rose)" }}>
                  (Delivery: {order.deliveryFee === 0 ? "Free" : `₹${order.deliveryFee}`})
                </span>
              </p>
            </div>

            {/* Delivery address */}
            {addr.addressLine1 ? (
              <div className="rounded-xl p-4 space-y-1 text-sm"
                style={{ background: "var(--color-cream)", border: "1px solid var(--color-cream-dk)" }}>
                <p className="font-semibold text-xs uppercase tracking-wide mb-2" style={{ color: "var(--color-burgundy)" }}>
                  📍 Delivery Address
                </p>
                <p style={{ color: "var(--color-espresso)" }}><span className="font-medium">Name:</span> {addr.fullName}</p>
                <p style={{ color: "var(--color-espresso)" }}><span className="font-medium">Phone:</span> {addr.phone}</p>
                <p style={{ color: "var(--color-espresso)" }}>
                  {addr.addressLine1}{addr.addressLine2 ? ", " + addr.addressLine2 : ""}
                </p>
                <p style={{ color: "var(--color-espresso)" }}>
                  {addr.city}, {addr.state} – {addr.pincode}
                </p>
                {addr.preferredDate && (
                  <p style={{ color: "var(--color-rose)" }}>
                    Preferred: {addr.preferredDate}{addr.preferredTime ? " · " + addr.preferredTime : ""}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl p-4 text-sm text-center"
                style={{ background: "var(--color-cream)", border: "1px dashed var(--color-rose-lt)", color: "var(--color-rose)" }}>
                No delivery address saved for this order.
              </div>
            )}

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>
                Order Status
              </label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
                {["pending","confirmed","shipped","delivered","cancelled"].map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Pickup / Delhivery section */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-3"
                style={{ color: "var(--color-burgundy)", borderBottom: "1px solid var(--color-cream-dk)", paddingBottom: "6px" }}>
                🚚 Delhivery / Pickup Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inp("Pickup Date", "pickupDate", "date")}
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>Pickup Time</label>
                  <select value={form.pickupTime} onChange={e => setForm(p => ({ ...p, pickupTime: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
                    <option value="">Select time</option>
                    <option value="9 AM – 12 PM">9 AM – 12 PM</option>
                    <option value="12 PM – 3 PM">12 PM – 3 PM</option>
                    <option value="3 PM – 6 PM">3 PM – 6 PM</option>
                    <option value="6 PM – 9 PM">6 PM – 9 PM</option>
                  </select>
                </div>
                {inp("AWB Number", "awbNumber", "text", "Delhivery AWB")}
                {inp("Pickup ID", "pickupId", "text", "Delhivery Pickup ID")}
                {inp("Label URL", "labelUrl", "url", "https://...")}
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>Courier</label>
                  <select value={form.courier} onChange={e => setForm(p => ({ ...p, courier: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
                    <option value="Delhivery">Delhivery</option>
                    <option value="BlueDart">BlueDart</option>
                    <option value="DTDC">DTDC</option>
                    <option value="Ekart">Ekart</option>
                    <option value="Shadowfax">Shadowfax</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                {inp("Tracking URL", "trackingUrl", "url", "https://www.delhivery.com/track/...")}
              </div>
            </div>

            {/* Admin note */}
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>
                Admin Note (internal)
              </label>
              <textarea value={form.adminNote}
                onChange={e => setForm(p => ({ ...p, adminNote: e.target.value }))}
                rows={2} placeholder="Internal note about this order..."
                className="w-full rounded-xl px-3 py-2 text-sm outline-none resize-none"
                style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
                onFocus={e => (e.currentTarget.style.borderColor = "var(--color-rose)")}
                onBlur={e => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")} />
            </div>
          </div>

          {/* Footer actions */}
          <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3"
            style={{ borderTop: "1px solid var(--color-cream-dk)", paddingTop: "16px" }}>

            {/* Notify customer */}
            <button type="button" onClick={notifyCustomer}
              disabled={!custPhone}
              title={!custPhone ? "No customer phone number saved" : "Open WhatsApp to notify customer"}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "#25d366", color: "#fff" }}
              onMouseEnter={e => custPhone && (e.currentTarget.style.background = "#1ebe59")}
              onMouseLeave={e => (e.currentTarget.style.background = "#25d366")}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.149-.67.149-.197.297-.767.967-.94 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.76-1.653-2.058-.173-.298-.018-.459.13-.608.13-.13.297-.347.446-.495.148-.148.198-.297.297-.495.099-.198.05-.396-.05-.594-.099-.198-.89-2.144-1.22-2.933-.32-.764-.644-.66-.891-.66-.198 0-.445-.05-.693-.05-.247 0-.643.099-.98.446-.347.347-1.31 1.28-1.31 3.12 0 1.84 1.34 3.62 1.53 3.87.198.248 2.62 4.02 6.32 5.64.89.39 1.58.62 2.12.79.89.3 1.7.26 2.34.16.71-.1 1.6-.65 1.83-1.28.23-.63.23-1.17.16-1.28-.07-.1-.23-.15-.45-.25z" />
              </svg>
              Notify Customer
            </button>

            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-full text-sm font-medium transition"
              style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-frosting)")}>
              Cancel
            </button>

            <button type="submit"
              className="flex-1 py-2.5 rounded-full text-sm font-semibold transition active:scale-95"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Generic Edit Modal (users / reviews) ──────────────────────
const GenericEditModal = ({ item, colName, onClose, onSave }) => {
  const [form, setForm] = useState({ ...item });
  const chg = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl shadow-xl p-6"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
        <h3 className="text-xl font-light mb-4" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
          Edit {colName === "User_Data" ? "User" : "Review"}
        </h3>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
          {colName === "User_Data" && (
            <>
              {["name","email"].map(f => (
                <div key={f} className="mb-3">
                  <label className="block text-xs font-semibold mb-1 capitalize" style={{ color: "var(--color-burgundy)" }}>{f}</label>
                  <input name={f} value={form[f] || ""} onChange={chg}
                    className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }} />
                </div>
              ))}
              <div className="mb-3">
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>Role</label>
                <select name="role" value={form.role || "user"} onChange={chg}
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
                  <option value="user">User</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
            </>
          )}
          {colName === "reviews" && (
            <>
              <div className="mb-3">
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>Rating</label>
                <input name="rating" type="number" step="0.1" min="1" max="5"
                  value={form.rating || ""} onChange={chg}
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }} />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--color-burgundy)" }}>Comment</label>
                <textarea name="comment" value={form.comment || ""} onChange={chg} rows={3}
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none resize-none"
                  style={{ background: "var(--color-cream)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }} />
              </div>
            </>
          )}
          <div className="flex gap-3 mt-4">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-full text-sm transition"
              style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-2.5 rounded-full text-sm font-semibold transition"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Delete Confirm Modal ───────────────────────────────────────
const DeleteModal = ({ onCancel, onConfirm }) => (
  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
    <div className="w-full max-w-md rounded-2xl shadow-xl p-6 text-center"
      style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
      <div className="text-4xl mb-3">⚠️</div>
      <h3 className="text-xl font-light mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
        Confirm Delete
      </h3>
      <p className="text-sm mb-5" style={{ color: "var(--color-rose)" }}>
        This action cannot be undone.
      </p>
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 py-2.5 rounded-full text-sm transition"
          style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}>
          Cancel
        </button>
        <button onClick={onConfirm}
          className="flex-1 py-2.5 rounded-full text-sm font-semibold transition"
          style={{ background: "#dc2626", color: "#fff" }}>
          Delete
        </button>
      </div>
    </div>
  </div>
);

// ── Main AdminDashboard ────────────────────────────────────────
const AdminDashboard = () => {
  const [user, setUser]           = useState(null);
  const [isOwner, setIsOwner]     = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("orders");
  const [data, setData]           = useState([]);
  const [loading, setLoading]     = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // modals
  const [orderModal,  setOrderModal]  = useState(null);           // order object or null
  const [editModal,   setEditModal]   = useState(null);           // { item, colName }
  const [deleteConfirm, setDeleteConfirm] = useState(null);       // { id, colName }

  // stats
  const [stats, setStats]             = useState({ totalUsers: 0, totalReviews: 0, totalOrders: 0 });
  const [bestSellers, setBestSellers] = useState([]);
  const [lowStock, setLowStock]       = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  // ── fetch helpers ────────────────────────────────────────────
  const fetchCounts = useCallback(async () => {
    const [u, r, o] = await Promise.all([
      getDocs(collection(db, "User_Data")),
      getDocs(collection(db, "reviews")),
      getDocs(collection(db, "user_orders")),
    ]);
    setStats({ totalUsers: u.size, totalReviews: r.size, totalOrders: o.size });
  }, []);

  const fetchAdvanced = useCallback(async () => {
    const snap = await getDocs(collection(db, "user_orders"));
    const sales = {};
    const list  = snap.docs.map(d => {
      const o = { id: d.id, ...d.data() };
      (o.items || []).forEach(i => { sales[i.name] = (sales[i.name] || 0) + i.quantity; });
      return o;
    });
    list.sort((a, b) => (b.createdAt?.toDate?.() || 0) - (a.createdAt?.toDate?.() || 0));
    setRecentOrders(list.slice(0, 10));
    setBestSellers(
      Object.entries(sales).map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty).slice(0, 10)
    );
    const pSnap = await getDocs(collection(db, "products"));
    setLowStock(
      pSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        .filter(p => p.stockStatus === "Low Stock").slice(0, 10)
    );
  }, []);

  const fetchTab = useCallback(async () => {
    setLoading(true);
    try {
      const colMap = { users: "User_Data", reviews: "reviews", orders: "user_orders" };
      const snap = await getDocs(collection(db, colMap[activeTab]));
      let items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (searchTerm) {
        const t = searchTerm.toLowerCase();
        items = items.filter(item => {
          if (activeTab === "users")   return item.name?.toLowerCase().includes(t) || item.email?.toLowerCase().includes(t);
          if (activeTab === "reviews") return item.userName?.toLowerCase().includes(t) || item.comment?.toLowerCase().includes(t);
          const names = (item.items || []).map(i => i.name.toLowerCase()).join(" ");
          return item.userName?.toLowerCase().includes(t) || item.userEmail?.toLowerCase().includes(t) || names.includes(t);
        });
      }
      setData(items);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [activeTab, searchTerm]);

  // ── auth ──────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        try {
          const snap = await getDoc(doc(db, "User_Data", u.uid));
          if (snap.exists() && snap.data().role === "owner") {
            setIsOwner(true);
            fetchCounts(); fetchAdvanced();
          }
        } catch (e) { console.error(e); }
      } else { setUser(null); setIsOwner(false); }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => { if (isOwner) fetchTab(); }, [fetchTab, isOwner]);

  // ── save order (from OrderModal) ──────────────────────────────
  const handleSaveOrder = async (fields) => {
    try {
      await updateDoc(doc(db, "user_orders", orderModal.id), fields);
      setOrderModal(null);
      fetchTab(); fetchAdvanced(); fetchCounts();
    } catch (e) { console.error(e); alert("Failed to update."); }
  };

  // ── save generic (user / review) ─────────────────────────────
  const handleSaveGeneric = async (form) => {
    const { item, colName } = editModal;
    try {
      await updateDoc(doc(db, colName, item.id), form);
      setEditModal(null);
      fetchTab(); fetchCounts();
    } catch (e) { console.error(e); alert("Failed to update."); }
  };

  // ── delete ────────────────────────────────────────────────────
  const handleDelete = async () => {
    const { id, colName } = deleteConfirm;
    try {
      await deleteDoc(doc(db, colName, id));
      setDeleteConfirm(null);
      fetchTab(); fetchCounts(); fetchAdvanced();
    } catch (e) { console.error(e); alert("Failed to delete."); }
  };

  // ── access guards ─────────────────────────────────────────────
  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-cream)" }}>
      <Spinner size="lg" />
    </div>
  );
  if (!user) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-cream)" }}>
      <div className="text-center p-8 rounded-2xl shadow-lg"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-2xl font-light mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
          Login Required
        </h2>
        <button onClick={() => window.location.href = "/login"}
          className="mt-4 px-6 py-2.5 rounded-full text-sm font-semibold"
          style={{ background: "var(--color-burgundy)", color: "#fff" }}>
          Go to Login
        </button>
      </div>
    </div>
  );
  if (!isOwner) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-cream)" }}>
      <div className="text-center p-8 rounded-2xl shadow-lg"
        style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="text-2xl font-light mb-1" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
          Access Denied
        </h2>
        <p className="text-sm" style={{ color: "var(--color-rose)" }}>{user.email}</p>
      </div>
    </div>
  );

  // ── Main Dashboard UI ─────────────────────────────────────────
  return (
    <>
      <div className="min-h-screen py-8 font-sans" style={{ background: "var(--color-cream)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          {/* Page header */}
          <div className="mb-6">
            <h1 className="text-3xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Admin Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--color-rose)" }}>
              Manage users, reviews, orders and shipments
            </p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Users",     value: stats.totalUsers,   emoji: "👥" },
              { label: "Reviews",   value: stats.totalReviews, emoji: "⭐" },
              { label: "Orders",    value: stats.totalOrders,  emoji: "📦" },
              { label: "Low Stock", value: lowStock.length,    emoji: "⚠️" },
            ].map(({ label, value, emoji }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (label === "Users") setActiveTab("users");
                  if (label === "Reviews") setActiveTab("reviews");
                  if (label === "Orders") setActiveTab("orders");
                  if (label === "Low Stock") document.getElementById("low-stock-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="rounded-2xl p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-lg"
                style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", boxShadow: "0 2px 8px rgba(128,26,53,0.06)" }}>
                <div className="text-2xl mb-1">{emoji}</div>
                <div className="text-2xl font-bold" style={{ color: "var(--color-burgundy)" }}>{value}</div>
                <div className="text-xs" style={{ color: "var(--color-rose)" }}>{label}</div>
              </button>
            ))}
          </div>

          {/* Best sellers + low stock */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
            {/* Best sellers */}
            <div>
              <h2 className="text-lg font-light mb-3" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                🏆 Best Selling Products
              </h2>
              <div className="rounded-2xl overflow-hidden"
                style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
                <table className="w-full text-sm">
                  <thead style={{ background: "var(--color-cream)" }}>
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>Product</th>
                      <th className="px-4 py-2.5 text-center text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bestSellers.length ? bestSellers.map((b, i) => (
                      <tr key={i} style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
                        <td className="px-4 py-2" style={{ color: "var(--color-espresso)" }}>{b.name}</td>
                        <td className="px-4 py-2 text-center font-semibold" style={{ color: "var(--color-burgundy)" }}>{b.qty}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={2} className="px-4 py-6 text-center text-sm" style={{ color: "var(--color-rose)" }}>No orders yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low stock */}
            <div id="low-stock-section">
              <h2 className="text-lg font-light mb-3" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                ⚠️ Low Stock Products
              </h2>
              <div className="rounded-2xl overflow-hidden"
                style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
                <table className="w-full text-sm">
                  <thead style={{ background: "var(--color-cream)" }}>
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>Product</th>
                      <th className="px-4 py-2.5 text-center text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStock.length ? lowStock.map((p, i) => (
                      <tr key={p.id || i} onClick={() => window.location.href = `/add-product?mode=edit&productId=${p.id}`} className="cursor-pointer transition-colors hover:bg-rose-50" style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
                        <td className="px-4 py-2" style={{ color: "var(--color-espresso)" }}>{p.name}</td>
                        <td className="px-4 py-2 text-center"><Badge label={p.stockStatus} /></td>
                      </tr>
                    )) : (
                      <tr><td colSpan={2} className="px-4 py-6 text-center text-sm" style={{ color: "var(--color-rose)" }}>All stocked up 🎉</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent orders */}
          <div className="mb-10">
            <h2 className="text-lg font-light mb-3" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              🕒 Recent Orders (last 10)
            </h2>
            <div className="rounded-2xl overflow-x-auto"
              style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
              <table className="w-full text-sm min-w-[760px]">
                <thead style={{ background: "var(--color-cream)" }}>
                  <tr>
                    {["Customer","Items","Total","Address","Status","Date","Action"].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length ? recentOrders.map((o, i) => {
                    const addr = o.deliveryAddress || {};
                    return (
                      <tr key={i} style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-xs" style={{ color: "var(--color-espresso)" }}>{o.userName || "Guest"}</p>
                          <p className="text-[10px]" style={{ color: "var(--color-rose)" }}>{o.userEmail}</p>
                        </td>
                        <td className="px-4 py-3 max-w-[160px]">
                          <p className="text-xs truncate" style={{ color: "var(--color-espresso)" }}>
                            {(o.items || []).map(i => `${i.name} ×${i.quantity}`).join(", ") || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-xs" style={{ color: "var(--color-burgundy)" }}>
                          ₹{o.total?.toLocaleString() || "0"}
                        </td>
                        <td className="px-4 py-3">
                          {addr.city ? (
                            <p className="text-[10px] leading-relaxed" style={{ color: "var(--color-espresso)" }}>
                              {addr.fullName}<br />
                              {addr.city}, {addr.pincode}
                            </p>
                          ) : (
                            <span className="text-[10px]" style={{ color: "var(--color-rose)" }}>—</span>
                          )}
                        </td>
                        <td className="px-4 py-3"><Badge label={o.status} /></td>
                        <td className="px-4 py-3 text-[10px]" style={{ color: "var(--color-rose)" }}>{fmt(o.createdAt)}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => setOrderModal(o)}
                            className="px-3 py-1 rounded-full text-xs font-semibold transition"
                            style={{ background: "var(--color-burgundy)", color: "#fff" }}
                            onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                            onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-sm" style={{ color: "var(--color-rose)" }}>No orders yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6" style={{ borderBottom: "1.5px solid var(--color-cream-dk)" }}>
            {["users","reviews","orders"].map(tab => (
              <button key={tab} onClick={() => { setActiveTab(tab); setSearchTerm(""); }}
                className="px-4 py-2 text-sm font-medium capitalize transition-all"
                style={{
                  color: activeTab === tab ? "var(--color-burgundy)" : "var(--color-rose)",
                  borderBottom: activeTab === tab ? "2.5px solid var(--color-burgundy)" : "2.5px solid transparent",
                  marginBottom: "-1.5px",
                }}>
                {tab}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="mb-4">
            <input type="text"
              placeholder={`Search ${activeTab}…`}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full max-w-sm rounded-xl px-4 py-2 text-sm outline-none"
              style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)", color: "var(--color-espresso)" }}
              onFocus={e => (e.currentTarget.style.borderColor = "var(--color-rose)")}
              onBlur={e => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")} />
          </div>

          {/* Data table */}
          {loading ? (
            <div className="py-12"><Spinner /></div>
          ) : (
            <div className="rounded-2xl overflow-x-auto"
              style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
              <table className="w-full text-sm min-w-[600px]">
                <thead style={{ background: "var(--color-cream)" }}>
                  <tr>
                    {activeTab === "users"   && ["Name","Email","Role","Last Login","Actions"].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>{h}</th>)}
                    {activeTab === "reviews" && ["User","Rating","Comment","Date","Actions"].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>{h}</th>)}
                    {activeTab === "orders"  && ["Customer","Items","Total","Address","Status","Date","Actions"].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.map(item => (
                    <tr key={item.id} style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
                      {activeTab === "users" && (
                        <>
                          <td className="px-4 py-3 text-xs" style={{ color: "var(--color-espresso)" }}>{item.name || "—"}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: "var(--color-espresso)" }}>{item.email}</td>
                          <td className="px-4 py-3"><Badge label={item.role || "user"} /></td>
                          <td className="px-4 py-3 text-xs" style={{ color: "var(--color-rose)" }}>{fmt(item.lastLogin)}</td>
                          <td className="px-4 py-3 flex gap-2">
                            <button onClick={() => setEditModal({ item, colName: "User_Data" })} className="text-xs px-2 py-1 rounded-lg transition" style={{ color: "var(--color-burgundy)", background: "var(--color-cream)" }}>✏️ Edit</button>
                            <button onClick={() => setDeleteConfirm({ id: item.id, colName: "User_Data" })} className="text-xs px-2 py-1 rounded-lg" style={{ color: "#dc2626", background: "#fee2e2" }}>🗑️</button>
                          </td>
                        </>
                      )}
                      {activeTab === "reviews" && (
                        <>
                          <td className="px-4 py-3 text-xs" style={{ color: "var(--color-espresso)" }}>{item.userName || "Anon"}</td>
                          <td className="px-4 py-3 text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>{item.rating}★</td>
                          <td className="px-4 py-3 max-w-xs truncate text-xs" style={{ color: "var(--color-espresso)" }}>{item.comment}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: "var(--color-rose)" }}>{fmtDate(item.createdAt)}</td>
                          <td className="px-4 py-3 flex gap-2">
                            <button onClick={() => setEditModal({ item, colName: "reviews" })} className="text-xs px-2 py-1 rounded-lg" style={{ color: "var(--color-burgundy)", background: "var(--color-cream)" }}>✏️ Edit</button>
                            <button onClick={() => setDeleteConfirm({ id: item.id, colName: "reviews" })} className="text-xs px-2 py-1 rounded-lg" style={{ color: "#dc2626", background: "#fee2e2" }}>🗑️</button>
                          </td>
                        </>
                      )}
                      {activeTab === "orders" && (
                        <>
                          <td className="px-4 py-3">
                            <p className="text-xs font-medium" style={{ color: "var(--color-espresso)" }}>{item.userName || "Guest"}</p>
                            <p className="text-[10px]" style={{ color: "var(--color-rose)" }}>{item.userEmail}</p>
                          </td>
                          <td className="px-4 py-3 max-w-[160px]">
                            <p className="text-xs truncate" style={{ color: "var(--color-espresso)" }}>
                              {(item.items || []).map(i => `${i.name} ×${i.quantity}`).join(", ") || "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>₹{item.total?.toLocaleString() || "0"}</td>
                          <td className="px-4 py-3">
                            {item.deliveryAddress?.city ? (
                              <p className="text-[10px] leading-relaxed" style={{ color: "var(--color-espresso)" }}>
                                {item.deliveryAddress.fullName}<br />
                                {item.deliveryAddress.city}, {item.deliveryAddress.pincode}
                              </p>
                            ) : <span className="text-[10px]" style={{ color: "var(--color-rose)" }}>—</span>}
                          </td>
                          <td className="px-4 py-3"><Badge label={item.status} /></td>
                          <td className="px-4 py-3 text-[10px]" style={{ color: "var(--color-rose)" }}>{fmt(item.createdAt)}</td>
                          <td className="px-4 py-3 flex gap-2">
                            <button onClick={() => setOrderModal(item)}
                              className="text-xs px-2 py-1 rounded-lg font-semibold transition"
                              style={{ background: "var(--color-burgundy)", color: "#fff" }}>
                              Manage
                            </button>
                            <button onClick={() => setDeleteConfirm({ id: item.id, colName: "user_orders" })}
                              className="text-xs px-2 py-1 rounded-lg"
                              style={{ color: "#dc2626", background: "#fee2e2" }}>
                              🗑️
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                  {!data.length && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm" style={{ color: "var(--color-rose)" }}>
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {orderModal && (
        <OrderModal
          order={orderModal}
          onClose={() => setOrderModal(null)}
          onSave={handleSaveOrder}
        />
      )}
      {editModal && (
        <GenericEditModal
          item={editModal.item}
          colName={editModal.colName}
          onClose={() => setEditModal(null)}
          onSave={handleSaveGeneric}
        />
      )}
      {deleteConfirm && (
        <DeleteModal
          onCancel={() => setDeleteConfirm(null)}
          onConfirm={handleDelete}
        />
      )}

      <DividerFooter />
    </>
  );
};

export default AdminDashboard;
