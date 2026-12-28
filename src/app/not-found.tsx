import Link from "next/link";
import { Snowflake } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";

export default function NotFound() {
  return (
    <main className="relative min-h-screen bg-christmas-night flex items-center justify-center p-6">
      <SnowfallBackdrop snowCount={18} goldParticles={8} />
      <div className="relative z-10 max-w-md w-full text-center glass-emerald rounded-3xl p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D8B66A]/15 border border-[#D8B66A]/35 text-[#D8B66A]">
          <Snowflake className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-white">
          Lost in the Winter Snow
        </h1>
        <p className="mt-3 text-sm text-[#F8F3E8]/75 leading-relaxed">
          We could not find that Christmas celebration or page. Check the invitation link or start a fresh gathering.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto">
              Back Home
            </Button>
          </Link>
          <Link href="/create-event">
            <Button variant="gold" className="w-full sm:w-auto">
              Create an Event
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
