import { animate } from "animejs/animation";
import { cleanInlineStyles, stagger } from "animejs/utils";
import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import type { Participant } from "@shared/types";
import { Button } from "@/components/ui/button";
import { prefersReducedMotion } from "@/lib/motion";

interface ParticipantListProps {
  participants: Participant[];
  myParticipantId: string | null;
  revealed: boolean;
  onKick: (participantId: string) => void;
}

export default function ParticipantList({
  participants,
  myParticipantId,
  revealed,
  onKick,
}: ParticipantListProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    if (!revealed || prefersReducedMotion()) return;

    const cards = listRef.current?.querySelectorAll(".vote-face");
    if (!cards?.length) return;

    const flip = animate(cards, {
      perspective: ["180px", "180px"],
      rotateY: [-84, 0],
      duration: 330,
      delay: stagger(Math.min(42, 150 / Math.max(1, cards.length - 1))),
      ease: "outCubic",
      onComplete: cleanInlineStyles,
    });

    return () => {
      flip.revert();
    };
  }, [revealed]);


  return (
    <aside className="app-panel participants-panel" aria-labelledby="participants-title">
      <h2 id="participants-title">Participants ({participants.length})</h2>
      <ul className="participants-list" ref={listRef}>
        {participants.map((p) => {
          const isMe = p.id === myParticipantId;
          const hasVoted = p.vote !== null;
          const status = p.connected ? (hasVoted ? "Voted" : "Not voted") : "Offline";

          return (
            <li className="participant-row" key={p.id}>
              <span className="participant-avatar" aria-hidden="true">
                {Array.from(p.displayName)[0]?.toUpperCase()}
              </span>
              <div className="participant-info">
                <p className="participant-name">
                  {p.displayName}
                  {isMe && <span> (you)</span>}
                </p>
                <span className="participant-status" data-ready={p.connected && hasVoted}>{status}</span>
              </div>
              {revealed && hasVoted ? (
                <span className="participant-card vote-face" aria-label={`Vote: ${p.vote}`}>
                  {p.vote}
                </span>
              ) : (
                <span className="participant-card vote-back" data-voted={hasVoted} aria-hidden="true">
                  <span className="card-suit" />
                </span>
              )}
              {!isMe && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="remove-participant"
                  onClick={() => onKick(p.id)}
                  title={`Remove ${p.displayName}`}
                  aria-label={`Remove ${p.displayName}`}
                >
                  <X aria-hidden="true" />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
