import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Star, Cake, Cookie, Croissant, Gift, Phone, Clock, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "./FAQ.css";

const faqs = [
  {
    category: "Cakes & Celebration",
    icon: <Cake className="w-4 h-4" />,
    questions: [
      { q: "Can you bring my dream cake to life?", a: "Absolutely! 🎂 We love creating magical cakes for birthdays, weddings, anniversaries, and all your special moments. Just share your vision—we'll add our baking magic!" },
      { q: "How many flavors and fillings can I choose from?", a: "We've got 12+ flavors including velvety chocolate, vanilla bean, red velvet, tropical pineapple, and more. Pair them with luscious fillings like Belgian chocolate ganache, fresh fruit compotes, or silky creams." },
      { q: "Do you accommodate dietary preferences?", a: "Of course! We offer eggless, vegan, and gluten-friendly options. Just let us know your needs—we believe everyone deserves delicious cake!" },
      { q: "What's your timeline for custom orders?", a: "For most cakes, 2-3 days works perfectly. For tiered or wedding cakes, we recommend 5-7 days so we can make every detail perfect." },
      { q: "How do I keep my cake fresh?", a: "Your cake stays fresh for 2-3 days when refrigerated. We include care instructions with every order!" },
    ],
  },
  {
    category: "Sweet Treats & Pastries",
    icon: <Croissant className="w-4 h-4" />,
    questions: [
      { q: "Are your pastries baked fresh?", a: "Every single day! 🌅 Our bakers arrive at dawn to create fresh pastries using the finest ingredients." },
      { q: "What pastry varieties do you offer?", a: "From buttery croissants to fruity danishes, chocolate eclairs to cream puffs—plus seasonal specials!" },
      { q: "Can I pre-order for events?", a: "Yes! We recommend pre-ordering for parties to ensure everything is prepared fresh and ready for your celebration." },
    ],
  },
  {
    category: "Cookies & More",
    icon: <Cookie className="w-4 h-4" />,
    questions: [
      { q: "What makes your cookies special?", a: "Real butter, quality chocolate, and recipes passed down through generations. You can taste the difference!" },
      { q: "Do you offer gift boxes?", a: "Absolutely! 🎁 Our beautifully crafted gift boxes are perfect for corporate gifts, thank-yous, or just because." },
      { q: "Any options for special diets?", a: "We have eggless options and can prepare gluten-free cookies with advance notice." },
    ],
  },
  {
    category: "Ordering & Delivery",
    icon: <Truck className="w-4 h-4" />,
    questions: [
      { q: "What's the easiest way to order?", a: "Order online, message us on WhatsApp, DM on Instagram, call us directly, or visit our bakery—we're here to help!" },
      { q: "Do you deliver to my area?", a: "We deliver across the city! 🚗 Delivery charges vary by distance, and we ensure your treats arrive fresh and perfect." },
      { q: "What payment methods do you accept?", a: "UPI, credit/debit cards, cash, and online payments. Your convenience is our priority!" },
    ],
  },
  {
    category: "Events & Bulk Orders",
    icon: <Gift className="w-4 h-4" />,
    questions: [
      { q: "Can you cater my wedding or corporate event?", a: "We'd be honored! 👑 We specialize in stunning dessert tables, custom wedding cakes, and corporate gifting." },
      { q: "What bulk order options do you offer?", a: "Dessert platters, custom gift boxes, return gifts, and party favors—packages that make your event special." },
      { q: "Is there a discount for large orders?", a: "Yes! The larger the order, the sweeter the deal! Contact us for a personalized quote." },
    ],
  },
  {
    category: "General",
    icon: <Star className="w-4 h-4" />,
    questions: [
      { q: "What are your bakery hours?", a: "We're open 8 AM to 9 PM daily, including weekends and holidays! 😊" },
      { q: "Do you offer baking classes?", a: "Yes! Join our monthly baking workshops where we share family recipes and baking secrets." },
      { q: "Can I request a product not on your menu?", a: "We love creativity! If you have a special request, give us a call—let's bake something unique together!" },
    ],
  },
];

