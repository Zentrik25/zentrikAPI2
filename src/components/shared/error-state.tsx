import { Button } from "@/components/ui/button";
import { RefreshCw, TriangleAlert } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  description = "An unexpected error occurred.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="surface-card flex flex-col items-center gap-3 p-12 text-center">
      <TriangleAlert className="h-10 w-10 text-destructive" />
      <h3 className="type-tile-heading">{title}</h3>
      <p className="type-caption text-muted-foreground">{description}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="mt-2">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      )}
    </div>
  );
}
