import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { useEInvites } from '../../context/EInvitesContext';
import { toast } from 'react-hot-toast';

const BADGE_STYLES = {
  wedding: 'bg-rose-50 text-rose-700 border-rose-200',
  birthday: 'bg-amber-50 text-amber-700 border-amber-200',
  corporate: 'bg-blue-50 text-blue-700 border-blue-200',
  engagement: 'bg-purple-50 text-purple-700 border-purple-200',
  baby_shower: 'bg-pink-50 text-pink-700 border-pink-200',
  festival: 'bg-orange-50 text-orange-700 border-orange-200',
  other: 'bg-gray-50 text-gray-700 border-gray-200',
};

const formatBudget = (n) => {
  if (!n && n !== 0) return '0';
  if (n >= 100000) return `${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return String(n);
};

const getDaysUntil = (date) => {
  if (!date) return null;
  const diff = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return null;
  if (diff === 0) return { label: 'Today', color: 'bg-red-50 text-red-700 border-red-100' };
  if (diff <= 7) return { label: `${diff} days`, color: 'bg-amber-50 text-amber-700 border-amber-100' };
  return { label: `${diff} days`, color: 'bg-gray-50 text-gray-600 border-gray-100' };
};

const getImageSrc = (imgPath) => {
  if (!imgPath) return null;
  if (imgPath.startsWith('http')) return imgPath;
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001').replace(/\/$/, '');
  const p = imgPath.startsWith('/') ? imgPath : '/' + imgPath;
  return `${base}${p}`;
};

export default function PostCard({ post, onCommentClick }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const { currentUser } = useEInvites();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser && post.likes) {
      const uid = String(currentUser._id || currentUser.id || '');
      setLiked(post.likes.some(id => String(id) === uid));
    }
  }, [currentUser, post.likes]);

  // Reset image state when index changes
  useEffect(() => {
    setImgError(false);
    setImgLoaded(false);
  }, [imgIdx]);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!currentUser) return toast.error('Please login to like posts');
    const prev = { liked, likeCount };
    setLiked(l => !l);
    setLikeCount(c => liked ? c - 1 : c + 1);
    try {
      await axiosInstance.post(`/api/einvites/posts/${post._id}/like`);
    } catch {
      setLiked(prev.liked);
      setLikeCount(prev.likeCount);
    }
  };

  const handleMessage = async (e) => {
    e.stopPropagation();
    if (!currentUser) return toast.error('Please login to message');
    try {
      const recipientId = post.userId?._id || post.userId;
      const res = await axiosInstance.post('/api/einvites/chats', { participantId: recipientId });
      navigate(`/e-invites/chat/${res.data.data._id}`);
    } catch {
      toast.error('Could not start chat');
    }
  };

  const handleShare = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/e-invites/post/${post._id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const postOwnerId = String(post.userId?._id || post.userId || '');
  const currentUserId = String(currentUser?._id || currentUser?.id || '');
  const isOwner = !!(currentUserId && postOwnerId && currentUserId === postOwnerId);
  const countdown = getDaysUntil(post.date);
  const eventType = post.eventType || 'other';
  const displayType = eventType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const validImages = (post.images || []).filter(Boolean);
  const currentImg = validImages[imgIdx];
  const imgSrc = getImageSrc(currentImg);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md duration-200">

      {/* Urgent Badge */}
      {post.isUrgent && (
        <div className="bg-amber-600 text-white text-[11px] font-bold px-5 py-2 uppercase tracking-wider">
          Urgent Attention Required
        </div>
      )}

      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-gray-50">
        <div
          className="flex items-center gap-4 cursor-pointer"
          onClick={() => navigate(`/e-invites/post/${post._id}`)}
        >
          <div className="w-12 h-12 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {(post.userId?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-[#001B44] text-base">
                {post.userId?.name || 'Anonymous'}
              </h3>
              {isOwner && (
                <span className="border border-gray-200 text-gray-400 text-[10px] px-2 py-0.5 rounded font-semibold tracking-wider">
                  YOUR POST
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {post.createdAt
                ? new Date(post.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {countdown && (
            <span className={`text-[11px] font-bold px-3 py-1 rounded border uppercase tracking-wide ${countdown.color}`}>
              {countdown.label}
            </span>
          )}
          <span className={`text-[11px] font-bold px-3 py-1 rounded border uppercase tracking-wide ${BADGE_STYLES[eventType] || BADGE_STYLES.other}`}>
            {displayType}
          </span>
        </div>
      </div>

      {/* Description */}
      <div
        className="px-6 pt-4 pb-3 cursor-pointer"
        onClick={() => navigate(`/e-invites/post/${post._id}`)}
      >
        <p className="text-[#374151] text-[15px] leading-relaxed">
          {showFullDesc || (post.description || '').length <= 180
            ? post.description
            : `${post.description.substring(0, 180)}...`}
          {(post.description || '').length > 180 && (
            <button
              onClick={e => { e.stopPropagation(); setShowFullDesc(s => !s); }}
              className="text-[#0B71B9] font-bold ml-1 hover:underline text-sm"
            >
              {showFullDesc ? 'Show less' : 'Read more'}
            </button>
          )}
        </p>
      </div>

      {/* Info Pills */}
      <div className="px-6 pb-4 flex flex-wrap gap-4">
        {post.location?.address && (
          <div className="flex items-center gap-1.5 text-gray-500">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-xs font-medium">{post.location.address}</span>
          </div>
        )}
        {post.date && (
          <div className="flex items-center gap-1.5 text-gray-500">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs font-medium">
              {new Date(post.date).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}
            </span>
          </div>
        )}
        {(post.budget?.min || post.budget?.max) && (
          <div className="flex items-center gap-1.5 text-[#059669]">
            <svg className="w-4 h-4 text-[#059669] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs font-bold">
              ₹{formatBudget(post.budget?.min)} – ₹{formatBudget(post.budget?.max)}
            </span>
          </div>
        )}
        {post.viewCount > 0 && (
          <div className="flex items-center gap-1.5 text-gray-400">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="text-xs font-medium">{post.viewCount} views</span>
          </div>
        )}
      </div>

      {/* Vendors Needed */}
      {post.vendorsNeeded && post.vendorsNeeded.length > 0 && (
        <div className="px-6 pb-5 flex flex-wrap gap-2 items-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-1">
            Needs:
          </span>
          {post.vendorsNeeded.map(v => (
            <span
              key={v}
              className="bg-[#001B44]/5 text-[#001B44] text-[11px] px-2.5 py-1 rounded font-semibold border border-[#001B44]/10"
            >
              {v}
            </span>
          ))}
        </div>
      )}

      {/* Image Section */}
      {validImages.length > 0 && (
        <div
          className="relative w-full bg-gray-100 border-y border-gray-100 overflow-hidden"
          style={{ height: '320px' }}
        >
          {/* Loading shimmer */}
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 bg-gray-100 animate-pulse" />
          )}

          {!imgError && imgSrc && (
            <img
              key={`img-${post._id}-${imgIdx}`}
              src={imgSrc}
              alt="Event"
              className={`w-full h-full object-cover cursor-pointer transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              onClick={() => navigate(`/e-invites/post/${post._id}`)}
              onLoad={() => {
                console.log('Image loaded OK:', imgSrc);
                setImgLoaded(true);
              }}
              onError={(e) => {
                console.error('Image failed to load:', imgSrc);
                setImgError(true);
                setImgLoaded(false);
              }}
            />
          )}

          {imgError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 text-gray-400">
              <svg className="w-12 h-12 mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm font-medium text-gray-400">Image unavailable</p>
              <p className="text-[10px] text-gray-300 mt-1 px-8 text-center break-all">{imgSrc}</p>
            </div>
          )}

          {validImages.length > 1 && (
            <>
              <button
                onClick={e => {
                  e.stopPropagation();
                  setImgIdx(i => Math.max(0, i - 1));
                }}
                disabled={imgIdx === 0}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white text-[#001B44] rounded-lg p-2 disabled:opacity-0 hover:bg-gray-50 transition-all shadow border border-gray-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={e => {
                  e.stopPropagation();
                  setImgIdx(i => Math.min(validImages.length - 1, i + 1));
                }}
                disabled={imgIdx === validImages.length - 1}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white text-[#001B44] rounded-lg p-2 disabled:opacity-0 hover:bg-gray-50 transition-all shadow border border-gray-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* Dot indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {validImages.map((_, i) => (
                  <button
                    key={i}
                    onClick={e => { e.stopPropagation(); setImgIdx(i); }}
                    className={`rounded-full transition-all ${i === imgIdx ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/75'}`}
                  />
                ))}
              </div>

              <div className="absolute top-3 right-3 bg-black/60 text-white text-[11px] px-2.5 py-1 rounded font-bold">
                {imgIdx + 1} / {validImages.length}
              </div>
            </>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all border ${
              liked
                ? 'text-[#DC2626] bg-red-50 border-red-100'
                : 'text-[#6B7280] border-transparent hover:bg-gray-50 hover:border-gray-200'
            }`}
          >
            <svg
              className={`w-5 h-5 ${liked ? 'fill-current' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>{likeCount > 0 ? likeCount : 'Like'}</span>
          </button>

          {/* Comment */}
          <button
            onClick={e => { e.stopPropagation(); onCommentClick && onCommentClick(post._id); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#6B7280] hover:bg-gray-50 hover:text-[#001B44] border border-transparent hover:border-gray-200 font-semibold text-sm transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>Comment</span>
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#6B7280] hover:bg-gray-50 hover:text-[#001B44] border border-transparent hover:border-gray-200 font-semibold text-sm transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Message button for non-owners */}
          {!isOwner && currentUser && (
            <button
              onClick={handleMessage}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#0B71B9] border border-[#0B71B9]/30 hover:bg-[#0B71B9]/5 font-semibold text-sm transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="hidden sm:inline">Message</span>
            </button>
          )}

          {/* Show Interest button */}
          {!isOwner && currentUser && (
            <button
              onClick={e => {
                e.stopPropagation();
                onCommentClick && onCommentClick(post._id, 'apply');
              }}
              className="bg-[#001B44] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-[#0B71B9] transition-all"
            >
              Show Interest
            </button>
          )}

          {/* Login prompt for guests */}
          {!currentUser && (
            <button
              onClick={() => navigate('/userlogin')}
              className="bg-[#001B44] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-[#0B71B9] transition-all"
            >
              Login to Apply
            </button>
          )}
        </div>
      </div>
    </div>
  );
}