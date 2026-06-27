import { useState, useEffect, useCallback, useRef } from 'react';
import axiosInstance from '../utils/axiosInstance';

/**
 * Feed hook with double-fetch prevention.
 * applyFilters resets page to 1 and clears posts atomically using a combined
 * fetchKey ref so the effect only fires once per logical "reset".
 */
export default function useEInvitesFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  // Single combined state to avoid double-fetch when both page and filters change
  const [fetchState, setFetchState] = useState({ page: 1, filters: {} });

  const isFetchingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      try {
        setLoading(true);
        setError(null);

        const { page, filters } = fetchState;
        const rawParams = { ...filters, page, limit: 10 };
        const params = Object.fromEntries(
          Object.entries(rawParams).filter(
            ([, v]) => v !== undefined && v !== null && v !== ''
          )
        );

        const response = await axiosInstance.get('/api/einvites/posts', { params });
        const newPosts = response.data?.data || [];

        if (isMounted) {
          if (page === 1) {
            setPosts(newPosts);
          } else {
            setPosts(prev => [...prev, ...newPosts]);
          }
          setHasMore(newPosts.length === 10);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error || err.message || 'Error loading posts'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
        isFetchingRef.current = false;
      }
    };

    fetchPosts();

    return () => {
      isMounted = false;
    };
  }, [fetchState]);

  const loadMore = useCallback(() => {
    setFetchState(prev => {
      if (prev.page === 1 && posts.length === 0) return prev;
      return { ...prev, page: prev.page + 1 };
    });
  }, [posts.length]);

  // applyFilters resets page and filters in ONE state update — single effect trigger
  const applyFilters = useCallback((newFilters) => {
    const cleaned = Object.fromEntries(
      Object.entries(newFilters).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
      )
    );
    setPosts([]);
    setFetchState({ page: 1, filters: cleaned });
  }, []);

  return {
    posts,
    loading,
    error,
    page: fetchState.page,
    hasMore,
    filters: fetchState.filters,
    loadMore,
    applyFilters,
  };
}
