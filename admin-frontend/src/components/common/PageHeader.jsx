import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './Button';

export function PageHeader({ title, subtitle, breadcrumb = [], actionLabel, actionIcon, onAction, extra }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#5c6b60]">
          <Link to="/" className="hover:text-[#155B35]">
            HasuMitra Admin
          </Link>
          {breadcrumb.map((item, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <span className={idx === breadcrumb.length - 1 ? 'font-semibold text-[#155B35]' : ''}>
                {item}
              </span>
            </React.Fragment>
          ))}
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[#155B35]">{title}</h1>
        {subtitle && <p className="text-xs text-[#5c6b60] max-w-2xl">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        {actionLabel && onAction && (
          <Button onClick={onAction}>
            {actionIcon}
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

export function DisclaimerBanner({ icon, title, children, tone = 'gold' }) {
  const styles =
    tone === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-900'
      : 'border-[#F2C45B] bg-[#FFF8E8] text-[#4b3808]';
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${styles}`}>
      {icon}
      <div>
        {title && <strong className="mr-1">{title}</strong>}
        {children}
      </div>
    </div>
  );
}
