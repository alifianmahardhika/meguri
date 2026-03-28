interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'vermillion' | 'green' | 'blue' | 'yellow';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-[#f0ede6] text-[#4a4a6a]',
    vermillion: 'bg-[#fdf2f1] text-[#c0392b]',
    green: 'bg-green-50 text-green-700',
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
