// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

interface NavLink {
  label: string;
  to: string;
}

export interface NavItem extends NavLink {
  description?: string;
  sections?: { label: string; items: NavLink[] }[];
}
