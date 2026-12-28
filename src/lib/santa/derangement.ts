import crypto from "node:crypto";

export interface ExclusionPair {
  participant_id: string;
  excluded_participant_id: string;
}

export interface AssignmentPair {
  giver_participant_id: string;
  receiver_participant_id: string;
}

export class ImpossibleDrawError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImpossibleDrawError";
  }
}

function cryptoShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Generates a cryptographically randomized Secret Santa derangement respecting all exclusion rules.
 * Uses randomized bipartite matching (Kuhn's augmenting-path algorithm with MRV ordering and
 * crypto-shuffled candidate lists) so that:
 * 1. Every participant gives to and receives from exactly one unique participant.
 * 2. No participant draws themselves.
 * 3. No configured exclusion is violated.
 * 4. If a valid assignment exists, it is guaranteed to be found; otherwise ImpossibleDrawError is thrown.
 */
export function generateSecretSantaDerangement(
  participantIds: string[],
  exclusions: ExclusionPair[] = []
): AssignmentPair[] {
  const uniqueIds = Array.from(new Set(participantIds));
  const n = uniqueIds.length;

  if (n < 2) {
    throw new ImpossibleDrawError("At least 2 active participants are required for a Secret Santa draw.");
  }

  const excludedMap = new Map<string, Set<string>>();
  for (const id of uniqueIds) {
    excludedMap.set(id, new Set([id])); // self-exclusion is always enforced
  }
  for (const ex of exclusions) {
    if (excludedMap.has(ex.participant_id) && excludedMap.has(ex.excluded_participant_id)) {
      excludedMap.get(ex.participant_id)!.add(ex.excluded_participant_id);
    }
  }

  // Build randomized adjacency lists for each giver
  const candidates = new Map<string, string[]>();
  for (const giver of uniqueIds) {
    const blocked = excludedMap.get(giver)!;
    const allowed = uniqueIds.filter((receiver) => !blocked.has(receiver));
    if (allowed.length === 0) {
      throw new ImpossibleDrawError(
        "One or more participants have no eligible recipients due to exclusion rules."
      );
    }
    candidates.set(giver, cryptoShuffle(allowed));
  }

  // Verify every participant can receive from at least one giver
  const incomingCount = new Map<string, number>();
  for (const id of uniqueIds) incomingCount.set(id, 0);
  for (const [, list] of candidates) {
    for (const r of list) {
      incomingCount.set(r, (incomingCount.get(r) ?? 0) + 1);
    }
  }
  for (const [, count] of incomingCount) {
    if (count === 0) {
      throw new ImpossibleDrawError(
        "One or more participants cannot be drawn by anyone due to exclusion rules."
      );
    }
  }

  // Order givers with random tie-breaking, prioritizing most-constrained givers first
  const randomizedGivers = cryptoShuffle(uniqueIds).sort(
    (a, b) => candidates.get(a)!.length - candidates.get(b)!.length
  );

  // receiver -> giver
  const matchReceiverToGiver = new Map<string, string>();
  const matchGiverToReceiver = new Map<string, string>();

  function tryAugment(giver: string, visitedReceivers: Set<string>): boolean {
    const allowed = candidates.get(giver)!;
    for (const receiver of allowed) {
      if (visitedReceivers.has(receiver)) continue;
      visitedReceivers.add(receiver);

      const currentGiver = matchReceiverToGiver.get(receiver);
      if (!currentGiver || tryAugment(currentGiver, visitedReceivers)) {
        matchReceiverToGiver.set(receiver, giver);
        matchGiverToReceiver.set(giver, receiver);
        return true;
      }
    }
    return false;
  }

  for (const giver of randomizedGivers) {
    if (!tryAugment(giver, new Set())) {
      throw new ImpossibleDrawError(
        "No valid Secret Santa assignment exists with the current exclusion rules. Please relax one or more exclusions."
      );
    }
  }

  return uniqueIds.map((giver) => ({
    giver_participant_id: giver,
    receiver_participant_id: matchGiverToReceiver.get(giver)!,
  }));
}

export function validateDerangement(
  participantIds: string[],
  assignments: AssignmentPair[],
  exclusions: ExclusionPair[] = []
): { valid: boolean; reason?: string } {
  const uniqueIds = new Set(participantIds);
  if (assignments.length !== uniqueIds.size) {
    return { valid: false, reason: "Assignment count does not match participant count" };
  }

  const givers = new Set<string>();
  const receivers = new Set<string>();
  const blocked = new Set(
    exclusions.map((e) => `${e.participant_id}->${e.excluded_participant_id}`)
  );

  for (const pair of assignments) {
    if (!uniqueIds.has(pair.giver_participant_id) || !uniqueIds.has(pair.receiver_participant_id)) {
      return { valid: false, reason: "Assignment references unknown participant" };
    }
    if (pair.giver_participant_id === pair.receiver_participant_id) {
      return { valid: false, reason: "Self-assignment detected" };
    }
    if (blocked.has(`${pair.giver_participant_id}->${pair.receiver_participant_id}`)) {
      return { valid: false, reason: "Exclusion rule violated" };
    }
    if (givers.has(pair.giver_participant_id)) {
      return { valid: false, reason: "Duplicate giver detected" };
    }
    if (receivers.has(pair.receiver_participant_id)) {
      return { valid: false, reason: "Duplicate receiver detected" };
    }
    givers.add(pair.giver_participant_id);
    receivers.add(pair.receiver_participant_id);
  }

  if (givers.size !== uniqueIds.size || receivers.size !== uniqueIds.size) {
    return { valid: false, reason: "Missing giver or receiver" };
  }

  return { valid: true };
}
