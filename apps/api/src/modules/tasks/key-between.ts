// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

const POSITION_WIDTH = 15;
// exclusive upper bound: keys stay fixed-width so their lexicographic order
// is their numeric order (migration 0003 pads the same way)
const MAX_POSITION = 10n ** BigInt(POSITION_WIDTH);

// The key strictly between two neighbor keys; null means the open end of the
// column. shortcut: keys run out once two neighbors become adjacent — a
// board would then need a renumbering pass, never reached at demo scale.
export function keyBetween(left: string | null, right: string | null): string {
  const lowerBound = left === null ? 0n : BigInt(left) + 1n;
  const upperBound = right === null ? MAX_POSITION - 1n : BigInt(right) - 1n;
  if (lowerBound > upperBound) {
    throw new Error('no position left between the neighboring tasks');
  }
  const midpoint = (lowerBound + upperBound) / 2n;
  return midpoint.toString().padStart(POSITION_WIDTH, '0');
}
