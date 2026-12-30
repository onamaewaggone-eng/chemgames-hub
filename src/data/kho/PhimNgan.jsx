import { useEffect, useRef } from 'react';
import { ganChuyenDong } from './chuyenDong.js';

// Đoạn hoạt hình ngắn. ma: một mã trong PHIM của chuyenDong.js.
export default function PhimNgan({ ma, ...thuocTinh }) {
  const o = useRef(null);
  useEffect(() => ganChuyenDong(o.current, ma), [ma]);
  return <div ref={o} data-phim={ma} {...thuocTinh} />;
}