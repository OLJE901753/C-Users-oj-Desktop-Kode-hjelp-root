import Link from "next/link";

export default function Home() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">HITEC</h1>
      <div className="grid gap-3">
        <Link href="/scan" className="underline">Scan</Link>
        <Link href="/quiz" className="underline">Quiz</Link>
        <Link href="/best-practices" className="underline">Best Practices</Link>
        <Link href="/specs" className="underline">Specs</Link>
        <Link href="/leaderboard" className="underline">Leaderboard</Link>
      </div>
    </div>
  );
}
