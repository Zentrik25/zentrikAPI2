import { cn } from "@/lib/cn";

export function Input({
  className,
  type,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "form-control file:border-0 file:bg-transparent file:text-caption file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
