import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import cake from '../assets/icons/cake.jpg';
import choco from '../assets/icons/Choco_cake.jpg';
import cookies from '../assets/icons/coockies.jpg';
import cupcake from '../assets/icons/cupcake.jpg';
import deco from '../assets/icons/deco_cake.jpg';
import pastries from '../assets/icons/pastries.jpg';

const categories = [
  { name: 'Cakes',     image: cake     },
  { name: 'Chocolate', image: choco    },
  { name: 'Cookies',   image: cookies  },
  { name: 'Cupcake',   image: cupcake  },
  { name: 'Deco Cake', image: deco     },
  { name: 'Pastries',  image: pastries },
];

const CategoryBar = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(null);

  const handleCategoryClick = (name) => {
    setActiveCategory(name);
    navigate(`/category/${name.toLowerCase().replace(' ', '-')}`);
  };

  return (
    <div
      className="w-full sticky z-40 border-b top-[80px] sm:top-[100px] lg:top-[105px]"
      style={{
        backgroundColor: '#FDF8F0',   // ← warm cream background (matches image)
        borderColor: 'var(--color-cream-dk)',
        // boxShadow: '0 2px 8px rgba(128,26,53,0.07)',
      }}
    >
      <div className="max-w-6xl mx-auto px-2 md:px-4">
        <div className="grid grid-cols-6 gap-1 md:gap-3 py-2 md:py-3">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => handleCategoryClick(cat.name)}
                className="group flex flex-col md:flex-row items-center md:justify-center gap-1 md:gap-2 p-1 md:p-1.5 rounded-xl transition-all duration-200 focus:outline-none"
                style={{
                  background: isActive ? 'var(--color-cream)' : 'transparent',
                  border: isActive
                    ? '1.5px solid var(--color-rose-lt)'
                    : '1.5px solid transparent',
                }}
              >
                {/* Rounded box behind image with thin line + brand tint */}
                <div
                  className={`relative flex-shrink-0 overflow-hidden transition-all duration-200
                    w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14
                    rounded-xl md:rounded-2xl
                    p-1 md:p-1.5
                    group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}
                  style={{
                    backgroundColor: isActive
                      ? 'var(--color-rose-lt)'      /* stronger tint when active */
                      : 'var(--color-cream-dk)',    /* soft tint by default */

                    /* 👇 THIN LINE — same width both states so no size jump */
                    border: isActive
                      ? '1px solid var(--color-burgundy)'
                      : '1px solid var(--color-rose-lt)',

                    boxShadow: isActive
                      ? '0 3px 8px rgba(128,26,53,0.20)'
                      : '0 1px 4px rgba(128,26,53,0.08)',
                  }}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain rounded-lg md:rounded-xl"
                  />
                </div>

                {/* Label */}
                <span
                  className="text-[9px] sm:text-xs md:text-sm font-medium text-center md:text-left leading-tight transition-colors duration-200 w-full"
                  style={{
                    color: isActive
                      ? 'var(--color-burgundy)'
                      : 'var(--color-espresso)',
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;