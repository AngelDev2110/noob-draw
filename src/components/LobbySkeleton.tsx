import { CardContent, CardHeader } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

export function LobbySkeleton() {
  return (
    <>
      <CardHeader className="border-b border-border pb-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3.5 w-4/5" />
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </CardContent>
    </>
  );
}
