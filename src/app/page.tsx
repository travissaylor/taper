import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-green-50 px-6">
      <div className="flex flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-4xl font-semibold tracking-tight text-green-800">
            Taper
          </h1>
          <p className="text-lg text-green-700">
            A calm, private kratom taper tracker.
          </p>
        </div>

        <p className="max-w-sm text-base text-green-600 leading-relaxed">
          Log your doses and cravings. Track your progress. Take it one day at a time.
        </p>

        <Link
          href="/settings"
          className="rounded-full bg-green-600 px-8 py-3 text-white font-medium transition-colors hover:bg-green-700"
        >
          Get started
        </Link>
      </div>
    </main>
  );
}
