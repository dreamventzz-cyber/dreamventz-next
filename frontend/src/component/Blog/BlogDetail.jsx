import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch blog by slug
   */
  const fetchBlog = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${slug}`,
      );

      if (!res.ok) {
        throw new Error("Blog not found");
      }
      const json = await res.json();
      setBlog(json.data);
      return json.data;
} catch (err) {
      console.error("Error fetching blog:", err);
      setError("Sorry, we couldn't load this blog post.");
      return null;
    }
  };

  /**
   * Fetch comments with votes
   */
  const fetchComments = async (blogId) => {
    // const res = await fetch(
    //   `http://localhost:8001/api/blogs/${blogId}/comments`
    // );
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogId}/comments`
    );
    const json = await res.json();
    setComments(json.data || []);
  };

  /**
   * Initial load
   */
  useEffect(() => {
    const load = async () => {
      try {
        const blogData = await fetchBlog();
        if (blogData?._id) {
          await fetchComments(blogData._id);
        }
        // SEO: Update meta tags dynamically
        if (blogData) {
          document.title = `${blogData.title} | DreamVentz Blog`;

          // Update or create meta description
          let metaDesc = document.querySelector('meta[name="description"]');
          if (!metaDesc) {
            metaDesc = document.createElement("meta");
            metaDesc.name = "description";
            document.head.appendChild(metaDesc);
          }
          metaDesc.content = blogData.excerpt || blogData.title;
        }
      } catch (err) {
        // Blog or comments load failed
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [slug]);

  /**
   * Submit comment
   */
  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    // const res = await fetch(
    //   `http://localhost:8001/api/blogs/${blog._id}/comments`,
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blog._id}/comments`
      , {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: newComment }),
      },
    );

    // 🔐 NOT LOGGED IN
    if (res.status === 401 || res.status === 403) {
      navigate("/userlogin", {
        state: { from: `/blogs/${slug}` },
      });
      return;
    }

    if (!res.ok) {
      return;
    }

    setNewComment("");
    fetchComments(blog._id);
  };

  /**
   * Vote handler
   */
  const voteOnComment = async (commentId, vote) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/comments/${commentId}/vote`
    , {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ vote }),
      },
    );

    // 🔐 NOT LOGGED IN
    if (res.status === 401 || res.status === 403) {
      navigate("/userlogin", {
        state: { from: `/blogs/${slug}` },
      });
      return;
    }

    if (!res.ok) {
      return;
    }

    fetchComments(blog._id);
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-2">
            Something went wrong
          </h1>
          <p className="text-gray-600">{error}</p>
          <a
            href="/blogs"
            className="mt-4 inline-block bg-[#0d6fb8] text-white px-6 py-3 rounded-lg"
          >
            Go Back to Blogs
          </a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-[#0d6fb8] border-t-transparent mb-4"></div>
          <p className="text-gray-600 font-medium text-lg">
            Loading article...
          </p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <div className="text-6xl mb-4">📝</div>
          <h1 className="text-3xl text-gray-800 font-bold mb-2">
            Article Not Found
          </h1>
          <p className="text-gray-500 mb-6">
            The article you're looking for doesn't exist or has been moved.
          </p>
          <a
            href="/blogs"
            className="inline-block bg-[#0d6fb8] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0a5a96] transition-all"
          >
            Browse All Articles
          </a>
        </div>
      </div>
    );
  }

  const publishDate = new Date(blog.createdAt || Date.now());
  const readingTime = Math.ceil(
    (blog.contentBlocks?.reduce((acc, block) => {
      if (block.type === "text" && block.text) {
        return acc + block.text.split(" ").length;
      }
      return acc;
    }, 0) || 400) / 200,
  );

  return (
    <article className="min-h-screen bg-white">
      {/* Breadcrumb Navigation - SEO */}
      <nav
        className="bg-gray-50 border-b border-gray-200"
        aria-label="Breadcrumb"
      >
        <div className="max-w-7xl mx-auto px-4 py-3">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <a href="/" className="hover:text-[#0d6fb8] transition-colors">
                Home
              </a>
            </li>
            <li className="text-gray-400">/</li>
            <li>
              <a
                href="/blogs"
                className="hover:text-[#0d6fb8] transition-colors"
              >
                Blog
              </a>
            </li>
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium truncate max-w-xs md:max-w-md">
              {blog.title}
            </li>
          </ol>
        </div>
      </nav>

      {/* Hero Section with Pink Background */}
      <header className="bg-[#0d6fb8] text-white py-16 md:py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            {blog.title}
          </h1>

          <p className="text-xl md:text-2xl text-white opacity-90 leading-relaxed mb-8">
            {blog.excerpt}
          </p>

          {/* Article Meta */}
          <div className="flex flex-wrap items-center gap-4 md:gap-6 text-white opacity-90">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">
                {blog.author?.name || "DreamVentz Team"}
              </span>
            </div>

            <div className="flex items-center gap-2">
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <time dateTime={publishDate.toISOString()}>
                {publishDate.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </div>

            <div className="flex items-center gap-2">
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
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{readingTime} min read</span>
            </div>

            <div className="flex items-center gap-2">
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
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span>{comments.length} Comments</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Main Article Content */}
          <main className="lg:col-span-8">
            <div className="bg-white mb-12">
              {/* Featured Image Placeholder */}
              {blog.featuredImage && (
                <div className="mb-10">
                  <img
                    src={blog.featuredImage}
                    alt={blog.title}
                    className="w-full h-64 md:h-96 object-cover rounded-xl shadow-lg"
                  />
                </div>
              )}

              {/* Article Body */}
              <div className="prose prose-lg max-w-none">
                {blog.contentBlocks?.map((block, index) => {
                  if (block.type === "text") {
                    return (
                      <p
                        key={index}
                        className="text-gray-800 leading-relaxed mb-6"
                      >
                        {block.text}
                      </p>
                    );
                  }

                  if (block.type === "image") {
                    return (
                      <figure key={index} className="my-8">
                        <img
                          src={block.imageUrl}
                          alt={block.caption || blog.title}
                          className="w-full rounded-xl shadow-md"
                        />
                        {block.caption && (
                          <figcaption className="text-sm text-gray-500 mt-2 text-center">
                            {block.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-gray-600 font-semibold">Tags:</span>
                    {blog.tags.map((tag, idx) => (
                      <a
                        key={idx}
                        href={`/blogs/tag/${tag}`}
                        className="inline-block bg-[#0d6fb8]/10 text-[#0d6fb8] px-4 py-2 rounded-full text-sm font-medium hover:bg-[#0d6fb8]/20 transition-colors"
                      >
                        #{tag}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Share */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <p className="text-gray-700 font-semibold mb-4">
                  Share this article:
                </p>
                <div className="flex flex-wrap gap-3">
                  <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    Facebook
                  </button>
                  <button className="flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg hover:bg-sky-600 transition-all text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                    </svg>
                    Twitter
                  </button>
                  <button className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    WhatsApp
                  </button>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white" id="comments">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {comments.length} Comment{comments.length !== 1 ? "s" : ""}
              </h2>

              {/* Add Comment Form */}
              <div className="mb-10 bg-[#0d6fb8]/5 rounded-xl p-6 border border-[#0d6fb8]/20">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Leave a Comment
                </h3>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full border-2 border-[#0d6fb8]/30 rounded-lg p-4 text-base focus:outline-none focus:border-[#0d6fb8] transition-all resize-none bg-white"
                  rows={4}
                  aria-label="Comment input"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className="mt-4 bg-[#0d6fb8] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0a5a96] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Post Comment
                </button>
              </div>

              {/* Comments List */}
              {comments.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <p className="text-gray-500">
                    No comments yet. Be the first to comment!
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {comments.map((comment) => (
                    <div
                      key={comment._id}
                      className="border border-gray-200 rounded-xl p-6 hover:border-[#0d6fb8]/30 hover:shadow-md transition-all"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#0d6fb8] to-[#c9a84c] flex items-center justify-center text-white font-bold shadow-md">
                          {(comment.user?.name || "A").charAt(0).toUpperCase()}
                        </div>

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h4 className="font-bold text-gray-900">
                              {comment.user?.name || "Anonymous"}
                            </h4>
                            <span className="text-xs text-gray-500">
                              {new Date(comment.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                },
                              )}
                            </span>
                          </div>

                          <p className="text-gray-700 leading-relaxed">
                            {comment.content}
                          </p>
                        </div>
                      </div>

                      {/* Voting */}
                      <div className="flex items-center gap-3 ml-16">
                        <button
                          onClick={() => voteOnComment(comment._id, 1)}
                          className="flex items-center gap-2 text-sm font-medium text-green-600 hover:bg-green-50 px-3 py-2 rounded-lg transition-all"
                        >
                          <span>▲</span>
                          <span>{comment.upvotes}</span>
                        </button>

                        <button
                          onClick={() => voteOnComment(comment._id, -1)}
                          className="flex items-center gap-2 text-sm font-medium text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-all"
                        >
                          <span>▼</span>
                          <span>{comment.downvotes}</span>
                        </button>

                        <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                          <span className="text-xs font-semibold text-gray-600">
                            Score:
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            {comment.score}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-8 space-y-6">
              {/* About Author */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4">
                  About the Author
                </h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0d6fb8] to-[#c9a84c] flex items-center justify-center text-white font-bold text-xl">
                    {(blog.author?.name || "D").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">
                      {blog.author?.name || "DreamVentz Team"}
                    </p>
                    <p className="text-sm text-gray-600">Wedding Expert</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  {blog.author?.bio ||
                    "Passionate about creating memorable wedding experiences."}
                </p>
              </div>

              {/* Related Articles */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4">
                  Related Articles
                </h3>
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <a key={item} href="#" className="block group">
                      <div className="flex gap-3">
                        <div className="w-20 h-20 bg-[#0d6fb8]/10 rounded-lg flex-shrink-0"></div>
                        <div>
                          <h4 className="font-semibold text-sm text-gray-900 group-hover:text-[#0d6fb8] transition-colors line-clamp-2">
                            Related Article Title Here
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">
                            5 min read
                          </p>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
};

export default BlogDetail;