// ── FAQ Item ──────────────────────────────────────────────────
const FAQItem = ({ q, a, isOpen, onClick, index }) => (
  <motion.div
    layout
    className="rounded-2xl mb-3 overflow-hidden"
    style={{
      background: "var(--color-frosting)",
      border: `1.5px solid ${isOpen ? "var(--color-rose)" : "var(--color-cream-dk)"}`,
      boxShadow: isOpen ? "0 4px 16px rgba(128,26,53,0.10)" : "0 1px 4px rgba(128,26,53,0.05)",
      borderLeftWidth: "4px",
      borderLeftColor: isOpen ? "var(--color-burgundy)" : "var(--color-rose-lt)",
    }}
    whileHover={{ y: -1 }}
  >
    <button
      className="flex justify-between items-center w-full text-left p-4 focus:outline-none group"
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
          style={{
            background: isOpen ? "var(--color-burgundy)" : "var(--color-cream)",
            color: isOpen ? "#fff" : "var(--color-burgundy)",
          }}
        >
          {index + 1}
        </div>
        <span
          className="text-sm font-medium transition-colors duration-200"
          style={{ color: isOpen ? "var(--color-burgundy)" : "var(--color-espresso)" }}
        >
          {q}
        </span>
      </div>
      <div className="flex-shrink-0 ml-3">
        {isOpen
          ? <ChevronUp className="w-4 h-4" style={{ color: "var(--color-burgundy)" }} />
          : <ChevronDown className="w-4 h-4" style={{ color: "var(--color-rose)" }} />
        }
      </div>
    </button>

    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="px-4 pb-4 pt-1" style={{ borderTop: "1px solid var(--color-cream-dk)" }}>
            <div className="flex items-start gap-2 mt-2">
              <Star className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color: "var(--color-rose)" }} />
              <p className="text-xs leading-relaxed" style={{ color: "var(--color-espresso)", opacity: 0.8 }}>
                {a}
              </p>
            </div>
            {index % 2 === 0 && (
              <div className="mt-2 flex items-center gap-1 text-[10px]" style={{ color: "var(--color-rose)" }}>
                <Phone className="w-3 h-3" />
                <span>Need more details? Call us anytime!</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

// ── Main Component ────────────────────────────────────────────
const BakeryFAQ = () => {
  const [selectedCategory, setSelectedCategory] = useState(faqs[0].category);
  const [openIndex, setOpenIndex] = useState(0);

  const currentFAQ = faqs.find((f) => f.category === selectedCategory);

  return (
    <div className="relative overflow-hidden font-sans" style={{ background: "var(--color-cream)" }}>
      {/* Decorative blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-56 h-56 rounded-full blur-3xl opacity-20"
          style={{ background: "var(--color-rose)" }} />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full blur-3xl opacity-15"
          style={{ background: "var(--color-burgundy)" }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">

        {/* ── Header ── */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <Star className="w-4 h-4" style={{ color: "var(--color-burgundy)" }} />
            <h1
              className="text-2xl md:text-3xl font-light tracking-wide"
              style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}
            >
              Sweet Answers
            </h1>
            <Star className="w-4 h-4" style={{ color: "var(--color-burgundy)" }} />
          </div>
          <div className="section-divider" />
          <p className="text-xs mt-3 max-w-xl mx-auto" style={{ color: "var(--color-rose)" }}>
            Everything you need to know about our bakery, cakes, and sweet treats.
          </p>
        </motion.div>

        {/* ── Category tabs ── */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {faqs.map(({ category, icon }) => {
            const active = selectedCategory === category;
            return (
              <motion.button
                key={category}
                onClick={() => { setSelectedCategory(category); setOpenIndex(0); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-200"
                style={
                  active
                    ? { background: "var(--color-burgundy)", color: "#fff", boxShadow: "0 2px 8px rgba(128,26,53,0.25)" }
                    : {
                        background: "var(--color-frosting)",
                        color: "var(--color-burgundy)",
                        border: "1.5px solid var(--color-rose-lt)",
                      }
                }
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {icon}
                {category}
              </motion.button>
            );
          })}
        </div>

        {/* ── Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Questions column */}
          <motion.div
            layout
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className="p-1.5 rounded-full"
                style={{ background: "var(--color-cream-dk)" }}
              >
                {currentFAQ.icon}
              </div>
              <div>
                <h2 className="text-base font-semibold" style={{ color: "var(--color-burgundy)" }}>
                  {currentFAQ.category}
                </h2>
                <p className="text-[11px]" style={{ color: "var(--color-rose)" }}>
                  Select a question to reveal the answer
                </p>
              </div>
            </div>

            {currentFAQ.questions.map((item, idx) => (
              <FAQItem
                key={idx}
                q={item.q}
                a={item.a}
                isOpen={openIndex === idx}
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                index={idx}
              />
            ))}

            {/* Contact CTA */}
            <motion.div
              className="mt-6 p-4 rounded-2xl"
              style={{
                background: "var(--color-frosting)",
                border: "1.5px solid var(--color-rose-lt)",
                boxShadow: "0 2px 10px rgba(128,26,53,0.07)",
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--color-burgundy)" }}
                >
                  <Phone className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>
                    Still have questions?
                  </h3>
                  <p className="text-[11px]" style={{ color: "var(--color-rose)" }}>
                    Call us at <strong style={{ color: "var(--color-burgundy)" }}>+91 9440051099</strong>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual column */}
          <motion.div
            className="flex flex-col items-center justify-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <div className="relative w-full max-w-sm">
              {/* Glow */}
              <div
                className="absolute -inset-3 rounded-2xl blur-lg opacity-25"
                style={{ background: "linear-gradient(135deg, var(--color-burgundy), var(--color-rose))" }}
              />
              <motion.div
                className="relative rounded-2xl p-4 shadow-md"
                style={{
                  background: "var(--color-frosting)",
                  border: "1.5px solid var(--color-rose-lt)",
                }}
                whileHover={{ rotate: 1, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <img
                  src="/logoM.png"
                  alt="So Fresh Delights"
                  className="w-full rounded-xl object-cover shadow-sm"
                />
                {/* Hours badge */}
                <div
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap"
                  style={{
                    background: "var(--color-frosting)",
                    border: "1.5px solid var(--color-rose-lt)",
                  }}
                >
                  <Clock className="w-3 h-3" style={{ color: "var(--color-burgundy)" }} />
                  <span className="text-[10px] font-semibold" style={{ color: "var(--color-burgundy)" }}>
                    Fresh Daily • 8AM–9PM
                  </span>
                </div>
              </motion.div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-10">
                {[
                  { value: "500+", label: "Happy Customers", emoji: "😊" },
                  { value: "50+",  label: "Cake Designs",    emoji: "🎂" },
                  { value: "24/7", label: "Support",         emoji: "📞" },
                ].map((stat) => (
                  <motion.div
                    key={stat.value}
                    className="rounded-xl p-2 text-center shadow-sm"
                    style={{
                      background: "var(--color-frosting)",
                      border: "1px solid var(--color-cream-dk)",
                    }}
                    whileHover={{ y: -2 }}
                  >
                    <div className="text-sm font-bold" style={{ color: "var(--color-burgundy)" }}>
                      {stat.value}
                    </div>
                    <div className="text-[9px]" style={{ color: "var(--color-rose)" }}>{stat.label}</div>
                    <div className="text-xs mt-0.5">{stat.emoji}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          className="mt-12 text-center text-[10px]"
          style={{ color: "var(--color-rose)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Every treat is baked with ❤️ at{" "}
          <span className="font-semibold" style={{ color: "var(--color-burgundy)" }}>So Fresh Delights</span>{" "}
          • Since 2010
        </motion.div>
      </div>
    </div>
  );
};

export default BakeryFAQ;
