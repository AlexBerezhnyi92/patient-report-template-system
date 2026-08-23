import { arrayMove } from '@dnd-kit/sortable';
import type { ReportTemplateBlock } from '@patient-report/shared';

export function reorderTemplateBlocks(
  blocks: ReportTemplateBlock[],
  activeId: string,
  overId: string | undefined,
): ReportTemplateBlock[] {
  if (!overId || activeId === overId) {
    return blocks;
  }

  const activeIndex = blocks.findIndex((block) => block.id === activeId);
  const overIndex = blocks.findIndex((block) => block.id === overId);

  if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
    return blocks;
  }

  return arrayMove(blocks, activeIndex, overIndex);
}
