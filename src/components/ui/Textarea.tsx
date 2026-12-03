'use client';

import { forwardRef, type TextareaHTMLAttributes, type Ref } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const textareaId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : 'textarea');
    const textareaClasses = [
      'w-full rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 resize-y min-h-[80px]',
      error ? 'border-red-400 focus:ring-red-400' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={textareaId} className="text-sm font-medium text-slate-700">{label}</label>}
        <textarea
          ref={ref}
          id={textareaId}
          className={textareaClasses}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          {...props}
        />
        {error && <p id={`${textareaId}-error`} className="text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
