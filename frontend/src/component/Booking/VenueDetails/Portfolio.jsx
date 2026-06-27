import React, { useState } from "react";

const Portfolio = ({ photos = [], videos = [] }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [lightbox, setLightbox] = useState({ open: false, type: null, url: null, caption: null });

  // Combine all media for 'All' tab
  const allMedia = [
    ...photos.map((url, i) => ({ type: "image", url, caption: null })),
    ...videos.map((url, i) => ({ type: "video", url, caption: null })),
  ];

  const getMediaForTab = () => {
    if (activeTab === "all") return allMedia;
    if (activeTab === "photos") return allMedia.filter((m) => m.type === "image");
    if (activeTab === "videos") return allMedia.filter((m) => m.type === "video");
    return [];
  };

  const openLightbox = (media) => setLightbox({ open: true, ...media });
  const closeLightbox = () => setLightbox({ open: false, type: null, url: null, caption: null });

  return (
    <section className="pt-12 pb-8 lg:pt-16 lg:pb-12 bg-white">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold mb-6">Portfolio</h1>
        <div className="w-full flex flex-wrap justify-center -mx-4 mb-8">
          <div className="w-full px-4">
            <ul className="flex flex-wrap justify-center mb-6 space-x-1">
              <li className="mb-1">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`inline-block rounded-lg py-2 px-5 text-center text-base font-semibold transition md:py-3 lg:px-8 ${
                    activeTab === "all"
                      ? "bg-pink-600 text-white"
                      : "text-gray-700 hover:bg-pink-100 hover:text-pink-700"
                  }`}
                >
                  All
                </button>
              </li>
              <li className="mb-1">
                <button
                  onClick={() => setActiveTab("photos")}
                  className={`inline-block rounded-lg py-2 px-5 text-center text-base font-semibold transition md:py-3 lg:px-8 ${
                    activeTab === "photos"
                      ? "bg-pink-600 text-white"
                      : "text-gray-700 hover:bg-pink-100 hover:text-pink-700"
                  }`}
                >
                  Photos
                </button>
              </li>
              <li className="mb-1">
                <button
                  onClick={() => setActiveTab("videos")}
                  className={`inline-block rounded-lg py-2 px-5 text-center text-base font-semibold transition md:py-3 lg:px-8 ${
                    activeTab === "videos"
                      ? "bg-pink-600 text-white"
                      : "text-gray-700 hover:bg-pink-100 hover:text-pink-700"
                  }`}
                >
                  Videos
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {getMediaForTab().map((media, index) => (
            <div
              key={index}
              className="relative group cursor-pointer rounded-lg overflow-hidden shadow hover:shadow-lg transition"
              onClick={() => openLightbox(media)}
            >
              {media.type === "image" ? (
                <img
                  src={media.url}
                  alt="portfolio"
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div className="relative w-full h-64 bg-black flex items-center justify-center">
                  <video
                    src={media.url}
                    className="w-full h-full object-cover opacity-60"
                    preload="metadata"
                    onMouseOver={e => e.target.play()}
                    onMouseOut={e => e.target.pause()}
                    muted
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-16 h-16 text-white opacity-80" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              )}
              {media.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs p-2">{media.caption}</div>
              )}
            </div>
          ))}
        </div>
        {/* Lightbox Modal */}
        {lightbox.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80" onClick={closeLightbox}>
            <div className="relative max-w-3xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <button
                onClick={closeLightbox}
                className="absolute top-2 right-2 z-10 bg-white bg-opacity-80 rounded-full p-2 hover:bg-opacity-100"
            >
                <span className="text-xl">×</span>
            </button>
              {lightbox.type === "image" ? (
                <img src={lightbox.url} alt="portfolio large" className="w-full max-h-[80vh] object-contain rounded-lg" />
              ) : (
                <video src={lightbox.url} controls autoPlay className="w-full max-h-[80vh] rounded-lg bg-black" />
              )}
              {lightbox.caption && (
                <div className="mt-2 text-white text-center">{lightbox.caption}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Portfolio;
