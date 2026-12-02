import { animate } from "animejs/animation";
import { cleanInlineStyles, stagger } from "animejs/utils";
import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

export default function HeroDeck() {
  const deckRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cards = deckRef.current?.querySelectorAll(".hero-card-slot");
    if (!cards?.length || prefersReducedMotion()) return;

    const deal = animate(cards, {
      "--fan": { from: 0, to: 1, ease: "outBack(1.35)" },
      "--deal-x": ["-36px", "0px"],
      "--deal-y": ["28px", "0px"],
      "--deal-turn": ["-14deg", "0deg"],
      "--deal-scale": [0.83, 1],
      opacity: { from: 0, to: 1, duration: 250 },
      delay: stagger(95),
      duration: 620,
      ease: "outCubic",
      onComplete: cleanInlineStyles,
    });

    return () => {
      deal.revert();
    };
  }, []);

  return (
    <div className="hero-deck" ref={deckRef} aria-hidden="true">
      {["3", "8", "13"].map((value) => (
        <div className="hero-card-slot" key={value}>
          <div className="hero-card">
            <span className="hero-card-corner">{value}</span>
            <span className="card-suit" />
            <span className="hero-card-corner">{value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
