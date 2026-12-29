import { useEffect, useMemo, useRef } from 'react';
import { veYLyThuyet, ganLienKet } from './lienKet.js';

// Danh sách ý lý thuyết của một bài. onChoi(mã trò): mở trò chơi lớp 7 đến 10; không truyền thì các nút Trò chơi không hiện.
export default function YLyThuyet({ bai, onChoi = null }) {
  const o = useRef(null), choi = useRef(onChoi), coChoi = !!onChoi;
  useEffect(() => { choi.current = onChoi; });
  const html = useMemo(() => veYLyThuyet(bai, coChoi), [bai, coChoi]);
  useEffect(() => ganLienKet(o.current, g => choi.current && choi.current(g)), []);
  return <div ref={o} dangerouslySetInnerHTML={{ __html: html }} />;
}