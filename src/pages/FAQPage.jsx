import React, { useMemo, useState } from "react";
import { Search, ChevronDown, Phone, Globe } from "lucide-react";
import DividerFooter from "../components/DividerAndFooter";

const faqGroups = [
  { category: "General", items: [
    ["What is So Fresh Delights?", "So Fresh Delights is a home bakery offering freshly baked cakes, cupcakes, cookies, brownies, muffins, jar cakes, cake pops and handcrafted chocolates for celebrations."],
    ["Where is So Fresh Delights located?", "We are located in Yamnampet, Hyderabad, Telangana."],
    ["Do you have a physical bakery shop?", "We operate as a home bakery, preparing every order with freshness and personal attention."],
    ["What products do you offer?", "Customised cakes, cupcakes, muffins, brownies, cookies, jar cakes, cake pops, handmade chocolates and assorted chocolate collections."],
    ["Do you prepare cakes in advance?", "No. We prepare cakes after receiving your order rather than keeping ready-made cakes in stock."],
  ]},
  { category: "Orders & Booking", items: [
    ["How can I place an order?", "Place an order through the website or contact us through WhatsApp or Instagram."],
    ["How many days in advance should I place an order?", "We recommend 4–5 days in advance for customised cakes and special occasion orders."],
    ["Can I place an order on the same day?", "Same-day orders depend on availability and the production schedule. Please contact us on WhatsApp."],
    ["Do I need to pay an advance?", "Please contact us for advance payment and confirmation details."],
    ["Can I cancel or modify my order?", "Changes or cancellations depend on preparation status. Contact us as early as possible."],
  ]},
  { category: "Cakes & Customisation", items: [
    ["Do you make customised cakes?", "Yes. We create cakes based on your design, theme, flavour, colour and size."],
    ["Can I share a reference photo?", "Yes. You may share reference images from Pinterest or Instagram for inspiration."],
    ["Do you offer eggless cakes?", "Yes. Both egg and eggless cake options are available."],
    ["Can I customise the cake size and weight?", "Yes. Size and weight can be discussed according to servings and design requirements."],
    ["Can I order a photo cake?", "Photo cake availability depends on the requested design and materials."],
  ]},
  { category: "Ingredients & Quality", items: [
    ["Are your products freshly baked?", "Yes. Freshness is our priority and products are prepared after receiving orders."],
    ["Do you use preservatives?", "Please contact us for product-specific ingredient and preservative information."],
    ["Do your products contain nuts or dairy?", "Some products contain nuts or dairy. Please inform us about allergies before ordering."],
  ]},
  { category: "Delivery & Pickup", items: [
    ["Do you provide home delivery?", "Yes. Local delivery is available in Hyderabad, subject to location."],
    ["Can I collect my order?", "Pickup arrangements can be discussed during order confirmation."],
    ["Can I schedule delivery?", "Yes. Share your preferred time while placing the order, subject to availability."],
  ]},
  { category: "Pricing & Payment", items: [
    ["How much does a customised cake cost?", "Price depends on weight, flavour, design complexity, decorations and ingredients."],
    ["Do you accept online payments?", "Please contact us for currently available payment methods."],
    ["Do you offer bulk order discounts?", "Bulk and event orders are quoted individually according to quantity and requirements."],
  ]},
  { category: "Storage & Freshness", items: [
    ["How should I store my cake?", "Follow the storage instructions provided with your order. Refrigerate products when advised."],
    ["How long do cakes stay fresh?", "Freshness varies by cake type and ingredients. Follow product-specific consumption instructions."],
  ]},
  { category: "Events & Bulk Orders", items: [
    ["Do you accept corporate and bulk orders?", "Yes. We accept corporate events, parties, functions and gifting enquiries."],
    ["Can I order customised cupcakes for return gifts?", "Yes. Cupcakes can be customised for birthdays, parties and gifting."],
    ["Can you prepare a dessert box?", "Yes. We offer customised dessert combinations subject to availability."],
  ]},
];

const popularQuestions = [
  "Are your cakes freshly prepared?",
  "Do you accept customised cake orders?",
  "Do you offer eggless cakes?",
  "How early should I book?",
  "Do you offer home delivery?",
];

