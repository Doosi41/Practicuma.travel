import { Skeleton } from '@/components/ui/Skeleton';

export default function ContentLoading() {
  return (
    <div className="section-shell space-y-8">
      <Skeleton className="h-[320px] rounded-[2.5rem]" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-[450px] rounded-[2rem]" />
        ))}
      </div>
    </div>
  );
}
