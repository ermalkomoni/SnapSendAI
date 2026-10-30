import Link from "next/link";

const VORTEX_LABS_URL = "https://vortex-labs.tech/";

/** Slim footer shared by every route: product links on one side, a quiet maker credit on the other. */
export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-auto border-t border-border-soft px-6 py-6 sm:px-10">
      <div className="mx-auto flex max-w-[1080px] flex-col items-center justify-between gap-3 text-xs text-text-3 sm:flex-row">
        <p>
          © {new Date().getFullYear()} SnapSend ·{" "}
          <Link href="/how-it-works" className="transition-colors hover:text-text-2">
            How it works
          </Link>
        </p>
        <p>
          A product by{" "}
          <a
            href={VORTEX_LABS_URL}
            target="_blank"
            rel="noopener"
            className="font-medium text-text-2 transition-colors hover:text-violet"
          >
            Vortex Labs
          </a>
        </p>
      </div>
    </footer>
  );
}
