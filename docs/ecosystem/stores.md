# DancingStore 与 MusicStore

Store 收集和分发实现记录，不吸收实现源码或替代协议。

## DancingStore

管理插件 manifest、registry、官方预置 profile、发现客户端和投稿校验。插件记录包含协议兼容、能力、权限及 ESM 制品；权限集合由 Store schema 约束。

完整类型、客户端、校验函数、manifest 枚举和官方默认 profile 见：[DancingStore API](/ecosystem/dancing-store-api)。

## MusicStore

管理连接器 manifest、registry、校验与发现元数据。连接器公共协议由 MusicConnect 所有；MusicStore 只为兼容旧调用方重导出部分运行时类型。Connector manifest v1 当前包含：

- `id/familyId/variant/authRequirement/platforms` 与展示、发布字段；
- `protocolVersion` 与 capabilities；
- ESM artifact URL、active 版本必需的 `sha256-*` integrity 和可选 `global/china` mirrors；
- 可选 `networkOrigins`、`artworkOrigins` 与 `account` 权限；
- 可选 `discovery.recommendedRegions` 和 `0–100` 的排序优先级；
- release notes、发布时间、标签和状态。

状态为 `active/deprecated/unlisted`。URL 必须为 HTTPS，ID 使用小写 kebab-case，版本与协议范围必须通过 SemVer 校验。

完整 manifest、校验错误、目录 envelope 和 Registry 查询 API 见：[MusicStore API](/ecosystem/music-store-api)。

## 官方分发入口

DancingStore 和 MusicStore 是审核事实源；官方宿主通过 StoreService 的两个 ES256 签名端点消费目录：

```text
GET /v1/catalog/plugins/index.json
GET /v1/catalog/connectors/index.json
```

服务端把通过审核的精确制品预热到 CloudBase Static Hosting 内容寻址缓存，私有 Git Release、Package 或 LFS 仍是制品事实源。宿主不接触私有 Git URL 或凭据。完整签名、缓存、发布、撤回与灾备约束见：[官方 StoreService](/ecosystem/official-store-service)。

官方 catalog profile 允许为空，并使用通用 `publish/withdraw` 条目表达经过评审的期望状态；withdraw 还必须记录原因和时间。StoreService 私有 lifecycle 执行发布、撤回或恢复，每个操作让 sequence 增加一次。公开 envelope 只投影 active 记录；没有 active 条目时，对应 payload 为 `connectors: []` 或 `plugins: []`。这表示没有官方推荐或预装实现，不允许宿主补回历史预置项。符合协议但来自其他 origin/key profile 的目录属于第三方源，即使能够通过自己的签名校验也不能标记为官方。

Store manifest 的 `active/deprecated/unlisted` 或 `published/deprecated/withdrawn` 用于描述记录本身，不等同于官方 catalog lifecycle；只修改 manifest 状态不会替代受保护的 withdraw 操作。撤回缓存默认保留 30 天，清理计划只列出超过保留期且未被 active 条目引用的 key，物理删除需要单独审核。

## 投稿与消费

开发者通过 DancingMusic 账号登录 CLI，完成本地校验、加密上传并创建待审核投稿；GitHub PR 是独立的兼容通道且不需要安装 `gh`。两条路径进入同一审核流水线。宿主只从显式 Store adapter 获取候选版本；没有目录数据时显示不可用，不拼装或猜测下载地址。

普通用户直接使用 App 内置市场，不需要复制官方目录 URL。开发者安装单个连接器、添加第三方市场或受限插件源时，使用 [自定义来源流程](/ecosystem/custom-sources)；通过协议检查不代表官方审核。官方准入和状态变更见：[Store 审核、上架与撤回](/ecosystem/store-review)。

Store 仓库可以公开构建产物供开发与审计，但生产宿主只信任发布配置中的签名 StoreService origin。更新前比较 sequence、版本、协议兼容性和新增权限；下载制品后验证完整性，再由对应运行时事务激活并在失败时回滚。

::: warning Store 校验与生产门槛
MusicStore 对 active 连接器强制 SHA-256 SRI。DancingStore 1.0.0 为兼容旧记录，只在声明镜像时由当前校验器强制 integrity；组织的生产政策仍要求新插件制品提供精确 SHA-256。CLI 本地校验只是预检，最终准入以目标 Store CI 和维护者审核为准。
:::
