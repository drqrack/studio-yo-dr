import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { StudioBackdrop } from "@/components/brand/studio-backdrop";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <StudioBackdrop
        image="/brand/08-team-dr-crack-and-spaceboy.png"
        fade="radial"
        opacity={0.3}
      />
      <header className="container flex h-16 items-center">
        <Link href="/" aria-label="yo Dr. home">
          <Logo className="h-7" />
        </Link>
      </header>
      <main className="container flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
