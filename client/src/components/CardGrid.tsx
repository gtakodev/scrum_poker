import { animate } from "animejs/animation";
import { cleanInlineStyles, stagger } from "animejs/utils";
import { Coffee } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

interface CardGridProps {
  deck: string[];
  myVote: string | null | undefined;
  revealed: boolean;
  onVote: (value: string) => void;
}

export default function CardGrid({
  deck,
  myVote,
  revealed,
  onVote,
}: CardGridProps) {
  const deckRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cards = deckRef.current?.querySelectorAll(".estimate-card");
    if (revealed || !cards?.length || prefersReducedMotion()) return;

    const deal = animate(cards, {
      "--estimate-deal-y": ["9px", "0px"],
      opacity: [0.55, 1],
      duration: 270,
      delay: stagger(18),
      ease: "outCubic",
      onComplete: cleanInlineStyles,
    });

    return () => {
      deal.revert();
    };
  }, [revealed]);

  useLayoutEffect(() => {
    if (myVote == null || prefersReducedMotion()) return;

    const selected = deckRef.current?.querySelector('button[aria-pressed="true"]');
    if (!selected) return;

    const pulse = animate(selected, {
      "--vote-pulse": [
        { from: 1, to: 1.08, duration: 110, ease: "outQuad" },
        { to: 1, duration: 190, ease: "outCubic" },
      ],
      onComplete: cleanInlineStyles,
    });

    return () => {
      pulse.revert();
    };
  }, [myVote]);

  return (
    <section className="board-deck" aria-labelledby="deck-title">
      <h2 id="deck-title">{revealed ? "Votes revealed" : "Select your estimate"}</h2>
      <p>{revealed ? "Choose another card to adjust your vote." : "Your vote stays hidden until the team reveals."}</p>
      <div className="estimate-deck" ref={deckRef}>
        {deck.map((value) => {
          const isCoffee = value === "☕";
          return (
            <button
              key={value}
              type="button"
              onClick={() => onVote(value)}
              className="estimate-card"
              aria-pressed={myVote === value}
              aria-label={isCoffee ? "Coffee break" : undefined}
            >
              {isCoffee ? <Coffee aria-hidden="true" /> : (
                <>
                  <span>{value}</span>
                  <span className="card-suit" aria-hidden="true" />
                </>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
