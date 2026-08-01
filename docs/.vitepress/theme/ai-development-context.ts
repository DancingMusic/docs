export interface DevelopmentTarget {
  owner: string
  workspace: string
  boundary: string
}

export interface PageDevelopmentContext {
  title: string
  canonicalUrl: string
  sourceUrl: string
  target: DevelopmentTarget
  article: string
}

export function inferDevelopmentTarget(path: string): DevelopmentTarget {
  if (path.startsWith('plugins/')) {
    return target(
      '独立 DancePlugin-* 实现仓；只有公共协议变化才进入 DancePlugin',
      'submodules/plugins/DancePlugin-* / submodules/protocols/DancePlugin',
      '插件只消费宿主快照与 DanceHostActions，不直接访问连接器、凭据或通用 Electron IPC。'
    )
  }
  if (path.startsWith('connectors/')) {
    return target(
      '独立 MusicConnect-* 实现仓；只有公共协议变化才进入 MusicConnect',
      'submodules/connectors/MusicConnect-* / submodules/protocols/MusicConnect',
      '平台请求、登录和数据适配留在连接器；Host 只保留通用编排、凭据保险库和窄平台能力。'
    )
  }
  if (path.startsWith('host/')) {
    return target(
      'DancingMusic Host 对应 feature',
      'submodules/host/DancingMusic',
      'Host 保持轻量，不吸收插件或连接器实现源码；平台能力通过 typed adapter 暴露。'
    )
  }
  if (path.includes('dancing-store')) {
    return target(
      'DancingStore',
      'submodules/stores/DancingStore',
      'Store 管理审核后的实现记录和 profile，不承载实现源码、Host 运行状态或支付交易。'
    )
  }
  if (path.includes('music-store')) {
    return target(
      'MusicStore',
      'submodules/stores/MusicStore',
      'Store 管理审核后的连接器记录和 profile，不拥有 MusicConnect 协议或本机安装状态。'
    )
  }
  if (path.includes('official-store-service') || path.includes('store-review') || path.includes('account-publishing')) {
    return target(
      'StoreService + MusicStore/DancingStore + CLI 的跨仓发布链',
      'submodules/services/StoreService / submodules/stores/* / submodules/tools/CLI',
      'submission 审核、Store accepted metadata、official profile、签名 catalog 和设备安装是不同事实。'
    )
  }
  if (path.includes('cli')) {
    return target(
      'DancingMusic CLI',
      'submodules/tools/CLI',
      'CLI 负责脚手架、校验和投稿，不承载 Host/扩展运行时，也不能持有目录签名私钥。'
    )
  }
  if (path.startsWith('ecosystem/')) {
    return target(
      '先按 Store / StoreService / CLI 事实归属完成边界判定',
      'submodules/stores/* / submodules/services/StoreService / submodules/tools/CLI',
      '目录发现、审核、发布、签名、安装和激活必须保持独立状态与 owner。'
    )
  }
  return target(
    '先在 DancingMusic/AI 根架构中判定，再进入唯一 owner 仓',
    'DancingMusic-AI aggregate workspace',
    '文档是公开投影，不是运行时事实源；先核对 OpenSpec、当前代码和能力成熟度。'
  )
}

export function buildContextCopy(context: PageDevelopmentContext): string {
  return [
    `# ${context.title}`,
    '',
    `- 公开页面：${context.canonicalUrl}`,
    `- 文档源码：${context.sourceUrl}`,
    `- 建议 owner：${context.target.owner}`,
    `- 工作区位置：${context.target.workspace}`,
    '',
    context.article
  ].join('\n')
}

export function buildDevelopmentPrompt(context: PageDevelopmentContext): string {
  return [
    '# DancingMusic AI 开发任务',
    '',
    '请以当前仓库的实际代码、OpenSpec 和 AGENTS.md 为准，基于下面的公开文档实现或完善对应能力。不要只给方案；在边界明确后完成实现、风险相称的验证和交付说明。',
    '',
    '## 开始前',
    '',
    '1. 如果位于 DancingMusic-AI 聚合工作区，先读根 README、AGENTS.md、openspec/README.md、ARCHITECTURE.md 和 AI_DEVELOPMENT.md。',
    '2. 进入目标子仓后继续读取该仓 AGENTS.md、OpenSpec 和 README，检查 Git 状态并保留现有改动。',
    '3. 先确认业务域、唯一事实源、目标平台、信任边界和非目标；不明确时先修正规范，不把功能暂塞进 Host、shared 或 StoreService。',
    '4. 文档可能描述 Proposed/Implemented 而非 Released 能力；必须核对当前代码、版本、部署和真实用户路径证据。',
    '',
    '## 路由信息',
    '',
    `- 文档标题：${context.title}`,
    `- 公开页面：${context.canonicalUrl}`,
    `- 文档源码：${context.sourceUrl}`,
    `- 建议 owner：${context.target.owner}`,
    `- 工作区位置：${context.target.workspace}`,
    `- 关键边界：${context.target.boundary}`,
    '',
    '## 实现要求',
    '',
    '- 把页面描述转换成可验收 requirements；区分当前行为与目标行为。',
    '- 复用现有协议和设计系统，不复制扩展实现进 Host，不创建第二事实源。',
    '- 涉及公开协议、数据库、身份、信任根、新服务或职责迁移时，先更新 OpenSpec/ADR。',
    '- 覆盖成功、拒绝、降级、回滚和秘密不泄露路径；可见交互需验证真实渲染结果。',
    '- 最终报告修改仓库、验证证据、兼容/迁移事项和仍未完成的生产条件。',
    '',
    '## 当前页面公开内容',
    '',
    context.article
  ].join('\n')
}

function target(owner: string, workspace: string, boundary: string): DevelopmentTarget {
  return { owner, workspace, boundary }
}
