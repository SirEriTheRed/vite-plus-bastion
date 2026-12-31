<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<template>
  <div class="text-text" :class="{ dark: isDark }">
    <a href="#main" class="sr-only absolute top-0 left-0 focus:not-sr-only">Skip to main</a>

    <Header :items="navItems" class="w-screen">
      <ProjectPicker />
    </Header>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { Header, type NavItem } from '../shared/header';
import { useDark } from '@vueuse/core';

import ProjectPicker from '../modules/tasks/components/ProjectPicker.vue';

const isDark = useDark();

const navItems: NavItem[] = [
  {
    label: 'Services',
    to: '/services',
    description:
      'From strategy to operations, we help you reinvent your business through technology.',
    sections: [
      {
        label: 'Strategy & Transformation',
        items: [
          { label: 'Consulting', to: '/services/consulting' },
          {
            label: 'Digital Transformation',
            to: '/services/digital-transformation',
          },
          { label: 'Business Strategy', to: '/services/business-strategy' },
          { label: 'Operating Models', to: '/services/operating-models' },
        ],
      },
      {
        label: 'Applications & Technology',
        items: [
          { label: 'Cloud Services', to: '/services/cloud' },
          {
            label: 'Application Development',
            to: '/services/application-development',
          },
          { label: 'Data & AI', to: '/services/data-ai' },
          { label: 'Cybersecurity', to: '/services/cybersecurity' },
        ],
      },
      {
        label: 'Operations',
        items: [
          {
            label: 'Intelligent Operations',
            to: '/services/intelligent-operations',
          },
          {
            label: 'Business Process Services',
            to: '/services/business-process',
          },
          { label: 'Supply Chain', to: '/services/supply-chain' },
        ],
      },
      {
        label: 'Enterprise Platforms',
        items: [
          { label: 'ERP', to: '/services/erp' },
          { label: 'CRM', to: '/services/crm' },
          { label: 'SAP', to: '/services/sap' },
        ],
      },
      {
        label: 'Engineering & R&D',
        items: [
          { label: 'Product Engineering', to: '/services/product-engineering' },
          { label: 'Embedded Systems', to: '/services/embedded-systems' },
          { label: 'Quality Engineering', to: '/services/quality-engineering' },
        ],
      },
    ],
  },
  {
    label: 'Industries',
    to: '/industries',
    sections: [
      {
        label: 'Financial Services',
        items: [
          { label: 'Banking', to: '/industries/banking' },
          { label: 'Insurance', to: '/industries/insurance' },
          { label: 'Capital Markets', to: '/industries/capital-markets' },
        ],
      },
      {
        label: 'Manufacturing',
        items: [
          { label: 'Automotive', to: '/industries/automotive' },
          { label: 'Aerospace & Defense', to: '/industries/aerospace' },
          {
            label: 'Industrial Products',
            to: '/industries/industrial-products',
          },
        ],
      },
      {
        label: 'Public Sector',
        items: [
          { label: 'Government', to: '/industries/government' },
          { label: 'Healthcare', to: '/industries/healthcare' },
          { label: 'Education', to: '/industries/education' },
        ],
      },
      {
        label: 'Energy & Utilities',
        items: [
          { label: 'Oil & Gas', to: '/industries/oil-gas' },
          { label: 'Utilities', to: '/industries/utilities' },
          { label: 'Renewables', to: '/industries/renewables' },
        ],
      },
      {
        label: 'Retail & Consumer',
        items: [
          { label: 'Retail', to: '/industries/retail' },
          { label: 'Consumer Products', to: '/industries/consumer-products' },
          { label: 'Travel & Hospitality', to: '/industries/travel' },
        ],
      },
    ],
  },
  {
    label: 'Tasks',
    to: '/tasks',
    description: 'A kanban style task app, the main template example.',
  },
  {
    label: 'Careers',
    to: '/careers',
    description: 'Join a diverse team of people shaping the future of technology.',
    sections: [
      {
        label: 'Life at Bastion',
        items: [
          { label: 'Culture', to: '/careers/culture' },
          { label: 'Benefits', to: '/careers/benefits' },
          { label: 'Learning & Development', to: '/careers/learning' },
        ],
      },
      {
        label: 'Join us',
        items: [
          { label: 'Open Roles', to: '/careers/open-roles' },
          { label: 'Students & Graduates', to: '/careers/graduates' },
          { label: 'Experienced Professionals', to: '/careers/experienced' },
        ],
      },
      {
        label: 'Why Bastion',
        items: [
          { label: 'Awards', to: '/careers/awards' },
          { label: 'Testimonials', to: '/careers/testimonials' },
          { label: 'Diversity & Inclusion', to: '/careers/diversity' },
        ],
      },
      {
        label: 'Application',
        items: [
          { label: 'Hiring Process', to: '/careers/hiring-process' },
          { label: 'FAQ', to: '/careers/faq' },
          { label: 'Contact Recruiting', to: '/careers/contact' },
        ],
      },
    ],
  },
];
</script>
