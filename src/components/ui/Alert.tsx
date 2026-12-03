import { ReactNode } from 'react';

export interface AlertProps {
  variant: 'error' | 'warning' | 'info' | 'success';
  message: string | ReactNode;
  className?: string;
}

export function Alert({ variant, message, className }: AlertProps) {
  const variantClass = {
    error: 'bg-scarlet-50 text-scarlet-800 border-scarlet-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  }[variant];

  return (
    <div
      className={`rounded-lg px-4 py-3 text-sm font-medium border ${variantClass} ${className ?? ''}`}
    >
      {message}
    </div>
  );
}
