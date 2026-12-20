<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'

const { Layout } = DefaultTheme
</script>

<template>
  <main id="main-content">
    <Layout />
    <nav class="site-trust-links" aria-label="Project and legal links">
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms</a>
      <a href="/feed.xml">RSS</a>
    </nav>
  </main>
</template>

<style scoped>
.site-trust-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem 1.5rem;
  padding: 1rem;
  font-size: 0.85rem;
  border-top: 1px solid var(--vp-c-divider);
}
.site-trust-links a {
  color: var(--vp-c-text-2);
}
.site-trust-links a:hover {
  color: var(--vp-c-brand-1);
}
</style>
