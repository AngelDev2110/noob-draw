import { useAuth } from "@/context/AuthContext";
import { BrandMark } from "./BrandMark";
import { HomeSkeleton } from "./HomeSkeleton";
import { HomeErrorContent } from "./HomeErrorContent";
import { HomeFormContent } from "./HomeFormContent";
import { Card } from "./ui/card";

export function HomeView() {
  const { user, loading } = useAuth() || {};

  return (
    <section className="flex w-full max-w-[400px] flex-col items-center gap-6">
      <header className="flex flex-col items-center gap-2.5 text-center">
        <BrandMark size="lg" />
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2rem]">
            Noob Draw
          </h1>
          <p className="max-w-[34ch] text-sm leading-relaxed text-balance text-muted-foreground">
            Real-time drawing and guessing with friends. No account required.
          </p>
        </div>
      </header>

      <Card className="w-full">
        {loading ? (
          <HomeSkeleton />
        ) : user ? (
          <HomeFormContent user={user} />
        ) : (
          <HomeErrorContent />
        )}
      </Card>
    </section>
  );
}
