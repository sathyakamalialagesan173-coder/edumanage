import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…', fullPage = false, size = 32 }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-secondary-500">
      <Loader2 className="animate-spin text-primary-600" style={{ width: size, height: size }} />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center">{content}</div>
    );
  }
  return <div className="flex w-full items-center justify-center py-12">{content}</div>;
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`animate-spin text-primary-600 ${className}`} />;
}
