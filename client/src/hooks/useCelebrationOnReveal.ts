import { useEffect, useRef } from "react";
import type { RoomState } from "@shared/types";
import { playRandomCelebration } from "@/lib/celebration";

export function useCelebrationOnReveal(roomState: RoomState | null) {
  const previous = useRef<RoomState | null>(null);
  const stop = useRef<ReturnType<typeof playRandomCelebration>>(null);

  useEffect(() => {
    if (!roomState?.revealed || previous.current?.id !== roomState.id) {
      stop.current?.();
      stop.current = null;
    } else if (!previous.current.revealed) {
      const votes = roomState.participants.flatMap(({ vote }) => (vote === null ? [] : [vote]));
      if (new Set(votes).size === 1) {
        stop.current = playRandomCelebration();
      }
    }

    previous.current = roomState;
  }, [roomState]);

  useEffect(() => () => stop.current?.(), []);
}
