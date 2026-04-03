import React from 'react';
import { cn } from './cn';

const variants = {
  success: 'badge bg-green-100 text-green-700',
  warning: 'badge bg-amber-100 text-amber-800',
  danger: 'badge bg-red-100 text-red-700',
  neutral: 'badge bg-zinc-100 text-zinc-700',
};

export default function Badge({ className, variant = 'neutral', ...props }) {
  return <span className={cn(variants[variant] || variants.neutral, className)} {...props} />;
}

