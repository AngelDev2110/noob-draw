import {
  Link,
  Outlet,
  createRootRoute,
  useRouterState,
} from "@tanstack/react-router";
import { AuthProvider } from "@/context/AuthContext";
import { SoundSettingsProvider } from "@/context/SoundSettingsContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SoundSettingsButton } from "@/components/SoundSettingsButton";
import { GlobalSoundEffects } from "@/components/GlobalSoundEffects";
import { BrandMark } from "@/components/BrandMark";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient();

export const Route = createRootRoute({
  component: RootComponent,
});

function TopBar() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const isInRoom = /^\/rooms\/[^/]+/.test(pathname);

  const brand = (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size="sm" />
      <span className="text-sm font-semibold tracking-[-0.015em] text-foreground">
        Noob Draw
      </span>
    </span>
  );

  return (
    <header className="sticky top-0 z-40 h-12 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between px-3 sm:px-6">
        {isInRoom ? (
          <div className="flex items-center">{brand}</div>
        ) : (
          <Link
            to="/"
            className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            {brand}
          </Link>
        )}

        <div className="flex items-center gap-1.5">
          <SoundSettingsButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SoundSettingsProvider>
          <TooltipProvider>
            <GlobalSoundEffects />
            <div className="studio-backdrop flex min-h-dvh flex-col text-foreground">
              <TopBar />
              <main className="flex min-h-0 flex-1 flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
                <Outlet />
              </main>
            </div>
          </TooltipProvider>
        </SoundSettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
