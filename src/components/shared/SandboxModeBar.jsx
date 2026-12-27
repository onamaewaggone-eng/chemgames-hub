import React from 'react';
import { BookOpen, FlaskConical } from '../Icons';
import { Card, Tabs } from './UiKit';
import { useIsStudentView } from '../../utils/worksheetContext';

/**
 * Thanh chuyển chế độ dùng chung cho các trò chơi thuật toán:
 * [Theo bài học KNTT] | [Bài tập Tự do (Sandbox)]
 * Dùng chung `Tabs` của UiKit để cùng cỡ chữ / kiểu "đang chọn" (navy) với mọi tab khác.
 */
export default function SandboxModeBar({
  mode = 'kntt',
  onChange,
  knttLabel = 'Theo bài học KNTT',
  sandboxLabel = 'Bài tập Tự do (Sandbox)',
  testPrefix = 'game',
  rightSlot = null,
}) {
  const isStudentView = useIsStudentView();
  if (isStudentView) return null;
  return (
    <Card
      padding="sm"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <Tabs
        aria-label="Chọn chế độ luyện tập"
        size="md"
        value={mode}
        onChange={(id) => onChange?.(id)}
        items={[
          {
            id: 'kntt',
            label: knttLabel,
            icon: <BookOpen className="w-4 h-4 shrink-0" />,
            testId: `${testPrefix}-mode-kntt`,
          },
          {
            id: 'sandbox',
            label: sandboxLabel,
            icon: <FlaskConical className="w-4 h-4 shrink-0" />,
            testId: `${testPrefix}-mode-sandbox`,
          },
        ]}
      />

      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </Card>
  );
}
