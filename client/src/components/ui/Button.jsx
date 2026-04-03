import React from 'react';
import { cn } from './cn';

const base =
  'btn hover:scale-[1.02] active:scale-[0.98]';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
};

export default function Button({
  className,
  variant = 'primary',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant] || variants.primary, className)}
      {...props}
    />
  );
}

