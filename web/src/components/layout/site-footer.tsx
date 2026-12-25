import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-foreground/10">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-foreground/70 sm:px-6">
        {siteConfig.name}
      </div>
    </footer>
  );
}
