import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { MapPin, Phone, Clock, Instagram, Facebook, Globe, MessageCircle, Navigation } from "lucide-react";
import { db } from "../firebaseConfig";
import logo from "/logoM.png";
import DividerFooter from "../components/DividerAndFooter";

const FindUsPage = () => {
  const [findImage, setFindImage] = useState(null);

  useEffect(() => {
    const fetchFindImage = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "findUsImages"), where("active", "==", true)));
        const images = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        const selected = images.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))[0];
        if (selected?.imageUrl) setFindImage(selected.imageUrl);
      } catch (error) {
        console.error("Failed to load Find Us image:", error);
      }
    };
    fetchFindImage();
  }, []);

  const mapQuery = encodeURIComponent("Yamnampet, Hyderabad, Telangana");

  return (
    <>
      <main className="w-full min-h-screen font-sans" style={{ background: "var(--color-cream)" }}>
        <section className="w-full px-5 sm:px-8 lg:px-12 py-12 md:py-16">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: "var(--color-rose)" }}>Visit & connect</p>
            <h1 className="text-3xl md:text-5xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>Find your way to something sweet</h1>
            <p className="text-sm md:text-base leading-7 mt-4" style={{ color: "var(--color-espresso)", opacity: 0.72 }}>
              Fresh bakes, warm conversations, and your next celebration begin here.
            </p>
          </div>

          <div className="mb-8 overflow-hidden rounded-lg" style={{ border: "1px solid var(--color-rose-lt)", boxShadow: "0 18px 45px rgba(128,26,53,.10)" }}>
            <img
              src={findImage || logo}
              alt="So Fresh Delights bakery"
              className="block w-full h-auto object-contain"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_380px] gap-6 items-stretch">
            <div className="relative overflow-hidden rounded-lg min-h-[440px] md:min-h-[520px]" style={{ border: "1px solid var(--color-rose-lt)", boxShadow: "0 18px 45px rgba(128,26,53,.10)" }}>
              <iframe
                title="So Fresh Delights location"
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                className="absolute inset-0 w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-sm rounded-lg p-4 shadow-lg" style={{ background: "rgba(255,255,255,.96)", border: "1px solid var(--color-rose-lt)" }}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--color-frosting-off)", color: "var(--color-burgundy)" }}>
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: "var(--color-burgundy)" }}>So Fresh Delights</p>
                    <p className="text-xs leading-5 mt-1" style={{ color: "var(--color-espresso)", opacity: 0.72 }}>Yamnampet, Hyderabad, Telangana</p>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold"
                  style={{ color: "var(--color-burgundy)" }}
                >
                  <Navigation className="w-4 h-4" /> Get directions
                </a>
              </div>
            </div>

            <aside className="space-y-5">
              <div className="rounded-lg p-5 text-center" style={{ background: "var(--color-frosting)", border: "1px solid var(--color-rose-lt)", boxShadow: "0 12px 32px rgba(128,26,53,.08)" }}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] mb-3" style={{ color: "var(--color-rose)" }}>A sweet invitation</p>
                <h2 className="text-xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>We would love to hear from you</h2>
                <p className="text-xs leading-5 mt-3" style={{ color: "var(--color-espresso)", opacity: 0.68 }}>Custom cakes, celebration orders, gifting and bulk enquiries are welcome.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a href="https://wa.me/919440051099" target="_blank" rel="noreferrer" className="rounded-lg p-4 flex flex-col items-center text-center transition-transform hover:-translate-y-0.5" style={{ background: "#128C7E", color: "#fff" }}>
                  <MessageCircle className="w-5 h-5 mb-2" />
                  <span className="text-xs font-semibold">WhatsApp</span>
                </a>
                <a href="tel:+919440051099" className="rounded-lg p-4 flex flex-col items-center text-center transition-transform hover:-translate-y-0.5" style={{ background: "var(--color-burgundy)", color: "#fff" }}>
                  <Phone className="w-5 h-5 mb-2" />
                  <span className="text-xs font-semibold">Call us</span>
                </a>
              </div>

              <div className="rounded-lg p-5" style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--color-rose)" }}>Connect with us</p>
                <div className="grid grid-cols-2 gap-3">
                  <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--color-burgundy)" }}><Instagram className="w-4 h-4" /> Instagram</a>
                  <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--color-burgundy)" }}><Facebook className="w-4 h-4" /> Facebook</a>
                  <a href="https://www.sofreshdelights.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--color-burgundy)" }}><Globe className="w-4 h-4" /> Website</a>
                  <a href="https://twitter.com/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--color-burgundy)" }}><span className="text-base font-bold">𝕏</span> Twitter</a>
                </div>
              </div>

              <div className="rounded-lg p-5" style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 shrink-0" style={{ color: "var(--color-burgundy)" }} />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "var(--color-burgundy)" }}>Order & enquiry hours</p>
                    <p className="text-xs mt-1" style={{ color: "var(--color-espresso)", opacity: 0.68 }}>Daily, 8:00 AM – 9:00 PM</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <DividerFooter />
    </>
  );
};

export default FindUsPage;
