export function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-8 h-8 border-3 border-[#e8e4dc] border-t-[#c0392b] rounded-full animate-spin" />
      <p className="text-sm text-[#4a4a6a]">{message}</p>
    </div>
  );
}
