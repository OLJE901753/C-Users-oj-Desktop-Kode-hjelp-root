"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApiHelpers } from "@/lib/api";
import { withAuth } from "@/lib/auth";

const LABELS_DEFAULT = ["Good", "OK", "Fail"];

function QuizPage() {
  const { getQuizNext, postQuizAnswer, getMediaUrl } = useApiHelpers();
  const [item, setItem] = useState<{ media_id: string; s3_path: string; difficulty: number } | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(false);
  const startRef = useRef<number>(0);

  async function loadNext() {
    setFeedback(null);
    const next = await getQuizNext();
    setItem(next);
    const url = await getMediaUrl(next.media_id);
    setImgUrl(url);
    startRef.current = Date.now();
  }

  useEffect(() => { void loadNext(); }, []);

  const labels = useMemo(() => LABELS_DEFAULT, []);

  async function answer(label: string) {
    if (cooldown || !item) return;
    setCooldown(true);
    // Anti-gaming: ignore ultra-fast taps < 500ms
    const latency = Date.now() - startRef.current;
    if (latency < 500) {
      setFeedback('Too fast. Slow down and review.');
      setTimeout(()=>setCooldown(false), 800);
      return;
    }
    const res = await postQuizAnswer({ media_id: item.media_id, selected_label: label });
    setFeedback(`${res.correct ? 'Correct' : 'Try Again'} — ${res.explanation}`);
    setTimeout(async () => { setCooldown(false); await loadNext(); }, 900);
  }

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-xl font-semibold mb-3">Quick Check</h1>
      {imgUrl ? <img src={imgUrl} alt="quiz" className="w-full rounded mb-3"/> : <div className="h-48 bg-gray-200 animate-pulse mb-3"/>}
      <div className="grid grid-cols-3 gap-2">
        {labels.map(l => (
          <button key={l} onClick={()=>void answer(l)} disabled={cooldown} className="px-3 py-2 rounded bg-blue-600 text-white disabled:opacity-50">{l}</button>
        ))}
      </div>
      {feedback && <div className="mt-3 text-sm text-gray-800">{feedback}</div>}
      <div className="mt-4 text-sm text-gray-600">
        Weekly score and streaks coming soon — see <a href="/leaderboard" className="underline">leaderboard</a>.
      </div>
    </div>
  );
}

export default withAuth(QuizPage);


