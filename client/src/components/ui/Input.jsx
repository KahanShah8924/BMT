import React from 'react';
import { cn } from './cn';

export default function Input({
  label,
  required,
  error,
  className,
  id,
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className="space-y-2">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-semibold text-zinc-700">
          {label} {required ? <span className="text-red-500">*</span> : null}
        </label>
      ) : null}
      <input
        id={inputId}
        className={cn('input', error ? 'border-red-300 focus-visible:ring-red-500/20 focus-visible:border-red-400' : '', className)}
        required={required}
        {...props}
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

