import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/rooms/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>No room selected</CardTitle>
        <CardDescription>
          Enter a room code or create a new room from the home screen to start
          playing.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full">
          <Link to="/">
            <ArrowLeft />
            Back to home
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
