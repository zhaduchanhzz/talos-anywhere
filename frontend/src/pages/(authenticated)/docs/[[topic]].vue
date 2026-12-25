<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { computed, nextTick, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'

import CodeBlock from '@/components/CodeBlock/CodeBlock.vue'
import TIcon from '@/components/Icon/TIcon.vue'
import PageContainer from '@/components/PageContainer/PageContainer.vue'
import PageHeader from '@/components/PageHeader.vue'
import TSpinner from '@/components/Spinner/TSpinner.vue'
import TAlert from '@/components/TAlert.vue'
import { type DocsContent, docsGroups, docsTopicIds, isDocsTopicId, loadDocs } from '@/docs'
import DocsText from '@/docs/components/DocsText.vue'
import { locale, t } from '@/i18n'
import { useTitle } from '@/methods/title'

definePage({
  name: 'Docs',
})

const route = useRoute('Docs')

const content = shallowRef<DocsContent>()
const failed = shallowRef(false)

watch(
  locale,
  async (target) => {
    try {
      const loaded = await loadDocs(target)

      // The language may have been switched again while loading
      if (target === locale.value) content.value = loaded
    } catch (e) {
      console.error('failed to load the docs', e)
      failed.value = !content.value
    }
  },
  { immediate: true },
)

const topicId = computed(() => (isDocsTopicId(route.params.topic) ? route.params.topic : undefined))
const topic = computed(() => topicId.value && content.value?.[topicId.value])

const neighbour = (offset: number) => {
  const id = topicId.value && docsTopicIds[docsTopicIds.indexOf(topicId.value) + offset]

  return id && content.value ? { id, title: content.value[id].title } : undefined
}

const previous = computed(() => neighbour(-1))
const next = computed(() => neighbour(1))

useTitle(() => topic.value?.title ?? t('Documentation'))

// The router scrolls before the content is there, so scroll to the section once it is
watch(
  [topic, () => route.hash],
  async ([loaded, hash]) => {
    if (!loaded || !hash) return

    await nextTick()
    document.getElementById(hash.slice(1))?.scrollIntoView()
  },
  { immediate: true },
)
</script>

<template>
  <PageContainer class="flex h-full flex-col gap-base">
    <TAlert v-if="failed" title="Failed to Load the Documentation" type="error" />

    <div v-else-if="!content" class="flex justify-center p-section">
      <TSpinner class="size-6" />
    </div>

    <template v-else-if="!route.params.topic">
      <PageHeader title="Documentation" subtitle="How to use Talos Anywhere" />

      <section v-for="group in docsGroups" :key="group.title" class="flex flex-col gap-tight">
        <h2 class="text-sm font-medium text-content-secondary">{{ t(group.title) }}</h2>

        <div class="grid gap-compact sm:grid-cols-2 xl:grid-cols-3">
          <RouterLink
            v-for="id in group.topics"
            :key="id"
            :to="`/docs/${id}`"
            class="flex flex-col gap-micro rounded-md border border-border-default bg-surface-card p-compact transition-colors hover:border-border-accent"
          >
            <span class="text-sm font-medium text-content-emphasis">{{ content[id].title }}</span>
            <span class="text-xs text-content-secondary">{{ content[id].summary }}</span>
          </RouterLink>
        </div>
      </section>
    </template>

    <div v-else class="flex gap-section">
      <nav
        class="flex w-52 shrink-0 flex-col gap-compact self-start text-sm max-lg:hidden"
        aria-label="Documentation topics"
      >
        <RouterLink class="link-primary" to="/docs">All topics</RouterLink>

        <div v-for="group in docsGroups" :key="group.title" class="flex flex-col gap-micro">
          <span class="text-xs text-content-muted">{{ t(group.title) }}</span>
          <RouterLink
            v-for="id in group.topics"
            :key="id"
            :to="`/docs/${id}`"
            class="border-l-2 border-border-default py-micro pl-tight text-content-secondary transition-colors hover:text-content-emphasis aria-[current=page]:border-border-accent aria-[current=page]:text-accent-text"
          >
            {{ content[id].title }}
          </RouterLink>
        </div>
      </nav>

      <article class="flex max-w-3xl min-w-0 grow flex-col gap-section pb-section">
        <RouterLink class="link-primary self-start text-sm lg:hidden" to="/docs">
          All topics
        </RouterLink>

        <TAlert v-if="!topic" title="This page does not exist" type="warn">
          <RouterLink class="link-primary" to="/docs">See all topics</RouterLink>
        </TAlert>

        <template v-else>
          <PageHeader :title="topic.title" :subtitle="topic.summary" class="mb-0" />

          <section
            v-for="section in topic.sections"
            :id="section.id"
            :key="section.heading"
            class="flex scroll-mt-base flex-col gap-compact text-sm/relaxed"
          >
            <h2 class="text-base font-medium text-content-emphasis">{{ section.heading }}</h2>

            <template v-for="(block, index) in section.body" :key="index">
              <p v-if="typeof block === 'string'"><DocsText :text="block" /></p>

              <CodeBlock v-else-if="'code' in block" :code="block.code" :lang="block.lang" />

              <div
                v-else-if="'note' in block"
                class="flex gap-tight rounded-md border border-l-3 border-status-warning-border border-l-status-warning-fill bg-status-warning-surface p-compact"
              >
                <TIcon
                  icon="exclamation-triangle"
                  class="size-4 shrink-0 translate-y-0.5 text-status-warning-default"
                  aria-hidden="true"
                />
                <p class="min-w-0"><DocsText :text="block.note" /></p>
              </div>

              <ol v-else-if="'steps' in block" class="flex list-decimal flex-col gap-tight pl-base">
                <li v-for="step in block.steps" :key="step"><DocsText :text="step" /></li>
              </ol>

              <ul v-else class="flex list-disc flex-col gap-tight pl-base">
                <li v-for="item in block.list" :key="item"><DocsText :text="item" /></li>
              </ul>
            </template>
          </section>

          <nav
            class="flex justify-between gap-compact border-t border-border-default pt-compact text-sm"
            aria-label="Previous and next topic"
          >
            <RouterLink v-if="previous" class="link-primary" :to="`/docs/${previous.id}`">
              ← {{ previous.title }}
            </RouterLink>
            <RouterLink v-if="next" class="link-primary ml-auto" :to="`/docs/${next.id}`">
              {{ next.title }} →
            </RouterLink>
          </nav>
        </template>
      </article>
    </div>
  </PageContainer>
</template>
