import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { useEInvites } from '../../context/EInvitesContext';
import ApplicationCard from '../../components/einvites/ApplicationCard';
import CommentDrawer from '../../components/einvites/CommentDrawer';
import VendorApplicationModal from '../../components/einvites/VendorApplicationModal';
import { toast } from 'react-hot-toast';

const BADGE_STYLES = { 
  wedding: 'bg-blue-50 text-blue-700 border-blue-100', 
  birthday: 'bg-blue-50 text-blue-700 border-blue-100', 
  corporate: 'bg-blue-50 text-blue-700 border-blue-100', 
  engagement: 'bg-blue-50 text-blue-700 border-blue-100', 
  baby_shower: 'bg-blue-50 text-blue-700 border-blue-100', 
  festival: 'bg-blue-50 text-blue-700 border-blue-100', 
  other: 'bg-gray-50 text-gray-700 border-gray-200' 
};

const getImageSrc = (imgPath) => {
  if (!imgPath) return null;
  if (imgPath.startsWith('http')) return imgPath;
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001').replace(/\/$/, '');
  return `${base}${imgPath.startsWith('/') ? imgPath : '/' + imgPath}`;
};

const formatBudget = (n) => n ? Number(n).toLocaleString('en-IN') : '0';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useEInvites();

  const [post, setPost] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [similarPosts, setSimilarPosts] = useState([]);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('applications');

  useEffect(() => {
    let isMounted = true;
    const fetch = async () => {
      setLoading(true);
      try {
        const r = await axiosInstance.get(`/api/einvites/posts/${id}`);
        const p = r.data?.data;
        if (!isMounted) return;
        setPost(p);
        setLikeCount(p.likes?.length || 0);
        const uid = String(currentUser?._id || currentUser?.id || '');
        if (uid) setLiked(p.likes?.some(l => String(l) === uid) || false);

        try {
          const sim = await axiosInstance.get(`/api/einvites/posts?type=${p.eventType}&limit=4`);
          if (isMounted) setSimilarPosts((sim.data?.data || []).filter(x => x._id !== id).slice(0, 3));
        } catch {}

        const ownerId = String(p.userId?._id || p.userId || '');
        if (currentUser && uid && ownerId && uid === ownerId) {
          try {
            const apps = await axiosInstance.get(`/api/einvites/posts/${id}/applications`);
            if (isMounted) setApplications(apps.data?.data || []);
          } catch {}
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    if (id) fetch();
    return () => { isMounted = false; };
  }, [id, currentUser]);

  const handleLike = async () => {
    if (!currentUser) return toast.error('Login to like');
    const prev = { liked, likeCount };
    setLiked(l => !l);
    setLikeCount(c => liked ? c - 1 : c + 1);
    try { await axiosInstance.post(`/api/einvites/posts/${id}/like`); }
    catch { setLiked(prev.liked); setLikeCount(prev.likeCount); }
  };

  const handleStatusChange = async (appId, newStatus) => {
    const res = await axiosInstance.patch(`/api/einvites/applications/${appId}`, { status: newStatus });
    setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: res.data?.data?.status } : a));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Professional link copied!');
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-[#001B44]" />
    </div>
  );

  if (!post) return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 flex flex-col items-center justify-center p-8">
      <h2 className="text-2xl font-bold text-[#001B44] mb-4">Event post not found</h2>
      <button onClick={() => navigate('/e-invites')} className="bg-[#001B44] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#0B71B9] transition-all">
        Return to Listing
      </button>
    </div>
  );

  const postOwnerId = String(post.userId?._id || post.userId || '');
  const currentUserId = String(currentUser?._id || currentUser?.id || '');
  const isOwner = !!(currentUserId && postOwnerId && currentUserId === postOwnerId);
  const eventType = post.eventType || 'other';
  const displayType = eventType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const validImages = (post.images || []).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-20">

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
           <span className="cursor-pointer hover:text-[#001B44]" onClick={() => navigate('/e-invites')}>Event Listings</span>
           <span className="text-gray-300">/</span>
           <span className="text-[#001B44]">{displayType} Detail</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Main Content Segment */}
          <div className="lg:col-span-8 space-y-8">

            {/* Core Listing Container */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

              {/* Priority Status Indicator */}
              {post.isUrgent && (
                <div className="bg-[#DC2626] text-white text-[10px] font-bold px-6 py-2.5 uppercase tracking-widest">
                  High Priority Listing — Accelerated Candidate Review Enabled
                </div>
              )}

              {/* Author Segment */}
              <div className="p-6 flex items-center justify-between border-b border-gray-50 bg-[#F8FAFC]/50">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-xl shadow-md border-4 border-white">
                    {(post.userId?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#001B44] text-lg leading-tight">{post.userId?.name || 'Anonymous User'}</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">
                      Published {new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-4 py-1.5 rounded-lg border uppercase tracking-widest ${BADGE_STYLES[eventType] || BADGE_STYLES.other}`}>
                  {displayType}
                </span>
              </div>

              {/* Technical Specifications Grid */}
              <div className="p-8 grid grid-cols-2 md:grid-cols-3 gap-8">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Event Schedule</label>
                  <p className="font-bold text-[#001B44] text-[15px]">{new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                {post.location?.address && (
                  <div className="min-w-0">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Primary Location</label>
                    <p className="font-bold text-[#001B44] text-[15px] truncate">{post.location.address}</p>
                  </div>
                )}
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Budgetary Scope</label>
                  <p className="font-bold text-[#059669] text-[15px]">₹{formatBudget(post.budget?.min)} – ₹{formatBudget(post.budget?.max)}</p>
                </div>
                {post.guestCount && (
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Guest Volume</label>
                    <p className="font-bold text-[#001B44] text-[15px]">{post.guestCount} Attendees</p>
                  </div>
                )}
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Reach Performance</label>
                  <p className="font-bold text-[#001B44] text-[15px]">{post.viewCount || 0} Unique Views</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Candidate Pool</label>
                  <p className="font-bold text-[#001B44] text-[15px]">{applications.length} Proposals</p>
                </div>
              </div>

              {/* Requirement Directives */}
              {post.vendorsNeeded?.length > 0 && (
                <div className="px-8 py-6 bg-[#F8FAFC]/30 border-y border-gray-50">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-4">Required Service Domains</label>
                  <div className="flex flex-wrap gap-2.5">
                    {post.vendorsNeeded.map(v => (
                      <span key={v} className="bg-white border border-gray-200 text-[#001B44] text-[10px] px-3.5 py-1.5 rounded font-bold uppercase tracking-wider transition-colors hover:border-[#0B71B9]">{v}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Descriptive Overview */}
              <div className="p-8">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-4">Detailed Mandate</label>
                <p className="text-[#374151] leading-relaxed text-[15px] whitespace-pre-wrap">{post.description}</p>
              </div>

              {/* Visualization Gallery */}
              {validImages.length > 0 && (
                <div className="border-t border-gray-100">
                  <div className="relative w-full bg-gray-50 overflow-hidden" style={{ height: '480px' }}>
                    <img
                      key={validImages[imgIdx]}
                      src={getImageSrc(validImages[imgIdx])}
                      alt="Listing Resource"
                      className="w-full h-full object-cover"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    {validImages.length > 1 && (
                      <>
                        <button onClick={() => setImgIdx(i => Math.max(0, i - 1))} disabled={imgIdx === 0} className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/90 text-[#001B44] rounded-lg p-3 disabled:opacity-0 hover:bg-white transition-all shadow-lg border border-gray-100">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <button onClick={() => setImgIdx(i => Math.min(validImages.length - 1, i + 1))} disabled={imgIdx === validImages.length - 1} className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/90 text-[#001B44] rounded-lg p-3 disabled:opacity-0 hover:bg-white transition-all shadow-lg border border-gray-100">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                        </button>
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-2 bg-[#001B44]/80 px-4 py-1.5 rounded-full backdrop-blur-sm">
                          {validImages.map((_, i) => (
                            <button key={i} onClick={() => setImgIdx(i)} className={`h-1.5 rounded-full transition-all ${i === imgIdx ? 'w-8 bg-white' : 'w-2 bg-white/30'}`} />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  {validImages.length > 1 && (
                    <div className="flex gap-4 p-6 overflow-x-auto bg-white">
                      {validImages.map((img, i) => (
                        <button key={i} onClick={() => setImgIdx(i)} className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-[#001B44] shadow-md' : 'border-transparent opacity-50 hover:opacity-100'}`}>
                          <img src={getImageSrc(img)} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Directive Tray */}
              <div className="px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-gray-100 bg-[#F8FAFC]/50">
                <div className="flex items-center gap-2">
                  <button onClick={handleLike} className={`group flex items-center gap-3 px-6 py-2.5 rounded-lg text-sm font-bold transition-all border ${liked ? 'bg-rose-50 border-rose-100 text-[#DC2626]' : 'bg-white border-gray-200 text-gray-500 hover:border-[#DC2626] hover:text-[#DC2626]'}`}>
                    <svg className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    {likeCount > 0 ? `${likeCount} Endorsements` : 'Endorse Post'}
                  </button>
                  <button onClick={() => setCommentDrawerOpen(true)} className="flex items-center gap-3 px-6 py-2.5 rounded-lg text-sm font-bold bg-white text-gray-500 border border-gray-200 hover:border-[#0B71B9] hover:text-[#0B71B9] transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    Discussion
                  </button>
                  <button onClick={handleShare} className="p-3 rounded-lg text-gray-400 bg-white border border-gray-200 hover:text-[#0B71B9] hover:border-[#0B71B9] transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                  </button>
                </div>

                {currentUser && !isOwner && (
                  <button onClick={() => setAppModalOpen(true)} className="bg-[#001B44] text-white px-10 py-3 rounded-lg text-sm font-bold hover:bg-[#0B71B9] transition-all shadow-lg uppercase tracking-widest">
                    Submit Proposal
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Auxiliary Operations Sidebar */}
          <div className="lg:col-span-4 space-y-8">

            {/* Managed Candidate Flow */}
            {isOwner && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-[#001B44] uppercase tracking-widest">Proposal Management</h3>
                  <div className="flex gap-2 mt-4 bg-gray-50 p-1 rounded-lg">
                    <button onClick={() => setActiveTab('applications')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${activeTab === 'applications' ? 'bg-white text-[#001B44] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                      All ({applications.length})
                    </button>
                    <button onClick={() => setActiveTab('shortlisted')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${activeTab === 'shortlisted' ? 'bg-white text-[#001B44] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                      Shortlisted ({applications.filter(a => a.status === 'shortlisted').length})
                    </button>
                  </div>
                </div>
                <div className="p-4 max-h-[600px] overflow-y-auto bg-[#F8FAFC]/30">
                  {applications.length === 0 ? (
                    <div className="text-center py-12 px-6">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                        <svg className="w-8 h-8 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0l-8 4-8-4" /></svg>
                      </div>
                      <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Awaiting Candidates</p>
                      <p className="text-[10px] text-gray-400 mt-1">Verified proposals will appear here.</p>
                    </div>
                  ) : (
                    (activeTab === 'shortlisted'
                      ? applications.filter(a => a.status === 'shortlisted')
                      : applications
                    ).map(app => (
                      <ApplicationCard key={app._id} application={app} onStatusChange={handleStatusChange} />
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Performance Analytics Tracking */}
            <div className="bg-[#001B44] rounded-xl p-8 text-white shadow-lg relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 mb-6">Engagement Metrics</h3>
                 <div className="space-y-6">
                   <div className="flex justify-between items-end">
                     <div>
                       <p className="text-2xl font-bold leading-none">{post.viewCount || 0}</p>
                       <p className="text-[9px] font-bold text-white/40 uppercase mt-2 tracking-widest">Total Impressions</p>
                     </div>
                     <div className="h-10 w-px bg-white/10" />
                     <div className="text-right">
                       <p className="text-2xl font-bold leading-none">{likeCount}</p>
                       <p className="text-[9px] font-bold text-white/40 uppercase mt-2 tracking-widest">Endorsements</p>
                     </div>
                   </div>
                   <div className="pt-6 border-t border-white/10">
                      <p className="text-2xl font-bold leading-none">{applications.length}</p>
                      <p className="text-[9px] font-bold text-white/40 uppercase mt-2 tracking-widest">Conversion Rate (Proposals)</p>
                   </div>
                 </div>
               </div>
               {/* Decorative Element */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            </div>

            {/* Semantic Post Discovery */}
            {similarPosts.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-xs font-bold text-[#001B44] uppercase tracking-widest">Discovery Recommendations</h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {similarPosts.map(p => (
                    <div key={p._id} onClick={() => navigate(`/e-invites/post/${p._id}`)} className="p-4 cursor-pointer hover:bg-gray-50 transition-all group flex items-center gap-4">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                        {p.images?.[0] ? (
                          <img src={getImageSrc(p.images[0])} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" onError={e => { e.target.style.display = 'none'; }} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-200">
                             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-[#001B44] truncate group-hover:text-[#0B71B9] uppercase tracking-wide transition-colors">{p.userId?.name || 'Authorized Host'}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-1 truncate">{p.location?.address || 'Global'}</p>
                        <p className="text-[9px] text-gray-500 font-medium mt-0.5">{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CommentDrawer postId={post._id} isOpen={commentDrawerOpen} onClose={() => setCommentDrawerOpen(false)} />
      <VendorApplicationModal postId={post._id} isOpen={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </div>
  );
}