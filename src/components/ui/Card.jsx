export default function Card({ children, className = '', padding = 'p-5 sm:p-6', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm shadow-slate-900/[0.03] ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
