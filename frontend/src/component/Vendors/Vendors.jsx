import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ImageWithFallback from "../common/ImageWithFallback";

// Static data — defined outside component to avoid re-creation on each render
const categories = [
  {
    name: "Photographer 📸",
    link: "photographer",
    img: "https://cdn.pixabay.com/photo/2016/11/29/04/54/photographer-1867417_1280.jpg",
    description: "Capture timeless memories with professional photographers.",
  },
  {
    name: "Mehndi Artist 🌿",
    link: "mehndi",
    img: "https://cdn.pixabay.com/photo/2017/10/08/16/06/mehndi-2830425_1280.jpg",
    description: "Add elegance with intricate Mehndi designs.",
  },
  {
    name: "Make-Up Artist 💄",
    link: "makeup",
    img: "https://cdn.pixabay.com/photo/2017/05/31/22/49/makeup-2361910_1280.jpg",
    description: "Look radiant with expert makeup artists.",
  },
  {
    name: "Caterers 🍲",
    link: "caterers",
    img: "https://cdn.pixabay.com/photo/2014/04/05/11/27/buffet-315691_960_720.jpg",
    description: "Delight guests with the best cuisines.",
  },
  {
    name: "DJ/Bands 🎶",
    link: "dj",
    img: "https://cdn.pixabay.com/photo/2016/11/22/19/15/hand-1850120_960_720.jpg",
    description: "Set the vibe with lively DJs and bands.",
  },
  {
    name: "Decorators ✨",
    link: "decorators",
    img: "https://cdn.pixabay.com/photo/2016/11/23/17/56/beach-1854076_1280.jpg",
    description: "Create stunning venues with expert decorators.",
  },
  {
    name: "Artists 🎤",
    link: "artists",
    img: "https://cdn.pixabay.com/photo/2019/01/20/05/30/guitar-3943201_1280.jpg",
    description: "Live performers who enhance events with stage performances.",
  },
  {
    name: "Invites & Gifts 🎁",
    link: "invite",
    img: "https://cdn.pixabay.com/photo/2017/08/06/07/16/wedding-2589803_640.jpg",
    description: "Share joy with beautiful invites and gifts.",
  },
];

const Vendors = () => {
  const navigate = useNavigate();

  // Scroll to top on component mount
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  // 1. RESTORED MISSING FUNCTION
  const handleNavigation = (link) => {
    navigate(`/vendors/${link}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategoryClick = (category) => {
    // 🔹 Fire GA event
    if (window.gtag) {
      window.gtag("event", "category_click", {
        category_name: category.name,
        category_link: category.link,
      });
    }

    // 🔹 Existing navigation (Now defined!)
    handleNavigation(category.link);
  };

  return (
    <div className="mx-8">
      <h1 className="font-serif text-4xl text-center text-[#001B44] dark:text-white mt-10">
        Vendor Categories
      </h1>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6 my-8">
        {categories.map((category) => (
          <div
            key={category.link}
            className="max-w-sm bg-white border border-gray-200 rounded-lg shadow-lg hover:scale-105 transition-transform duration-300 dark:bg-gray-800 dark:border-gray-700 cursor-pointer"
            onClick={() => handleCategoryClick(category)}
          >
            <ImageWithFallback
              className="rounded-t-lg w-full h-54 object-cover"
              src={category.img}
              alt={category.name}
              fallbackSrc={`https://via.placeholder.com/400x300?text=${encodeURIComponent(
                category.name
              )}`}
              loading="lazy"
            />

            <div className="p-5">
              <h5 className="mb-2 text-2xl font-bold tracking-tight text-[#001B44] hover:text-[#0B71B9] transition dark:text-white">
                {category.name}
              </h5>
              <p className="text-sm text-[#001B44]/80 italic dark:text-white/80">
                {category.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Vendors;
