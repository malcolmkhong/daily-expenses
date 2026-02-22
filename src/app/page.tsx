import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">Daily Expenses Tracker</h1>
      <p className="text-lg mb-4">Your expense tracking journey starts here.</p>
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="block p-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
