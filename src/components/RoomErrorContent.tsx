import { Link } from "@tanstack/react-router";
import { ArrowLeft, RefreshCw } from "lucide-react";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function RoomErrorContent({ notFound = false }: { notFound?: boolean }) {
  return (
    <>
      <CardHeader>
        <CardTitle>
          {notFound ? "Room not found" : "Unable to load room"}
        </CardTitle>
        <CardDescription>
          {notFound
            ? "Double-check the room code or ask the host to share a new link."
            : "This room may no longer exist, or there was a temporary connection issue."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-2 sm:flex-row">
        <Button asChild className="flex-1">
          <Link to="/">
            <ArrowLeft />
            Back to home
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => window.location.reload()}
        >
          <RefreshCw />
          Retry
        </Button>
      </CardContent>
    </>
  );
}
