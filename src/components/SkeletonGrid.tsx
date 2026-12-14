export default function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse flex flex-col">
          <div className="aspect-[3/4] w-full rounded-sm bg-[#E9DFF2]/55" />
          <div className="mt-3.5 h-3 w-2/3 rounded bg-[#E9DFF2]/70" />
          <div className="mt-2 h-5 w-4/5 rounded bg-[#29232B]/10" />
          <div className="mt-2 h-4 w-1/3 rounded bg-[#29232B]/10" />
        </div>
      ))}
    </div>
  );
}
