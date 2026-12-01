import { RefreshCw } from "lucide-react";
import { CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";

export function HomeErrorContent() {
  return (
    <>
      <CardHeader>
        <CardTitle>Couldn&apos;t start a guest session</CardTitle>
        <CardDescription>
          Check your connection and reload the page to try again.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          type="button"
          className="w-full"
          onClick={() => window.location.reload()}
        >
          <RefreshCw />
          Reload page
        </Button>
      </CardContent>
    </>
  );
}
