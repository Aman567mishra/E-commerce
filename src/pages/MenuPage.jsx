import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebaseConfig";
import ProductCard from "../components/ProductCard";
import DividerFooter from "../components/DividerAndFooter";

const categoryEmoji = (category) => {
  if (category === "Cakes") return "🎂";
  if (category === "Cookies") return "🍪";
  if (category === "Cupcakes") return "🧁";
  if (category === "Pastries") return "🥐";
  if (category === "Breads") return "🍞";
  if (category === "Desserts") return "🍨";
  return "🍽️";
};

const MenuPage = () => {
  const [products, setProducts] = useState([]);
  const [productMenus, setProductMenus] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [menuImageIndex, setMenuImageIndex] = useState(0);
  const [menuFade, setMenuFade] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const [productSnapshot, productMenuSnapshot] = await Promise.all([
          getDocs(collection(db, "products")),
          getDocs(query(collection(db, "productMenus"), where("active", "==", true))),
        ]);
        setProducts(productSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setProductMenus(productMenuSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Failed to load menu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const categories = ["All", ...Array.from(new Set(products.map((product) => product.category).filter(Boolean)))];
  const visibleMenuImages = productMenus.filter((menu) =>
    selectedCategory === "All" || menu.category === selectedCategory
  );

  useEffect(() => {
    setMenuImageIndex(0);
    setMenuFade(true);
  }, [selectedCategory]);

  useEffect(() => {
    if (visibleMenuImages.length < 2) return;

    const interval = setInterval(() => {
      setMenuFade(false);
      setTimeout(() => {
        setMenuImageIndex((current) => (current + 1) % visibleMenuImages.length);
        setMenuFade(true);
      }, 500);
    }, 4000);

    return () => clearInterval(interval);
  }, [visibleMenuImages.length, selectedCategory]);

  const visibleProducts = selectedCategory === "All"
    ? products
    : products.filter((product) => product.category === selectedCategory);

  return (
    <>
      <main className="w-full min-h-screen font-sans" style={{ background: "var(--color-cream)" }}>
        <section className="w-full px-5 sm:px-8 lg:px-12 py-8 md:py-12">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-2" style={{ color: "var(--color-rose)" }}>Explore our menu</p>
            <h1 className="text-3xl md:text-5xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>Fresh bakes for every craving</h1>
            <div className="section-divider mt-3" />
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2 mb-7" aria-label="Menu categories">
            {["All", ...Array.from(new Set([...categories.slice(1), ...productMenus.map((menu) => menu.category).filter(Boolean)]))].map((category) => {
              const active = selectedCategory === category;
              const count = category === "All" ? visibleProducts.length : products.filter((product) => product.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className="shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all"
                  style={active
                    ? { background: "var(--color-burgundy)", color: "#fff", boxShadow: "0 4px 14px rgba(128,26,53,.18)" }
                    : { background: "var(--color-frosting)", color: "var(--color-burgundy)", border: "1px solid var(--color-rose-lt)" }}
                >
                  {category === "All" ? "All Menu" : category} <span className="ml-1 opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_500px] gap-6 xl:gap-10 items-start">
            <section>
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--color-rose)" }}>{selectedCategory === "All" ? "Complete menu" : selectedCategory}</p>
                <h2 className="text-2xl md:text-3xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
                  {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}
                </h2>
              </div>
              {loading ? (
                <div className="py-16 text-center text-sm" style={{ color: "var(--color-rose)" }}>Loading menu...</div>
              ) : visibleProducts.length ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 rounded-lg border" style={{ background: "var(--color-frosting)", borderColor: "var(--color-cream-dk)" }}>
                  <p className="text-sm" style={{ color: "var(--color-rose)" }}>No products available in this menu.</p>
                </div>
              )}
            </section>

            <div className="relative w-full min-h-[620px] md:min-h-[760px] lg:sticky lg:top-32 rounded-lg overflow-hidden bg-white" style={{ border: "1px solid var(--color-rose-lt)", boxShadow: "0 18px 45px rgba(128,26,53,.10)" }}>
              {visibleMenuImages.length ? (
                <div className="absolute inset-0 overflow-hidden bg-white">
                  {visibleMenuImages.map((menu, index) => (
                    <img
                      key={menu.id}
                      src={menu.imageUrl}
                      alt={menu.title || `${menu.category} menu`}
                      className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500"
                      style={{ opacity: index === menuImageIndex && menuFade ? 1 : 0 }}
                      loading="lazy"
                    />
                  ))}
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center" style={{ background: "var(--color-frosting-off)" }}>
                  <div className="text-center px-6">
                    <div className="text-5xl mb-3">🧾</div>
                    <p className="text-xl" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>Menu coming soon</p>
                    <p className="text-sm mt-2" style={{ color: "var(--color-rose)" }}>Upload a product menu image from the admin dashboard.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

        </section>
      </main>
      <DividerFooter />
    </>
  );
};

export default MenuPage;
