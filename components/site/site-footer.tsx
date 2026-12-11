import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <Logo className="h-7" />
          <p className="max-w-xs text-sm text-muted-foreground">
            Studio booking & artist platform. Book sessions, agree split sheets,
            and unlock referral discounts.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <FooterCol
            title="Studio"
            links={[
              { href: "/#how", label: "How it works" },
              { href: "/pricing", label: "Pricing" },
              { href: "/#bundles", label: "Bundles" },
            ]}
          />
          <FooterCol
            title="Team"
            links={[
              { href: "/team/dr-crack", label: "Dr. Crack" },
              { href: "/team/spaceboy", label: "Spaceboy" },
            ]}
          />
          <FooterCol
            title="Account"
            links={[
              { href: "/login", label: "Log in" },
              { href: "/signup", label: "Sign up" },
              { href: "/terms", label: "Terms" },
            ]}
          />
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} yo Dr. All rights reserved.</p>
          <p>Accra, Ghana · Prices in GH₵</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
        {title}
      </p>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
