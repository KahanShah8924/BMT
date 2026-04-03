import React from 'react';
import { cn } from './cn';

export default function Card({ className, title, actions, children, ...props }) {
  return (
    <section className={cn('surface surface-hover', className)} {...props}>
      {(title || actions) ? (
        <header className="flex items-start justify-between gap-4 px-6 pt-6">
          <div className="min-w-0">
            {title ? (
              <h3 className="text-lg font-semibold text-zinc-900 truncate">{title}</h3>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn('px-6 pb-6', title || actions ? 'pt-4' : 'pt-6')}>{children}</div>
    </section>
  );
}

