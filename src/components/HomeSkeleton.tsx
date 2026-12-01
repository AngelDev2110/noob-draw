import { CardContent, CardHeader } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

export function HomeSkeleton() {
  return (
    <>
      <CardHeader className="border-b border-border pb-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-36" />
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-16" />
          </div>
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-3 w-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-28" />
          <div className="flex gap-2">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-18" />
          </div>
        </div>
      </CardContent>
    </>
  );
}
