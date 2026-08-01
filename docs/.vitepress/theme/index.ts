import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import AiDevelopmentCopy from './AiDevelopmentCopy.vue'
import './custom.css'
import './ai-development-copy.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(AiDevelopmentCopy)
  })
}
