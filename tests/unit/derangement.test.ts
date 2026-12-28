import { describe, expect, it } from "vitest";
import {
  generateSecretSantaDerangement,
  ImpossibleDrawError,
  validateDerangement,
} from "@/lib/santa/derangement";

function makeIds(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `participant-${i + 1}`);
}

describe("Secret Santa Derangement Algorithm", () => {
  it.each([2, 3, 10, 50, 100])(
    "produces a valid, complete derangement for %i participants",
    (count) => {
      const ids = makeIds(count);
      const assignments = generateSecretSantaDerangement(ids);
      const result = validateDerangement(ids, assignments);
      expect(result.valid).toBe(true);
      expect(assignments).toHaveLength(count);
    }
  );

  it("respects mutual partner exclusions for 10 participants", () => {
    const ids = makeIds(10);
    const exclusions = [
      { participant_id: ids[0], excluded_participant_id: ids[1] },
      { participant_id: ids[1], excluded_participant_id: ids[0] },
      { participant_id: ids[2], excluded_participant_id: ids[3] },
      { participant_id: ids[3], excluded_participant_id: ids[2] },
      { participant_id: ids[4], excluded_participant_id: ids[5] },
      { participant_id: ids[5], excluded_participant_id: ids[4] },
    ];

    for (let run = 0; run < 20; run++) {
      const assignments = generateSecretSantaDerangement(ids, exclusions);
      const check = validateDerangement(ids, assignments, exclusions);
      expect(check.valid).toBe(true);
    }
  });

  it("throws ImpossibleDrawError when fewer than 2 participants exist", () => {
    expect(() => generateSecretSantaDerangement(["only-one"])).toThrow(ImpossibleDrawError);
    expect(() => generateSecretSantaDerangement([])).toThrow(ImpossibleDrawError);
  });

  it("throws ImpossibleDrawError when exclusions leave no valid matching", () => {
    const ids = makeIds(3);
    // In a 3-person group, if A cannot give to B, and B cannot give to A,
    // wait: A->C, C->B, B->C (invalid because C gets two). Actually A->C, B->C impossible!
    const exclusions = [
      { participant_id: ids[0], excluded_participant_id: ids[1] },
      { participant_id: ids[1], excluded_participant_id: ids[0] },
      { participant_id: ids[0], excluded_participant_id: ids[2] },
    ];
    expect(() => generateSecretSantaDerangement(ids, exclusions)).toThrow(ImpossibleDrawError);
  });

  it("throws ImpossibleDrawError for 4 participants where two pairs cannot match outside each other", () => {
    // A and B can only give to C; impossible for both to give to C
    const ids = makeIds(4);
    const exclusions = [
      { participant_id: ids[0], excluded_participant_id: ids[1] },
      { participant_id: ids[0], excluded_participant_id: ids[3] },
      { participant_id: ids[1], excluded_participant_id: ids[0] },
      { participant_id: ids[1], excluded_participant_id: ids[3] },
    ];
    expect(() => generateSecretSantaDerangement(ids, exclusions)).toThrow(ImpossibleDrawError);
  });
});
