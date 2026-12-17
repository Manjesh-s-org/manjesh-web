"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <p className="font-display text-xs uppercase tracking-widest text-[#d9ff1c]">
        Service Unavailable
      </p>
      <h1 className="font-display text-4xl lg:text-6xl font-semibold uppercase tracking-tight">
        UNABLE TO LOAD CONTENT
      </h1>
      <p className="font-body text-sm text-[#dbdbd7]/70 max-w-md">
        {error.message ||
          "A database or server connection error occurred. Please check your configuration and try again."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="bg-[#d9ff1c] text-[#0f0f0f] font-display text-lg font-semibold uppercase px-6 py-3 cursor-pointer"
      >
        RETRY
      </button>
    </div>
  );
}
