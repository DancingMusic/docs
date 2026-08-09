import { defineConfig } from 'vitepress'

function normalizeBase(value: string | undefined): string {
  if (!value) return '/docs/'

  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'DancingMusic 文档',
  description: 'DancingMusic 用户、插件与音乐连接器开发文档',
  base: normalizeBase(process.env.DOCS_BASE_PATH),
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: process.env.DOCS_SITE_URL || 'https://dancingmusic.github.io/docs/'
  },
  head: [
    ['meta', { name: 'theme-color', content: '#7c3aed' }],
    ['meta', { property: 'og:type', content: 'website' }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'DancingMusic',
    nav: [
      { text: '指南', link: '/guide/' },
      { text: 'AI 开发', link: '/guide/ai-development' },
      {
        text: 'API 参考',
        items: [
          { text: 'DancePlugin', link: '/plugins/api-reference' },
          { text: 'MusicConnect', link: '/connectors/api-reference' },
          { text: 'DancingStore', link: '/ecosystem/dancing-store-api' },
          { text: 'MusicStore', link: '/ecosystem/music-store-api' },
          { text: '官方 StoreService', link: '/ecosystem/official-store-service' },
          { text: 'Dev Bridge', link: '/host/dev-bridge' }
        ]
      },
      { text: '生态与发布', link: '/ecosystem/' },
      { text: '宿主', link: '/host/' },
      { text: '协议', link: '/protocols/' }
    ],
    sidebar: [
      {
        text: '开始使用',
        items: [
          { text: '文档首页', link: '/' },
          { text: '指南', link: '/guide/' },
          { text: '使用 AI 一键开发', link: '/guide/ai-development' },
          { text: '从 App 市场安装', link: '/guide/app-market' },
          { text: '添加 QQ / 网易云连接器', link: '/guide/qq-netease-connectors' }
        ]
      },
      {
        text: '扩展开发',
        items: [
          { text: '插件总览', link: '/plugins/' },
          { text: 'DancePlugin 快速开始', link: '/plugins/sdk' },
          { text: 'DancePlugin API', link: '/plugins/api-reference' },
          { text: '插件发布', link: '/plugins/distribution' },
          { text: '插件实现', link: '/plugins/implementations' },
          { text: '音乐连接器总览', link: '/connectors/' },
          { text: 'MusicConnect 快速开始', link: '/connectors/sdk' },
          { text: 'MusicConnect API', link: '/connectors/api-reference' },
          { text: '平台适配策略', link: '/connectors/platforms' },
          { text: '连接器实现', link: '/connectors/implementations' },
          { text: '公开协议', link: '/protocols/' }
        ]
      },
      {
        text: '生态与交付',
        items: [
          { text: 'Store 与 CLI', link: '/ecosystem/' },
          { text: 'Store 总览', link: '/ecosystem/stores' },
          { text: '账号登录与发布', link: '/ecosystem/account-publishing' },
          { text: '官方 StoreService', link: '/ecosystem/official-store-service' },
          { text: '开发者上传与自定义源', link: '/ecosystem/custom-sources' },
          { text: 'Store 审核与撤回', link: '/ecosystem/store-review' },
          { text: 'DancingStore API', link: '/ecosystem/dancing-store-api' },
          { text: 'MusicStore API', link: '/ecosystem/music-store-api' },
          { text: 'dancingmusic.json', link: '/ecosystem/cli-manifest' },
          { text: 'CLI 命令', link: '/ecosystem/cli' },
          { text: '实现目录', link: '/ecosystem/implementations' },
          { text: '发布与升级', link: '/ecosystem/releases' },
          { text: '区域化运营自动化', link: '/ecosystem/regional-automation' }
        ]
      },
      {
        text: '宿主',
        items: [
          { text: '轻量宿主架构', link: '/host/' },
          { text: 'Dev Bridge API', link: '/host/dev-bridge' }
        ]
      }
    ],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/DancingMusic' }],
    footer: {
      message: 'DancingMusic 统一文档站',
      copyright: 'Copyright © DancingMusic contributors'
    },
    notFound: {
      title: '页面不存在',
      quote: '这个地址可能已变更，或文档仍在迁移中。',
      linkLabel: '返回文档首页',
      linkText: '返回首页'
    },
    editLink: {
      pattern: 'https://github.com/DancingMusic/docs/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    },
    lastUpdated: { text: '最后更新于' },
    docFooter: { prev: '上一页', next: '下一页' },
    outline: { label: '页面导航' },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题'
  }
})
