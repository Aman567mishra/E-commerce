// src/components/CustomerReviews.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { db } from "../firebaseConfig";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

const CustomerReviews = () => {
  const { user, loginWithGoogle } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [animClass, setAnimClass] = useState("");
  const intervalRef = useRef(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "reviews"));
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setReviews(all.filter((r) => r.rating >= 4.0));
      setCurrentSlide(0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  // Build slides of 3
  const buildSlides = () => {
    if (!reviews.length) return [];
    return Array.from({ length: Math.max(1, reviews.length) }, (_, i) =>
      Array.from({ length: 3 }, (_, j) => reviews[(i + j) % reviews.length])
    );
  };
  const slides = buildSlides();

  useEffect(() => {
    if (slides.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrentSlide((p) => (p + 1) % slides.length);
      setAnimClass("anim-fade");
      setTimeout(() => setAnimClass(""), 500);
    }, 3500);
    return () => clearInterval(intervalRef.current);
  }, [slides.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { setShowModal(false); setShowLoginModal(true); return; }
    if (!comment.trim() || rating < 1) return;
    setSubmitting(true);
    try {
      const rev = {
        userId: user.uid, userName: user.displayName || "Anonymous",
        userEmail: user.email || null, userPhoto: user.photoURL || null,
        phoneNumber: phoneNumber.trim() || null,
        rating, comment: comment.trim(), createdAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, "reviews"), rev);
      if (rating >= 4) {
        setReviews((p) => [{ id: ref.id, ...rev, createdAt: new Date() }, ...p]);
        setCurrentSlide(0);
      }
      setShowModal(false); setRating(5); setComment(""); setPhoneNumber("");
    } catch (e) {
      console.error(e); alert("Failed to submit. Please try again.");
    } finally { setSubmitting(false); }
  };

  const StarRating = ({ value, onChange }) => (
    <div className="flex gap-1 justify-center mb-4">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" onClick={() => onChange(s)}
          className="text-2xl transition-transform hover:scale-110 focus:outline-none">
          <span style={{ color: s <= value ? "var(--color-burgundy)" : "var(--color-cream-dk)" }}>★</span>
        </button>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="pt-12 text-center">
        <div className="inline-block w-6 h-6 rounded-full animate-spin border-2 border-t-2"
          style={{ borderColor: "var(--color-cream-dk)", borderTopColor: "var(--color-burgundy)" }} />
      </div>
    );
  }

  const hasReviews = reviews.length > 0;
  const currentCards = slides[currentSlide] || [];

  return (
    <>
      <style>{`
        @keyframes fadeInReview { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .anim-fade { animation: fadeInReview 0.5s ease-out; }
      `}</style>

      {/* Section wrapper */}
      <div
        className="py-14 px-4"
        style={{ background: "var(--color-cream)" }}
      >
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="text-center mb-8">
            <p className="text-xs uppercase tracking-widest font-semibold mb-2"
              style={{ color: "var(--color-rose)" }}>
              Loved by hundreds
            </p>
            <div className="flex justify-center gap-0.5 mb-3">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-lg" style={{ color: "var(--color-burgundy)" }}>★</span>
              ))}
            </div>
            <div className="section-divider" />
          </div>

          {/* Review cards */}
          {hasReviews ? (
            <div className={`grid grid-cols-3 gap-3 md:gap-5 ${animClass}`}>
              {currentCards.map((review, idx) => (
                <div
                  key={`${review.id || idx}-${currentSlide}`}
                  className="rounded-2xl p-4 md:p-5 flex flex-col items-center text-center transition-all duration-200"
                  style={{
                    background: "var(--color-frosting)",
                    border: "1.5px solid var(--color-cream-dk)",
                    boxShadow: "0 2px 12px rgba(128,26,53,0.07)",
                  }}
                >
                  {/* Avatar */}
                  <div className="mb-3">
                    {review.userPhoto ? (
                      <img src={review.userPhoto} alt={review.userName}
                        className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover"
                        style={{ border: "2px solid var(--color-rose-lt)" }} />
                    ) : (
                      <div
                        className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-base md:text-xl font-bold"
                        style={{ background: "var(--color-cream)", color: "var(--color-burgundy)" }}>
                        {review.userName?.charAt(0) || "U"}
                      </div>
                    )}
                  </div>

                  {/* Stars */}
                  <div className="flex gap-0.5 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-xs md:text-sm"
                        style={{ color: i < review.rating ? "var(--color-burgundy)" : "var(--color-cream-dk)" }}>
                        {i < review.rating ? "★" : "☆"}
                      </span>
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="text-xs md:text-sm italic leading-relaxed line-clamp-3 flex-grow"
                    style={{ color: "var(--color-espresso)", opacity: 0.8 }}>
                    "{review.comment}"
                  </p>

                  {/* Name */}
                  <p className="text-[10px] md:text-xs mt-3 font-semibold"
                    style={{ color: "var(--color-burgundy)" }}>
                    — {review.userName}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-md mx-auto text-center">
              <div className="p-6 rounded-2xl"
                style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
                <div className="text-4xl mb-3">🍰</div>
                <p className="text-sm" style={{ color: "var(--color-rose)" }}>
                  No reviews yet. Be the first to share your experience!
                </p>
              </div>
            </div>
          )}

          {/* Slide dots */}
          {slides.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === currentSlide ? "20px" : "8px",
                    height: "8px",
                    background: i === currentSlide ? "var(--color-burgundy)" : "var(--color-rose-lt)",
                  }}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Write review CTA */}
          <div className="text-center mt-7">
            {user ? (
              <button onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold transition"
                style={{ color: "var(--color-burgundy)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--color-burgundy-dk)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--color-burgundy)")}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Share your feedback
              </button>
            ) : (
              <button onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold transition"
                style={{ color: "var(--color-burgundy)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--color-burgundy-dk)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--color-burgundy)")}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Login to share your feedback
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Submit Review Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">
          <div className="rounded-2xl shadow-xl p-6 w-full max-w-md"
            style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
            <h3 className="text-xl text-center mb-1"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Share Your Experience
            </h3>
            <p className="text-sm text-center mb-5" style={{ color: "var(--color-rose)" }}>
              Your feedback helps us bake better.
            </p>
            <form onSubmit={handleSubmit}>
              <StarRating value={rating} onChange={setRating} />
              <textarea value={comment} onChange={(e) => setComment(e.target.value)}
                placeholder="Write your review..." rows={4} required
                className="w-full rounded-xl p-3 text-sm mb-3 outline-none transition-all"
                style={{
                  background: "var(--color-cream)",
                  border: "1.5px solid var(--color-cream-dk)",
                  color: "var(--color-espresso)",
                  resize: "none",
                }}
                onFocus={e => (e.currentTarget.style.borderColor = "var(--color-rose)")}
                onBlur={e => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")}
              />
              <input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Phone number (optional)"
                className="w-full rounded-xl p-3 text-sm mb-5 outline-none transition-all"
                style={{
                  background: "var(--color-cream)",
                  border: "1.5px solid var(--color-cream-dk)",
                  color: "var(--color-espresso)",
                }}
                onFocus={e => (e.currentTarget.style.borderColor = "var(--color-rose)")}
                onBlur={e => (e.currentTarget.style.borderColor = "var(--color-cream-dk)")}
              />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition"
                  style={{
                    background: "var(--color-frosting)",
                    border: "1.5px solid var(--color-cream-dk)",
                    color: "var(--color-espresso)",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--color-cream)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--color-frosting)")}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2.5 rounded-full text-sm font-semibold transition active:scale-95 disabled:opacity-50"
                  style={{ background: "var(--color-burgundy)", color: "#fff" }}
                  onMouseEnter={e => !submitting && (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Login Modal ── */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">
          <div className="rounded-2xl shadow-xl p-6 w-full max-w-md text-center"
            style={{ background: "var(--color-frosting)", border: "1.5px solid var(--color-cream-dk)" }}>
            <h2 className="text-xl mb-2"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Login Required
            </h2>
            <p className="text-sm mb-5" style={{ color: "var(--color-rose)" }}>
              Please sign in to share your feedback.
            </p>
            <button onClick={() => { setShowLoginModal(false); loginWithGoogle(); }}
              className="w-full py-2.5 rounded-full font-semibold text-sm transition active:scale-95"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              Sign In with Google
            </button>
            <button onClick={() => setShowLoginModal(false)}
              className="mt-3 text-xs underline" style={{ color: "var(--color-rose)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CustomerReviews;
