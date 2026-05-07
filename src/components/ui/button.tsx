import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva("button-base", {
  variants: {
    variant: {
      default: "button-primary",
      destructive: "button-destructive",
      outline: "button-outline",
      secondary: "button-secondary",
      ghost: "button-ghost",
      link: "button-link",
    },
    size: {
      default: "h-10 px-4 py-2",
      sm: "h-8 px-3 text-micro",
      lg: "h-11 px-6",
      pill: "h-10 rounded-pill px-5 py-2",
      icon: "h-10 w-10 rounded-icon p-0",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
