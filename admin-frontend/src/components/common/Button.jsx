import React from 'react';

const VARIANTS = {
  primary: 'bg-[#155B35] text-white hover:bg-[#0F4427] border-transparent shadow-xs',
  secondary: 'bg-[#FFF8E8] text-[#155B35] hover:bg-[#f6ecd2] border-[#ddd4be]',
  gold: 'bg-[#F2C45B] text-[#26332A] hover:bg-[#e3b349] border-transparent',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 border-transparent',
  ghost: 'bg-transparent text-[#26332A] hover:bg-[#FFF8E8] border-transparent',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-xs font-semibold rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center border font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
