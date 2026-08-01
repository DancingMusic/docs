<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  buildContextCopy,
  buildDevelopmentPrompt,
  inferDevelopmentTarget
} from './ai-development-context'

type CopyKind = 'development' | 'context' | 'link'

const { frontmatter, page } = useData()
const root = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)
const menuOpen = ref(false)
const copyState = ref<'idle' | 'copied' | 'error'>('idle')
let resetTimer: ReturnType<typeof setTimeout> | undefined

const enabled = computed(() => frontmatter.value.aiCopy !== false)
const relativePath = computed(() => page.value.relativePath || '')
const sourceUrl = computed(() =>
  `https://github.com/DancingMusic/docs/blob/main/docs/${relativePath.value}`
)
const target = computed(() => inferDevelopmentTarget(relativePath.value))

function canonicalUrl(): string {
  if (typeof window === 'undefined') return ''
  const url = new URL(window.location.href)
  url.hash = ''
  return url.toString()
}

function articleText(): string {
  if (typeof document === 'undefined') return ''
  const article = document.querySelector<HTMLElement>('.VPDoc .main .vp-doc')
  if (!article) return ''

  const clone = article.cloneNode(true) as HTMLElement
  clone.querySelectorAll('button, script, style, .header-anchor').forEach((element) => element.remove())
  return (clone.innerText || clone.textContent || '').replace(/\n{3,}/g, '\n\n').trim()
}

function copyPayload(kind: CopyKind): string {
  const context = {
    title: page.value.title || 'DancingMusic 文档上下文',
    canonicalUrl: canonicalUrl(),
    sourceUrl: sourceUrl.value,
    target: target.value,
    article: articleText()
  }
  if (kind === 'development') return buildDevelopmentPrompt(context)
  if (kind === 'context') return buildContextCopy(context)
  return context.canonicalUrl
}

async function writeClipboard(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('copy_failed')
}

async function copy(kind: CopyKind): Promise<void> {
  menuOpen.value = false
  try {
    await writeClipboard(copyPayload(kind))
    copyState.value = 'copied'
  } catch {
    copyState.value = 'error'
  }

  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { copyState.value = 'idle' }, 2400)
}

async function toggleMenu(): Promise<void> {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) {
    await nextTick()
    menu.value?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
  }
}

function handleDocumentClick(event: MouseEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) menuOpen.value = false
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !menuOpen.value) return
  menuOpen.value = false
  menuButton.value?.focus()
}

function handleMenuKeydown(event: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const items = Array.from(menu.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') || [])
  if (!items.length) return

  event.preventDefault()
  const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement)
  const nextIndex = event.key === 'Home'
    ? 0
    : event.key === 'End'
      ? items.length - 1
      : event.key === 'ArrowDown'
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length
  items[nextIndex]?.focus()
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleKeydown)
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <section v-if="enabled" ref="root" class="ai-copy" aria-label="AI 开发工具">
    <div class="ai-copy__intro">
      <span class="ai-copy__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img">
          <path d="M12 2.8 13.6 8l5.2 1.6-5.2 1.6L12 16.4l-1.6-5.2-5.2-1.6L10.4 8 12 2.8Z" />
          <path d="m18.4 14.5.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8.8-2.3Z" />
        </svg>
      </span>
      <span>
        <strong>交给 AI 开发</strong>
        <small>复制页面、仓库边界与验收要求</small>
      </span>
    </div>

    <div class="ai-copy__actions">
      <button class="ai-copy__primary" type="button" @click="copy('development')">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="10" height="11" rx="2" />
          <path d="M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" />
        </svg>
        {{ copyState === 'copied' ? '已复制' : copyState === 'error' ? '复制失败' : '复制 AI 开发提示词' }}
      </button>
      <button
        ref="menuButton"
        class="ai-copy__toggle"
        type="button"
        aria-label="更多复制选项"
        aria-haspopup="menu"
        :aria-expanded="menuOpen"
        @click.stop="toggleMenu"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
      </button>

      <div v-if="menuOpen" ref="menu" class="ai-copy__menu" role="menu" @keydown="handleMenuKeydown">
        <button type="button" role="menuitem" @click="copy('development')">
          <strong>开发当前页面</strong><span>包含项目规则、owner 和验收要求</span>
        </button>
        <button type="button" role="menuitem" @click="copy('context')">
          <strong>复制页面上下文</strong><span>标题、链接、目标仓与正文</span>
        </button>
        <button type="button" role="menuitem" @click="copy('link')">
          <strong>复制页面链接</strong><span>当前公开文档的规范地址</span>
        </button>
      </div>
    </div>

    <span class="ai-copy__status" aria-live="polite">
      {{ copyState === 'copied' ? '已写入剪贴板，可直接粘贴到 Codex 或其他 AI。' : copyState === 'error' ? '浏览器拒绝访问剪贴板，请重试或检查站点权限。' : '' }}
    </span>
  </section>
</template>
