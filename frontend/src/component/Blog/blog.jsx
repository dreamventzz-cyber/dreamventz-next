import React, { useEffect, useState } from "react";
import MagicBento from "./MagicBento";

const Blog = () => {
  const [blogData, setBlogData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        // ✅ correct API endpoint
        // const res = await fetch("http://localhost:8001/api/blogs");
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`);

        if (!res.ok) {
          throw new Error("Failed to fetch blogs");
        }

        const response = await res.json();

        // ✅ extract actual blog array
        const blogs = response.data || [];

        const formattedBlogs = blogs.map((blog) => ({
          to: `/blogs/${blog.slug}`,
          imgSrc: blog.featuredImage || "", // fallback to avoid crashes
          alt: blog.title,
          title: blog.title,
          description: blog.excerpt,
        }));

        setBlogData(formattedBlogs);
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) return null;

  return (
    <div className="container mx-auto my-6 sm:my-10 px-2 sm:px-10">
      <h2 className="font-serif text-2xl sm:text-3xl lg:text-5xl text-center font-bold text-[#0d6fb8] mb-6 sm:mb-8">
        Trending Blogs
      </h2>

      <MagicBento
        blogData={blogData}
        enableStars={true}
        spotlightRadius={300}
        enableTilt={true}
        enableMagnetism={true}
        clickEffect={true}
        enableBorderGlow={true}
        enableSpotlight={true}
        particleCount={6}
        glowColor="201, 168, 76"
      />
    </div>
  );
};

export default Blog;
