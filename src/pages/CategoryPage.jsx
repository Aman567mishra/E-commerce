import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db, auth, provider } from "../firebaseConfig";
import { signInWithPopup } from "firebase/auth";
import ProductCard from "../components/ProductCard";
import StackCardCollection from "../components/StackCardCollection";
import BakeryFAQ from "../components/BakeryFAQ";
import DividerFooter from "../components/DividerAndFooter";
import TrendyPosters from "./TrendyPosters";
import BottomBanner from "./BannerBottom";

const CategoryPage = () => {
  const { categoryName, subCategory } = useParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLoginRequired = () => setShowLoginModal(true);
  const handleGoogleLogin = async () => {
    try { await signInWithPopup(auth, provider); setShowLoginModal(false); }
    catch (e) { console.error(e); }
  };

  const categoryMappings = {
    cakes: ["cake", "cakes"],
    "muffins-cupcakes": ["muffin", "cupcake", "muffins", "cupcakes"],
    "cheese-cupcake": ["muffin", "cupcake", "muffins", "cupcakes"],
    cookies: ["cookie", "cookies"],
    "healthy-cookies": ["healthy cookie", "oats", "ragi", "wheat", "jowar", "coconut", "almond"],
    "chocolate-cakes": ["chocolate cake"],
    vanilla: ["vanilla"], chocolate: ["chocolate", "choco"],
    "black-forest": ["black forest"], "chocolate-truffle": ["chocolate truffle", "truffle"],
    "chocolate-mousse": ["chocolate mousse", "mousse"], pineapple: ["pineapple"],
    strawberry: ["strawberry"], butterscotch: ["butterscotch"], "red-velvet": ["red velvet"],
    "choco-chip": ["choco chip", "chocolate chip"], nankhatai: ["nankhatai", "cookies"],
    "jim-jam": ["jim jam", "jim-jam"], custard: ["custard"], jeera: ["jeera"], thandai: ["thandai"],
    oats: ["oats"], ragi: ["ragi"], "wheat-coin": ["wheat"], jowar: ["jowar"],
    coconut: ["coconut"], almond: ["almond"], "crunchy-nuts": ["crunchy nuts"],
    all: [
      "cake","cakes","muffin","cupcake","muffins","cupcakes","cookie","cookies",
      "healthy cookie","oats","ragi","wheat","jowar","coconut","almond","chocolate cake",
      "vanilla","chocolate","choco","black forest","chocolate truffle","truffle",
      "chocolate mousse","mousse","pineapple","strawberry","butterscotch","red velvet",
      "choco chip","chocolate chip","nankhatai","jim jam","jim-jam","custard","jeera",
      "thandai","wheat coin","crunchy nuts","vanilla muffin","chocolate muffin",
      "red velvet muffin","whipcream cupcake","buttercream cupcake","red velvet cream",
      "cheese cupcake","weight",
    ],
  };

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, "products"));
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  useEffect(() => {
    if (!products.length) return;
    const term = subCategory || categoryName;
    const norm = term?.toLowerCase().replace(/\s+/g, "-");
    const keywords = categoryMappings[norm] || [term?.toLowerCase()];
    setFilteredProducts(
      products.filter((p) => {
        const txt = `${p.name?.toLowerCase()} ${p.category?.toLowerCase()} ${p.description?.toLowerCase()} ${p.tags?.join(" ").toLowerCase()}`;
        return keywords.some((k) => txt.includes(k));
      })
    );
  }, [products, categoryName, subCategory]);

  const getTitle = () => {
    const t = subCategory || categoryName;
    return t?.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "Products";
  };

  const getBreadcrumb = () => {
    const c = ["Home"];
    if (categoryName) c.push(categoryName.replace(/-/g, " "));
    if (subCategory) c.push(subCategory.replace(/-/g, " "));
    return c.map((s) => s.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "));
  };

  const SkeletonCard = () => (
    <div className="animate-pulse rounded-2xl overflow-hidden"
      style={{ background: "var(--color-frosting)", border: "1px solid var(--color-cream-dk)" }}>
      <div className="w-full aspect-square" style={{ background: "var(--color-cream)" }} />
      <div className="p-3 space-y-2">
        <div className="h-3 rounded-full w-3/4" style={{ background: "var(--color-cream-dk)" }} />
        <div className="h-2 rounded-full w-1/2" style={{ background: "var(--color-cream-dk)" }} />
        <div className="flex justify-between mt-2">
          <div className="h-4 rounded-full w-1/3" style={{ background: "var(--color-cream-dk)" }} />
          <div className="h-6 w-14 rounded-full" style={{ background: "var(--color-cream-dk)" }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-full overflow-x-hidden font-sans" style={{ background: "var(--color-cream)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10">

        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center flex-wrap gap-1 text-xs" style={{ color: "var(--color-rose)" }}>
            {getBreadcrumb().map((crumb, i, arr) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                <span style={{ color: i === arr.length - 1 ? "var(--color-burgundy)" : "var(--color-rose)", fontWeight: i === arr.length - 1 ? 600 : 400 }}>
                  {crumb}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        {/* Page title */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-2"
            style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
            {getTitle()}
          </h1>
          <p className="text-sm max-w-2xl mx-auto" style={{ color: "var(--color-rose)" }}>
            {subCategory
              ? `All products containing "${getTitle()}"`
              : `Explore our ${getTitle().toLowerCase()} collection`}
          </p>
          <div
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full mt-3"
            style={{ background: "var(--color-frosting)", color: "var(--color-burgundy)", border: "1.5px solid var(--color-rose-lt)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--color-burgundy)" }} />
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </div>
          <div className="section-divider mt-4" />
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ background: "var(--color-cream-dk)" }}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                style={{ color: "var(--color-rose)" }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg mb-1" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              No products found
            </h3>
            <p className="text-sm mb-4" style={{ color: "var(--color-rose)" }}>
              We couldn't find any products matching "{getTitle()}".
            </p>
            <button onClick={() => window.history.back()}
              className="px-5 py-2 rounded-full text-sm font-semibold transition shadow-sm active:scale-95"
              style={{ background: "var(--color-burgundy)", color: "#fff" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--color-burgundy-dk)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--color-burgundy)")}>
              Go Back
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
            {filteredProducts.map((product) => (
              <div key={product.id} className="transition-transform duration-300 hover:scale-[1.02]">
                <ProductCard product={product} onLoginRequired={handleLoginRequired} />
              </div>
            ))}
          </div>
        )}

        {/* Explore other categories */}
        {subCategory && filteredProducts.length > 0 && (
          <div className="mt-16 text-center">
            <h3 className="text-base font-light mb-3"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>
              Explore other categories
            </h3>
            <div className="flex flex-wrap justify-center gap-2">
              {["cakes", "cookies", "muffins-cupcakes", "healthy-cookies"]
                .filter((c) => c !== categoryName)
                .map((cat) => (
                  <a key={cat} href={`/categories/${cat}`}
                    className="px-4 py-1.5 rounded-full text-xs font-medium transition shadow-sm"
                    style={{ background: "var(--color-frosting)", color: "var(--color-burgundy)", border: "1.5px solid var(--color-rose-lt)" }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = "var(--color-burgundy)";
                      e.currentTarget.style.color = "#fff";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = "var(--color-frosting)";
                      e.currentTarget.style.color = "var(--color-burgundy)";
                    }}>
                    {cat.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </a>
                ))}
            </div>
          </div>
        )}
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
              Please sign in with Google to add items to your cart.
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
              className="mt-3 text-xs underline transition" style={{ color: "var(--color-rose)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="w-full overflow-x-hidden"><TrendyPosters /></div>
      <div className="w-full overflow-x-hidden"><StackCardCollection /></div>
      <div className="w-full overflow-x-hidden"><BottomBanner /></div>
      <div className="w-full overflow-x-hidden"><BakeryFAQ /></div>
      <div className="w-full overflow-x-hidden"><DividerFooter /></div>
    </div>
  );
};

export default CategoryPage;
