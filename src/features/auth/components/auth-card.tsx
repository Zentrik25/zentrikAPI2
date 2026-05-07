import { cn } from "@/lib/cn";
import Link from "next/link";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({ title, subtitle, children, className }: AuthCardProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafafa] px-4">
      <div className="mb-10">
        <Link href="/" className="text-[20px] font-bold tracking-[-0.32px] text-[#1d1d1f] no-underline">
          Zentrik
        </Link>
      </div>

      <div
        className={cn(
          "w-full max-w-[400px] rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] px-8 py-10 shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
          className,
        )}
      >
        <div className="mb-8">
          <h1 className="text-[24px] font-bold leading-[1.2] tracking-[-0.02em] text-[#1d1d1f]">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-[15px] leading-[1.5] text-[rgba(0,0,0,0.55)]">{subtitle}</p>
          )}
        </div>
        {children}
      </div>

      <p className="mt-8 text-[13px] text-[rgba(0,0,0,0.4)]">
        &copy; {new Date().getFullYear()} Zentrik Solutions
      </p>
    </div>
  );
}
