// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { ref } from 'vue';

export type BannerType = 'info' | 'success' | 'warning' | 'danger';

interface BannerState {
  isVisible: boolean;
  message: string;
  type: BannerType;
}

// Global reactive state (singleton, shared by every useBanner() caller).
const banner = ref<BannerState>({
  isVisible: false,
  message: '',
  type: 'info',
});

let timeoutId: ReturnType<typeof setTimeout> | null = null;

// eslint-disable-next-line verb/naming-convention
export function useBanner() {
  // duration = 0 (default): sticky, the caller closes it with hideBanner().
  const showBanner = (message: string, type: BannerType = 'info', duration = 0) => {
    banner.value = {
      isVisible: true,
      message,
      type,
    };

    // Clear existing timer if a new banner is triggered quickly.
    if (timeoutId) clearTimeout(timeoutId);

    // Auto-dismiss if duration > 0 (pass 0 for a sticky banner).
    if (duration > 0) {
      timeoutId = setTimeout(() => {
        hideBanner();
      }, duration);
    }
  };

  const hideBanner = () => {
    banner.value.isVisible = false;
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return { banner, showBanner, hideBanner };
}
