import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RoomState } from "@shared/types";
import { playRandomCelebration } from "@/lib/celebration";
import { useCelebrationOnReveal } from "./useCelebrationOnReveal";

vi.mock("@/lib/celebration", () => ({ playRandomCelebration: vi.fn() }));

function Round({ state }: { state: RoomState }) {
  useCelebrationOnReveal(state);
  return null;
}

describe("celebration on reveal", () => {
  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.mocked(playRandomCelebration).mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each<{ votes: (string | null)[]; celebrations: number }>([
    { votes: [null, "5", "5", null], celebrations: 1 },
    { votes: ["5", "5"], celebrations: 1 },
    { votes: [null, "5"], celebrations: 1 },
    { votes: ["5", null, "8"], celebrations: 0 },
    { votes: [null, null], celebrations: 0 },
  ])("plays $celebrations celebration(s) for $votes", async ({ votes, celebrations }) => {
    const root = createRoot(document.createElement("div"));
    const state: RoomState = {
      id: "room",
      name: "Planning",
      deck: ["5", "8"],
      revealed: false,
      participants: votes.map((vote, index) => ({
        id: String(index),
        displayName: `Participant ${index}`,
        connected: true,
        vote: vote === null ? null : "hidden",
      })),
    };

    try {
      await act(() => root.render(createElement(Round, { state })));
      expect(playRandomCelebration).not.toHaveBeenCalled();

      const revealedState: RoomState = {
        ...state,
        revealed: true,
        participants: state.participants.map((participant, index) => ({ ...participant, vote: votes[index] })),
      };
      await act(() => root.render(createElement(Round, { state: revealedState })));
      expect(playRandomCelebration).toHaveBeenCalledTimes(celebrations);

      await act(() => root.render(createElement(Round, { state: { ...revealedState } })));
      expect(playRandomCelebration).toHaveBeenCalledTimes(celebrations);
    } finally {
      await act(() => root.unmount());
    }
  });
});
