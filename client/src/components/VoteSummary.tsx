import { animate } from "animejs/animation";
import { cleanInlineStyles } from "animejs/utils";
import { useLayoutEffect, useRef } from "react";
import type { Participant } from "@shared/types";
import { prefersReducedMotion } from "@/lib/motion";

interface VoteSummaryProps {
  participants: Participant[];
}

export default function VoteSummary({ participants }: VoteSummaryProps) {
  const resultsRef = useRef<HTMLElement>(null);
  const votes = participants
    .map((p) => p.vote)
    .filter((v): v is string => v !== null);
  const hasVotes = votes.length > 0;

  useLayoutEffect(() => {
    const results = resultsRef.current;
    if (!hasVotes || !results || prefersReducedMotion()) return;

    const entrance = animate(results, {
      opacity: [0, 1],
      y: [8, 0],
      delay: 100,
      duration: 280,
      ease: "outCubic",
      onComplete: cleanInlineStyles,
    });

    return () => {
      entrance.revert();
    };
  }, [hasVotes]);

  if (!hasVotes) return null;

  // Count frequency
  const counts: Record<string, number> = {};
  for (const v of votes) {
    counts[v] = (counts[v] || 0) + 1;
  }

  // Numeric votes for average
  const numericVotes = votes
    .map((v) => parseFloat(v))
    .filter((n) => !isNaN(n));

  const average =
    numericVotes.length > 0
      ? numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length
      : null;

  return (
    <section className="vote-results" aria-labelledby="results-title" ref={resultsRef}>
      <h3 id="results-title">Results</h3>
      {average !== null && (
        <dl className="result-average">
          <dt>Average</dt>
          <dd>{average.toFixed(1)}</dd>
        </dl>
      )}

      {/* Vote distribution */}
      <ul className="vote-distribution" aria-label="Vote distribution">
        {Object.entries(counts)
          .sort(([a], [b]) => {
            const na = parseFloat(a);
            const nb = parseFloat(b);
            if (!isNaN(na) && !isNaN(nb)) return na - nb;
            return a.localeCompare(b);
          })
          .map(([value, count]) => (
            <li key={value}>
              <strong>{value}</strong>
              <span>×{count}</span>
            </li>
          ))}
      </ul>
    </section>
  );
}
