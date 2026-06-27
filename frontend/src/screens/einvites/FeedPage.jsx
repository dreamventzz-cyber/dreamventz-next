import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useEInvitesFeed from '../../hooks/useEInvitesFeed';
import { useEInvites } from '../../context/EInvitesContext';
import FilterBar from '../../components/einvites/FilterBar';
import PostCard from '../../components/einvites/PostCard';
import SkeletonCard from '../../components/einvites/SkeletonCard';
import CommentDrawer from '../../components/einvites/CommentDrawer';
import VendorApplicationModal from '../../components/einvites/VendorApplicationModal';

export default function FeedPage() {
  const { posts, loading, error, hasMore, loadMore, applyFilters } = useEInvitesFeed();
  const { currentUser } = useEInvites();
  const navigate = useNavigate();

  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [activePostId, setActivePostId] = useState(null);
  const [appModalOpen, setAppModalOpen] = useState(false);

  const handleActionClick = (postId, actionType = 'comment') => {
    setActivePostId(postId);
    if (actionType === 'apply') setAppModalOpen(true);
    else setCommentDrawerOpen(true);
  };

  const isVendor = currentUser?.role === 'vendor';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* Top Banner (Vendor Mode) */}
      {isVendor && (
        <div className="bg-[#0B71B9]/10 border-b border-[#0B71B9]/20 text-[#0B71B9] text-sm font-bold py-2.5 px-4 text-center sticky top-0 z-50 backdrop-blur-md">
          Professional Discovery Mode — You are viewing events looking for vendors like you.
        </div>
      )}

      {/* Main Header */}
      <div className="bg-white border-b border-gray-200 pt-24 pb-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-[#001B44] tracking-tight">
              Event Connect
            </h1>
            <p className="text-[#6B7280] mt-2 text-lg font-medium max-w-xl">
              The professional marketplace connecting premium events with verified service providers.
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            {currentUser && (
              <button
                onClick={() => navigate('/e-invites/chat')}
                className="bg-white text-[#001B44] border-2 border-[#001B44] font-bold px-8 py-3.5 rounded-lg hover:bg-gray-50 transition-all text-sm flex items-center gap-2"
              >
                <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                My Chats
              </button>
            )}
            {currentUser ? (
              !isVendor && (
                <button
                  onClick={() => navigate('/e-invites/create')}
                  className="bg-[#001B44] text-white font-bold px-8 py-3.5 rounded-lg hover:bg-[#0B71B9] hover:shadow-lg transition-all text-sm flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  Post an Event
                </button>
              )
            ) : (
              <div className="flex gap-4">
                <button 
                  onClick={() => navigate('/userlogin')} 
                  className="bg-[#001B44] text-white font-bold px-8 py-3.5 rounded-lg hover:bg-[#0B71B9] transition-all text-sm"
                >
                  Host Login
                </button>
                <button 
                  onClick={() => navigate('/vendor-registration')} 
                  className="bg-white text-[#001B44] border-2 border-[#001B44] font-bold px-8 py-3.5 rounded-lg hover:bg-[#F8FAFC] transition-all text-sm"
                >
                  Join as Vendor
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b border-gray-100 py-6 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-start gap-12">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#001B44] leading-none mb-1">{posts.length}+</span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Events</span>
          </div>
          <div className="w-px h-10 bg-gray-100 hidden sm:block" />
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#001B44] leading-none mb-1">500+</span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Verified Vendors</span>
          </div>
          <div className="w-px h-10 bg-gray-100 hidden sm:block" />
          <div className="flex flex-col hidden sm:flex">
            <span className="text-2xl font-bold text-[#001B44] leading-none mb-1">24h</span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Avg Response</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <FilterBar onFilterChange={applyFilters} />

        {/* Feed Container */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6 font-semibold shadow-sm text-center">
              Failed to load posts: {error}
            </div>
          )}

          {posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              onCommentClick={handleActionClick}
            />
          ))}

          {loading && (
            <div className="space-y-6">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {!loading && posts.length === 0 && (
            <div className="text-center py-24 bg-white rounded-xl border border-gray-200 shadow-sm px-6">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#001B44] mb-3">No Opportunities Found</h3>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto font-medium">
                {currentUser
                  ? 'There are currently no active event posts matching your criteria.'
                  : 'Establish your presence by signing in to create the first professional event post.'}
              </p>
              {currentUser && !isVendor && (
                <button
                  onClick={() => navigate('/e-invites/create')}
                  className="bg-[#001B44] text-white px-10 py-3.5 rounded-lg font-bold hover:bg-[#0B71B9] transition-all shadow-sm"
                >
                  Create New Listing
                </button>
              )}
            </div>
          )}

          {!loading && hasMore && posts.length > 0 && (
            <div className="text-center py-10">
              <button
                onClick={loadMore}
                className="bg-white text-[#001B44] border border-gray-200 hover:border-[#001B44] font-bold py-3.5 px-12 rounded-lg transition-all shadow-sm flex items-center gap-2 mx-auto"
              >
                Show More Results
              </button>
            </div>
          )}

          {!loading && !hasMore && posts.length > 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center gap-2 text-gray-400 font-bold text-xs uppercase tracking-widest px-4 py-2 border border-gray-100 rounded-full">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
                End of Results
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button (Mobile Only) */}
      {currentUser && !isVendor && (
        <button
          onClick={() => navigate('/e-invites/create')}
          className="fixed bottom-8 right-8 md:hidden w-14 h-14 bg-[#001B44] text-white rounded-full flex items-center justify-center shadow-xl hover:bg-[#0B71B9] transition-all z-40"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}

      <CommentDrawer
        postId={activePostId}
        isOpen={commentDrawerOpen}
        onClose={() => setCommentDrawerOpen(false)}
      />

      <VendorApplicationModal
        postId={activePostId}
        isOpen={appModalOpen}
        onClose={() => setAppModalOpen(false)}
      />
    </div>
  );
}