const FAQPage = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState(null);

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    return faqGroups.flatMap((group) =>
      group.items
        .filter(() => category === "All" || group.category === category)
        .filter(([question, answer]) => !term || `${question} ${answer}`.toLowerCase().includes(term))
        .map(([question, answer]) => ({ question, answer, category: group.category }))
    );
  }, [search, category]);

  return (
    <>
      <main className="w-full overflow-x-hidden" style={{ background: "var(--color-cream)" }}>
        <section className="border-b text-center px-5 py-12 md:py-16" style={{ background: "var(--color-frosting)", borderColor: "var(--color-cream-dk)" }}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] mb-3" style={{ color: "var(--color-rose)" }}>Frequently Asked Questions</p>
          <h1 className="text-3xl md:text-5xl font-light" style={{ fontFamily: "var(--font-serif)", color: "var(--color-burgundy)" }}>How can we help?</h1>
          <form onSubmit={(event) => event.preventDefault()} className="max-w-2xl mx-auto mt-8 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: "var(--color-rose)" }} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setOpenIndex(null); }} placeholder="Search for delivery, eggless cake, booking..." className="w-full h-14 rounded-lg pl-12 pr-5 text-sm outline-none" style={{ background: "var(--color-frosting)", border: "1px solid var(--color-rose-lt)", color: "var(--color-espresso)" }} />
          </form>
        </section>

        <section className="w-full border-y px-3 sm:px-5 py-4" style={{ background: "var(--color-frosting)", borderColor: "var(--color-cream-dk)" }}>
          <div className="flex gap-2 overflow-x-auto hide-scrollbar justify-center">
            {["All", ...faqGroups.map((group) => group.category)].map((name) => (
              <button key={name} type="button" onClick={() => { setCategory(name); setOpenIndex(null); }} className="shrink-0 px-4 py-2 rounded-full text-xs font-semibold" style={category === name ? { background: "var(--color-burgundy)", color: "#fff" } : { background: "var(--color-frosting)", color: "var(--color-burgundy)", border: "1px solid var(--color-rose-lt)" }}>{name}</button>
            ))}
          </div>
        </section>

        <section className="w-full px-5 sm:px-8 lg:px-12 pb-12 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
            <div>
              <div className="flex justify-between items-end mb-5">
                <div><p className="text-xs uppercase tracking-widest" style={{ color: "var(--color-rose)" }}>{search ? "Search results" : category}</p><h2 className="text-xl mt-1" style={{ color: "var(--color-burgundy)" }}>{results.length} answers found</h2></div>
                {(search || category !== "All") && <button type="button" onClick={() => { setSearch(""); setCategory("All"); setOpenIndex(null); }} className="text-xs font-semibold" style={{ color: "var(--color-burgundy)" }}>Clear filters</button>}
              </div>
              <div className="max-h-[62vh] overflow-y-auto pr-2 hide-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
                  {results.map((item, index) => {
                    const isOpen = openIndex === index;
                    return (
                      <div key={`${item.category}-${item.question}`} className="rounded-lg overflow-hidden" style={{ background: "var(--color-frosting)", border: `1px solid ${isOpen ? "var(--color-rose)" : "var(--color-cream-dk)"}` }}>
                        <button type="button" onClick={() => setOpenIndex(isOpen ? null : index)} className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"><div><p className="text-[10px] uppercase mb-1" style={{ color: "var(--color-rose)" }}>{item.category}</p><h3 className="text-sm font-semibold" style={{ color: "var(--color-burgundy)" }}>{item.question}</h3></div><ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} /></button>
                        {isOpen && <p className="px-5 pb-5 text-sm leading-7" style={{ color: "var(--color-espresso)", opacity: 0.78 }}>{item.answer}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <aside className="lg:sticky lg:top-32 space-y-4">
              <div className="rounded-lg p-5" style={{ background: "var(--color-frosting)", border: "1px solid var(--color-rose-lt)" }}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--color-rose)" }}>Popular questions</p>
                <div className="space-y-3">{popularQuestions.map((question) => <button key={question} type="button" onClick={() => setSearch(question)} className="block w-full text-left text-sm leading-6" style={{ color: "var(--color-burgundy)" }}>{question}</button>)}</div>
              </div>
              <div className="rounded-lg p-5 text-white" style={{ background: "var(--color-burgundy)" }}>
                <p className="text-sm font-semibold">Need personal help?</p>
                <a href="tel:+919440051099" className="mt-4 flex items-center gap-2 text-sm"><Phone className="w-4 h-4" /> +91 9440051099</a>
                <a href="https://www.sofreshdelights.com" target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-sm"><Globe className="w-4 h-4" /> sofreshdelights.com</a>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <DividerFooter />
    </>
  );
};

export default FAQPage;
