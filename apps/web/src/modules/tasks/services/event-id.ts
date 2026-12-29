// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

// The DOM types claim randomUUID always exists, but it is missing in insecure
// contexts (plain HTTP on the production host), where every mutation would
// throw before reaching the API. Model the runtime; the contract only needs a
// unique string.
interface InsecureContextCrypto {
  randomUUID?: (() => string) | undefined;
}

export function createEventId(): string {
  const crypto: InsecureContextCrypto | undefined = globalThis.crypto;
  return (
    crypto.randomUUID?.() ??
    `event-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
  );
}
