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

官方 profile 允许为空。profile 在目录构建时已解析，公开 envelope 的 payload 直接是 Store registry；空 profile 对应 `connectors: []` 或 `plugins: []`。它表示没有官方推荐或预装实现，不允许宿主补回历史预置项。符合协议但来自其他 origin/key profile 的目录属于第三方源，即使能够通过自己的签名校验也不能标记为官方。

## 投稿与消费

开发者通过 CLI 生成标准记录并向所属 Store 提交 PR，不需要安装 `gh`。宿主只从显式 Store adapter 获取候选版本；没有目录数据时显示不可用，不拼装或猜测下载地址。

Store 仓库可以公开构建产物供开发与审计，但生产宿主只信任发布配置中的签名 StoreService origin。更新前比较 sequence、版本、协议兼容性和新增权限；下载制品后验证完整性，再由对应运行时事务激活并在失败时回滚。

::: warning Store 校验与生产门槛
MusicStore 对 active 连接器强制 SHA-256 SRI。DancingStore 1.0.0 为兼容旧记录，只在声明镜像时由当前校验器强制 integrity；组织的生产政策仍要求新插件制品提供精确 SHA-256。CLI 本地校验只是预检，最终准入以目标 Store CI 和维护者审核为准。
:::
