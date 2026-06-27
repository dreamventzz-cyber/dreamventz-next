import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";

// Static carousel data — defined outside component to avoid re-creation on each render
const carouselItems = [
  {
    title: "Plan Your Dream Wedding",
    description: "From venues to vendors, we've got it all in one place.",
  },
  {
    title: "Bridal Makeup & Hair Ideas",
    description: "Trendy bridal looks to inspire your special day.",
  },
  {
    title: "Eco-Friendly Weddings",
    description: "Celebrate love & sustainability with these ideas.",
  },
  {
    title: "Stunning Wedding Venues",
    description: "Discover breathtaking locations for your big day.",
  },
  {
    title: "Perfect Floral Arrangements",
    description: "Beautiful bouquets and decorations for every style.",
  },
  {
    title: "Capturing Love Stories",
    description: "Photography tips and ideas for timeless memories.",
  },
];

// BlogCard Component
const BlogCard = ({ to, imgSrc, alt, title, description }) => (
  <div className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
    <NavLink to={to}>
      <div className="h-64 overflow-hidden">
        <img
          src={imgSrc}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-[#0d6fb8]">
          {title}
        </h3>
        <p className="text-sm text-gray-600 mt-2 line-clamp-3">
          {description}
        </p>
        <button className="mt-4 text-[#c9a84c] hover:underline text-sm">
          Read More →
        </button>
      </div>
    </NavLink>
  </div>
);

const BlogSection = () => {
  const [blogData, setBlogData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [carouselImages, setCarouselImages] = useState([]);

  // Smooth scroll to blogs section
  const scrollToBlogs = (e) => {
    e.preventDefault();
    const blogsSection = document.getElementById("blogs-section");
    if (blogsSection) {
      blogsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Fetch Unsplash images for carousel
 useEffect(() => {
  const images = [
    "/plan-wedding-blogs.jpg",
    "/bridal-blogs.jpg",
    "/ecofriendly-blogs.jpg",
    "/wedding-blogs.jpg",
    "/floral-blogs.jpg",
    "/love-blogs.jpg"
  ];

  setCarouselImages(images);
}, []);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`);
        const response = await res.json();

        const blogs = response?.data || response || [];

        const formattedBlogs = blogs.map((blog) => ({
          to: `/blogs/${blog.slug}`,
          imgSrc: blog.featuredImage || "",
          alt: blog.title,
          title: blog.title,
          description: blog.excerpt,
        }));

        setBlogData(formattedBlogs);
      } catch (error) {
        console.error("Blog fetch failed:", error);
        setBlogData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white pb-16">
      {/* Enhanced Carousel Section */}
      <div className="relative overflow-hidden">
        <Carousel
          showThumbs={false}
          autoPlay
          infiniteLoop
          showStatus={false}
          interval={60000} // 1 minute = 60000ms
          transitionTime={800}
          showIndicators={true}
          renderIndicator={(onClickHandler, isSelected, index, label) => {
            const defStyle = {
              marginLeft: 8,
              marginRight: 8,
              width: 12,
              height: 12,
              borderRadius: "50%",
              display: "inline-block",
              cursor: "pointer",
              backgroundColor: isSelected ? "#0d6fb8" : "rgba(255, 255, 255, 0.5)",
              border: isSelected ? "2px solid #c9a84c" : "2px solid transparent",
              transition: "all 0.3s ease",
            };
            return (
              <span
                style={defStyle}
                onClick={onClickHandler}
                onKeyDown={onClickHandler}
                key={index}
                role="button"
                tabIndex={0}
                aria-label={`${label} ${index + 1}`}
              />
            );
          }}
          className="carousel-container"
        >
          {carouselItems.map((item, index) => (
            <div key={index} className="relative h-[500px] md:h-[600px]">
              {/* Image with overlay gradient */}
              <div className="absolute inset-0">
                <img
                  src={carouselImages[index] || `https://images.unsplash.com/photo-1519741497674-611481863552?w=1200`}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/20" />
              </div>

              {/* Content overlay */}
              <div className="absolute inset-0 flex flex-col justify-center items-center text-white px-6 text-center z-10">
                <div className="max-w-4xl animate-fade-in">
                  <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 drop-shadow-lg leading-tight">
                    {item.title}
                  </h2>
                  <p className="text-lg sm:text-xl md:text-2xl mt-4 mb-8 drop-shadow-md font-light tracking-wide">
                    {item.description}
                  </p>
                  <a
                    href="#blogs-section"
                    onClick={scrollToBlogs}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0d6fb8] to-[#0a5a96] text-white px-8 py-3 rounded-full font-semibold hover:from-[#c9a84c] hover:to-[#a8893a] transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl"
                  >
                    <span>Explore</span>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-10 left-10 w-20 h-20 border-4 border-white/30 rounded-full hidden md:block" />
              <div className="absolute bottom-10 right-10 w-32 h-32 border-4 border-white/20 rounded-full hidden md:block" />
            </div>
          ))}
        </Carousel>
      </div>

      {/* Blog Cards Section */}
      <div id="blogs-section" className="text-center mt-20 mb-12 px-4 scroll-mt-20">
        <h2 className="text-4xl md:text-5xl font-bold text-[#0d6fb8] mb-4">
          Latest Blogs
        </h2>
        <p className="text-gray-600 text-lg mt-3 max-w-2xl mx-auto">
          Explore trends, ideas, and inspiration to plan your perfect celebration.
        </p>
        <div className="w-24 h-1 bg-gradient-to-r from-[#0d6fb8] to-[#c9a84c] mx-auto mt-6 rounded-full" />
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-[#0d6fb8] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 mt-4 text-lg">Loading blogs...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-6 lg:px-20">
          {blogData.map((blog, index) => (
            <BlogCard key={index} {...blog} />
          ))}
        </div>
      )}

      {/* Wedding Vision Section */}
      <div className="mt-24 px-6 lg:px-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="relative w-full h-[300px] rounded-xl overflow-hidden shadow-lg bg-gray-200" />

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-2xl font-bold text-[#0d6fb8] mb-4">
              Define Your Wedding Vision
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Your wedding should reflect your unique story. Pick from styles like:
            </p>
            <ul className="list-disc ml-5 mt-2 space-y-1 text-sm text-gray-600">
              <li><strong>Rustic:</strong> Wooden décor, wildflowers, open-air.</li>
              <li><strong>Elegant:</strong> Chandeliers, soft tones, grandeur.</li>
              <li><strong>Modern:</strong> Minimalistic, geometric, sleek design.</li>
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .carousel-container .carousel .slider-wrapper {
          border-radius: 0;
        }

        .carousel-container .control-dots {
          bottom: 30px;
        }
      `}</style>
    </div>
  );
};

export default BlogSection;