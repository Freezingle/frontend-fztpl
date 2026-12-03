'use client';

import { forwardRef, type ButtonHTMLAttributes, type Ref, type AnchorHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  size?: 'sm' | 'md';
  href?: string;
  as?: 'button' | 'a';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      loading = false,
      className,
      disabled,
      children,
      href,
      as = 'button',
      size = 'md',
      ...props
    },
    ref,
  ) => {
    const variantClass = {
      primary: 'text-blue-600 hover:text-blue-800 hover:underline focus:ring-brand-500',
      secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 focus:ring-brand-400/30',
      danger: 'bg-scarlet-600 text-white hover:bg-scarlet-700 focus:ring-scarlet-500',
      ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-brand-400/30',
    }[variant];

    const sizeClass = size === 'sm' ? 'text-sm px-3.5 py-1.5' : 'px-4 py-2.5';

    if (as === 'a' && href) {
      const anchorProps: AnchorHTMLAttributes<HTMLAnchorElement> = {
        href,
        target: (props as AnchorHTMLAttributes<HTMLAnchorElement>).target,
        rel: (props as AnchorHTMLAttributes<HTMLAnchorElement>).rel,
        download: (props as AnchorHTMLAttributes<HTMLAnchorElement>).download,
        referrerPolicy: (props as AnchorHTMLAttributes<HTMLAnchorElement>).referrerPolicy,
        ping: (props as AnchorHTMLAttributes<HTMLAnchorElement>).ping,
        onClick: (props as AnchorHTMLAttributes<HTMLAnchorElement>).onClick,
        onMouseDown: (props as AnchorHTMLAttributes<HTMLAnchorElement>).onMouseDown,
        onFocus: (props as AnchorHTMLAttributes<HTMLAnchorElement>).onFocus,
        onBlur: (props as AnchorHTMLAttributes<HTMLAnchorElement>).onBlur,
      };
      // Copy over remaining props that are valid on <a>, skipping button-only ones
      for (const key of Object.keys(props)) {
        const skip = ['ref', 'className', 'disabled', 'form', 'formAction', 'formEnctype', 'formMethod', 'formTarget', 'type'];
        if (skip.includes(key)) continue;
        (anchorProps as Record<string, unknown>)[key] = (props as Record<string, unknown>)[key];
      }

      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variantClass} ${sizeClass} ${className ?? ''}`}
          {...anchorProps}
        >
          {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
          {children}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variantClass} ${sizeClass} ${className ?? ''}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
