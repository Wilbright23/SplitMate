import { getInitials } from '../../utils/validation';

const SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
};

export default function Avatar({ name = '?', color = 'bg-slate-600', size = 'md', className = '' }) {
  return (
    <div
      className={`rounded-full text-white font-semibold flex items-center justify-center shrink-0 select-none ${
        SIZES[size] || SIZES.md
      } ${color} ${className}`}
      title={name}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
