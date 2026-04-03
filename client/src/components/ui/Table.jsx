import React from 'react';
import { cn } from './cn';

export function TableWrap({ className, children, ...props }) {
  return (
    <div className={cn('table-wrap', className)} {...props}>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function Table({ className, ...props }) {
  return <table className={cn('table', className)} {...props} />;
}

export function THead({ className, ...props }) {
  return <thead className={cn('table-head', className)} {...props} />;
}

export function TH({ className, ...props }) {
  return <th className={cn('table-th', className)} {...props} />;
}

export function TD({ className, ...props }) {
  return <td className={cn('table-td', className)} {...props} />;
}

