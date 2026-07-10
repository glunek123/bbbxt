import type { ReactNode } from 'react';
import { Box } from '@mui/material';

interface Props {
  /** 页面内容 */
  children: ReactNode;
  /**
   * 是否垂直居中：首页 / 通知页为 true（内容少，整体居中）；
   * 聊天室为 false（占满视口高度，内部自行滚动）。
   */
  center?: boolean;
  /** 透传到卡片层的额外类名 */
  className?: string;
}

/**
 * 统一居中内容容器（移动端适配核心组件）：
 *
 * - 桌面端（≥720px）：卡片 max-w-[720px] 居中浮起，白底 + rounded-2xl + 轻微阴影，
 *   呈现克制的「AI 搜索首页」风居中卡片视觉。
 * - 移动端（375–414px）：width:100% 铺满视口，外层保留 16–24px 安全边距
 *   （px-4 sm:px-6），box-sizing 由 Tailwind preflight 统一为 border-box。
 * - 根级 overflow-x:hidden 在 index.css 兜底，确保窄屏不出现横向滚动条。
 *
 * 仅负责布局与样式，不涉及任何业务/WS 逻辑。
 */
export default function PageContainer({ children, center = false, className = '' }: Props) {
  return (
    <Box
      className={[
        'w-full bg-[#f7f8f5]',
        center ? 'flex justify-center' : 'flex flex-col',
        'px-4 sm:px-6',
      ].join(' ')}
      sx={{
        minHeight: {
          xs: 'calc(100vh - 56px)',
          sm: 'calc(100vh - 78px)',
          md: 'calc(100vh - 92px)',
        },
      }}
    >
      <Box
        className={[
          'w-full max-w-[720px] mx-auto',
          center
            ? 'flex flex-col items-center text-center pt-8 sm:pt-14 pb-8'
            : 'flex flex-col flex-1 min-h-0 py-4 sm:py-6',
          className,
        ].join(' ')}
      >
        {children}
      </Box>
    </Box>
  );
}
