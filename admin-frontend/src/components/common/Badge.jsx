import React from 'react';

const TONES = {
  forest: 'bg-[#155B35]/10 text-[#155B35] border-[#155B35]/20',
  fresh: 'bg-[#68A832]/15 text-[#376314] border-[#68A832]/30',
  gold: 'bg-[#F2C45B]/30 text-[#6e5008] border-[#F2C45B]/60',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-stone-100 text-stone-600 border-stone-200',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function statusTone(status) {
  if (status === 'Published' || status === 'Approved' || status === 'Active') return 'fresh';
  if (status === 'Pending' || status === 'Draft' || status === 'Verify Status') return 'gold';
  if (status === 'Rejected' || status === 'Inactive' || status === 'Unpublished') return 'danger';
  return 'neutral';
}
