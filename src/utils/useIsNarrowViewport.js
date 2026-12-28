import { useEffect, useState } from 'react';

/**
 * Hook SSR-safe phát hiện màn hình hẹp (mặc định <= 639px, tương ứng điện thoại).
 * Dùng để chuyển các hình SVG rộng sang bố cục dọc 340px riêng nhằm đảm bảo cỡ chữ >= 13px ở 390px.
 */
export function useIsNarrowViewport(maxWidth = 639) {
  const [isNarrow, setIsNarrow] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(`(max-width: ${maxWidth}px)`).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const update = (e) => setIsNarrow(Boolean(e.matches));
    setIsNarrow(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    if (mq.addListener) {
      mq.addListener(update);
      return () => mq.removeListener(update);
    }
    return undefined;
  }, [maxWidth]);

  return isNarrow;
}

export default useIsNarrowViewport;
