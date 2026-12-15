import Link from "next/link";
import PublicShell from "@/components/layout/PublicShell";
import { buttonClass } from "@/lib/styles";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="mt-2 text-muted">The link may be old or typed incorrectly.</p>
        <Link href="/" className={`${buttonClass()} mt-6`}>Go to the home page</Link>
      </div>
    </PublicShell>
  );
}
