import { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  text?: string;
  icon?: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
  onClick?: () => void;
}

export function EmptyState({
  title,
  text,
  icon = '∅',
  actionLabel,
  actionIcon,
  onClick,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center">
      <div className="empty-icon text-3xl text-slate-400 mb-3">{icon}</div>
      <h3 className="text-base font-semibold text-slate-800 m-0">{title}</h3>
      {text && <p className="mt-1 text-sm text-slate-500 m-0">{text}</p>}
      {actionLabel && onClick && (
        <button
          className="mt-4 inline-flex items-center gap-2 font-medium rounded-lg bg-transparent-600 text-white px-4 py-2 text-sm hover:bg-transparent-700 transition-colors"
          onClick={onClick}
        >
          {actionIcon}
          {actionLabel}
        </button>
      )}
    </div>
  );
}
