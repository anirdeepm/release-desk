import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from '@wonder-design/icons-react';

const directionalIcons: ReadonlySet<unknown> = new Set([ArrowLeft, ArrowRight, ChevronLeft, ChevronRight]);

export function directionalIconClass(icon: unknown): string | undefined {
  return directionalIcons.has(icon) ? 'rtl:rotate-180' : undefined;
}
