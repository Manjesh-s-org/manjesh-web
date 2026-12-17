import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex flex-col items-center justify-center px-6 text-center space-y-6">
      <h1 className="font-display text-[120px] lg:text-[200px] font-semibold leading-none tracking-[-0.06em] text-[#d9ff1c]">
        404
      </h1>
      <p className="font-display text-[24px] lg:text-[36px] font-semibold uppercase tracking-[-0.03em] max-w-xl">
        OOPS! LOOKS LIKE YOU’RE LOST. LET’S GET YOU BACK ON TRACK.
      </p>
      <Link
        href="/"
        className="bg-[#d9ff1c] text-[#0f0f0f] font-display text-[20px] font-semibold uppercase px-8 py-3.5 hover:bg-[#e7ff63] transition-colors"
      >
        BACK HOME
      </Link>
    </main>
  );
}
