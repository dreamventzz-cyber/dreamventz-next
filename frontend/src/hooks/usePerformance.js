import { useEffect, useRef, useCallback } from "react";
import { measurePerformance } from "../utils/performanceUtils";

const usePerformance = (componentName) => {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    lastRenderTime.current = performance.now();

    if (import.meta.env.DEV) {
      console.log(`${componentName} rendered ${renderCount.current} times`);
    }
  });

  const measureRender = useCallback(
    (callback) => {
      return measurePerformance(componentName, callback);
    },
    [componentName]
  );

  const getRenderStats = useCallback(() => {
    return {
      renderCount: renderCount.current,
      lastRenderTime: lastRenderTime.current,
    };
  }, []);

  return {
    measureRender,
    getRenderStats,
    renderCount: renderCount.current,
  };
};

export default usePerformance;

/* ---------- Other performance-related hooks (named exports) ---------- */

export const useIntersectionObserver = (callback, options = {}) => {
  const observerRef = useRef(null);

  useEffect(() => {
    if ("IntersectionObserver" in window) {
      observerRef.current = new IntersectionObserver(callback, {
        threshold: 0.1,
        rootMargin: "50px",
        ...options,
      });
    }

    return () => observerRef.current?.disconnect();
  }, [callback, options]);

  const observe = useCallback((element) => {
    observerRef.current?.observe(element);
  }, []);

  const unobserve = useCallback((element) => {
    observerRef.current?.unobserve(element);
  }, []);

  return { observe, unobserve };
};

export const useResizeObserver = (callback) => {
  const observerRef = useRef(null);

  useEffect(() => {
    if ("ResizeObserver" in window) {
      observerRef.current = new ResizeObserver(callback);
    }

    return () => observerRef.current?.disconnect();
  }, [callback]);

  const observe = useCallback((element) => {
    observerRef.current?.observe(element);
  }, []);

  const unobserve = useCallback((element) => {
    observerRef.current?.unobserve(element);
  }, []);

  return { observe, unobserve };
};

export const useMemoryOptimization = () => {
  const cleanupRefs = useRef([]);

  const addCleanup = useCallback((cleanupFn) => {
    cleanupRefs.current.push(cleanupFn);
  }, []);

  useEffect(() => {
    return () => {
      cleanupRefs.current.forEach((cleanup) => cleanup());
      cleanupRefs.current = [];
    };
  }, []);

  return { addCleanup };
};
