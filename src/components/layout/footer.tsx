import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[rgba(0,0,0,0.06)] bg-[#ffffff]">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <p className="text-[13px] text-[rgba(0,0,0,0.48)]">
          &copy; {new Date().getFullYear()} Zentrik. All rights reserved.
        </p>
        <nav className="flex gap-6">
          <Link
            href="/privacy"
            className="text-[13px] text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="text-[13px] text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]"
          >
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
