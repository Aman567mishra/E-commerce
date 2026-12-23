import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import logo from "/logoM.png";
import "./Navbar.css"; // 👈 Import the CSS file

const Navbar = () => {
  const { user, loginWithGoogle, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);
  const [cartCountAnimated, setCartCountAnimated] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();

  const cartData = useCart();
  const cartItems = cartData?.cartItems || cartData?.cart || [];
  const cartCount = Array.isArray(cartItems)
    ? cartItems.reduce((total, item) => total + (item?.quantity || 0), 0)
    : 0;

  useEffect(() => {
    if (cartCount > 0) {
      setCartCountAnimated(true);
      const timer = setTimeout(() => setCartCountAnimated(false), 300);
      return () => clearTimeout(timer);
    }
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const categories = {
    Cakes: [
      "Vanilla", "Chocolate", "Black Forest", "Chocolate Truffle", "Chocolate Mousse",
      "Pineapple", "Strawberry", "Butterscotch", "Red Velvet",
    ],
    "Muffins & Cupcakes": [
      "Vanilla Muffin", "Chocolate Muffin", "Red Velvet Muffin", "Whipcream Cupcake",
      "Buttercream Cupcake", "Red Velvet Cream", "Cheese Cupcake",
    ],
    Cookies: ["Weight", "Choco Chip", "Nankhatai", "Jim Jam", "Custard", "Jeera", "Thandai"],
    "Healthy Cookies": ["Oats", "Ragi", "Wheat Coin", "Jowar", "Coconut", "Almond", "Crunchy Nuts"],
  };

  return (
    <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <div className="navbar-container">
        <div className="navbar-inner">

          {/* ── Full Logo ── */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="navbar-logo-link">
              <img
                src={logo}
                alt="So Fresh Delights"
                className="navbar-logo"
              />
            </Link>
          </div>

          {/* ── Desktop Navigation Links ── */}
          <div className="navbar-desktop-links">
            {[
              { to: "/", label: "Home" },
              { to: "/about", label: "About Us" },
              { to: "/faq", label: "FAQ" },
              { to: "/menu", label: "Menu" },
              { to: "/find-us", label: "Contact Us" },
              
            ].map(({ to, label }) => {
              const isActive = location.pathname === to;
              return (
                <Link key={label} to={to} className="nav-link">
                  {label}
                  <span 
                    className={`nav-link-underline ${
                      isActive ? "nav-link-underline-active" : "nav-link-underline-inactive"
                    }`} 
                  />
                  <span className="nav-link-underline-hover" />
                </Link>
              );
            })}

            {/* Categories Dropdown */}
            <div 
              className="nav-dropdown-wrapper"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button className="nav-dropdown-trigger">
                Products
                <svg 
                  className={`nav-dropdown-icon ${isDropdownOpen ? "nav-dropdown-icon-open" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div 
                className={`nav-dropdown-menu ${
                  isDropdownOpen ? "nav-dropdown-menu-visible" : "nav-dropdown-menu-hidden"
                }`}
              >
                <div className="nav-dropdown-content">
                  <Link to="/menu" className="nav-dropdown-item block mb-4 font-semibold">View Full Menu</Link>
                  <div className="nav-dropdown-grid">
                    {Object.entries(categories).map(([category, items]) => (
                      <div key={category}>
                        <h3 className="nav-dropdown-category-title">{category}</h3>
                        <ul className="nav-dropdown-list">
                          {items.map((item) => (
                            <li key={item}>
                              <Link
                                to={`/category/${item.toLowerCase().replace(/\s+/g, "-")}`}
                                className="nav-dropdown-item"
                              >
                                {item}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Side (Cart & Auth) ── */}
          <div className="navbar-right">
            {/* Cart */}
            <Link to="/cart" className="nav-icon-btn">
              <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-2 5h12M7 13L5 8m5 8a1 1 0 102 0M17 21a1 1 0 102 0" />
              </svg>
              {cartCount > 0 && (
                <span 
                  className={`nav-cart-badge ${
                    cartCountAnimated ? "nav-cart-badge-animated" : "nav-cart-badge-static"
                  }`}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Auth – desktop */}
            {user ? (
              <div className="nav-auth-desktop">
                {user.photoURL && (
                  <img src={user.photoURL} alt="profile" className="nav-profile-pic" />
                )}
                <span className="nav-user-name">{user.displayName?.split(" ")[0]}</span>
                <button onClick={logout} className="nav-btn-logout">Logout</button>
              </div>
            ) : (
              <button onClick={loginWithGoogle} className="nav-btn-signin">Sign In</button>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setIsOpen(!isOpen)} className="nav-mobile-toggle">
              <svg 
                className={`nav-mobile-toggle-icon ${isOpen ? "nav-mobile-toggle-icon-open" : ""}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <div className={`nav-mobile-menu ${isOpen ? "nav-mobile-menu-open" : "nav-mobile-menu-hidden"}`}>
          <div className="nav-mobile-content">
            
            {/* Mobile cart */}
            <Link to="/cart" className="nav-mobile-link-cart" onClick={() => setIsOpen(false)}>
              <span className="nav-mobile-cart-text">
                <svg className="nav-mobile-cart-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-2 5h12" />
                </svg>
                Cart
              </span>
              {cartCount > 0 && (
                <span className="nav-mobile-cart-badge">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Links */}
            {[
              { to: "/", label: "Home" },
              { to: "/about", label: "About Us" },
              { to: "/faq", label: "FAQ" },
              { to: "/menu", label: "Menu" },
              { to: "/find-us", label: "Contact Us" },
              
            ].map(({ to, label }) => (
              <Link key={label} to={to} className="nav-mobile-link" onClick={() => setIsOpen(false)}>
                {label}
              </Link>
            ))}

            {/* Mobile Categories */}
            <div>
              <button 
                onClick={() => setIsMobileCategoriesOpen(!isMobileCategoriesOpen)}
                className="nav-mobile-cat-trigger"
              >
                Products
                <svg 
                  className={`nav-mobile-cat-icon ${isMobileCategoriesOpen ? "nav-mobile-cat-icon-open" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div className={`nav-mobile-cat-list ${isMobileCategoriesOpen ? "nav-mobile-cat-list-open" : "nav-mobile-cat-list-hidden"}`}>
                <div className="nav-mobile-cat-scroll">
                  <Link to="/menu" className="nav-mobile-cat-item mb-3" onClick={() => setIsOpen(false)}>View Full Menu</Link>
                  {Object.entries(categories).map(([category, items]) => (
                    <div key={category}>
                      <h4 className="nav-mobile-cat-group-title">{category}</h4>
                      <div className="nav-mobile-cat-grid">
                        {items.map((item) => (
                          <Link
                            key={item}
                            to={`/category/${item.toLowerCase().replace(/\s+/g, "-")}`}
                            className="nav-mobile-cat-item"
                            onClick={() => { setIsOpen(false); setIsMobileCategoriesOpen(false); }}
                          >
                            {item}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Auth */}
            <div className="nav-mobile-auth">
              {user ? (
                <>
                  <div className="nav-mobile-user">
                    {user.photoURL && (
                      <img src={user.photoURL} alt="profile" className="nav-mobile-user-pic" />
                    )}
                    <span className="nav-mobile-user-name">{user.displayName}</span>
                  </div>
                  <button 
                    onClick={() => { logout(); setIsOpen(false); }} 
                    className="nav-mobile-btn"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => { loginWithGoogle(); setIsOpen(false); }} 
                  className="nav-mobile-btn-signin"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;