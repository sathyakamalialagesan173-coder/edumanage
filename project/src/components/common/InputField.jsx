import { forwardRef } from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

/**
 * Reusable form field supporting text, email, number, tel, textarea,
 * select, and date inputs. Designed for React Hook Form (register/ref).
 */
const InputField = forwardRef(function InputField(
  {
    label,
    name,
    type = 'text',
    error,
    hint,
    as = 'input',
    options = [],
    icon: Icon,
    rows = 3,
    className = '',
    ...props
  },
  ref
) {
  const baseClass = 'input-base';
  const errorClass = error
    ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20'
    : '';
  const iconPad = Icon ? 'pl-10' : '';

  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="label-base">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
        )}
        {as === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            ref={ref}
            rows={rows}
            className={`${baseClass} ${errorClass} ${className} resize-none`}
            {...props}
          />
        ) : as === 'select' ? (
          <select
            id={name}
            name={name}
            ref={ref}
            className={`${baseClass} ${errorClass} ${iconPad} ${className} appearance-none bg-no-repeat`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;charset=US-ASCII,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
              backgroundPosition: 'right 0.75rem center',
              backgroundSize: '1rem',
            }}
            {...props}
          >
            <option value="">Select…</option>
            {options.map((opt) => {
              const val = typeof opt === 'string' ? opt : opt.value;
              const lbl = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={val} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            ref={ref}
            className={`${baseClass} ${errorClass} ${iconPad} ${type === 'date' ? 'pr-10' : ''} ${className}`}
            {...props}
          />
        )}
        {type === 'date' && !Icon && (
          <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
        )}
      </div>
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger-600">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-secondary-400">{hint}</p>
      ) : null}
    </div>
  );
});

export default InputField;
