# DancingStore 与 MusicStore

Store 收集和分发实现记录，不吸收实现源码或替代协议。

## DancingStore

管理插件 manifest、registry、官方预置 profile、发现客户端和投稿校验。插件记录包含协议兼容、能力、权限及 ESM 制品；权限集合由 Store schema 约束。

## MusicStore

管理连接器 manifest、registry、查询客户端与连接器公共契约。Connector manifest v1 当前包含：

- `id/familyId/variant/authRequirement/platforms` 与展示、发布字段；
- `protocolVersion` 与 capabilities；
- ESM artifact URL、active 版本必需的 `sha256-*` integrity 和可选 `global/china` mirrors；
- 可选 `networkOrigins` 与 `account` 权限；
- release notes、发布时间、标签和状态。

状态为 `active/deprecated/unlisted`。URL 必须为 HTTPS，ID 使用小写 kebab-case，版本与协议范围必须通过 SemVer 校验。

## 投稿与消费

开发者通过 CLI 生成标准记录并向所属 Store 提交 PR，不需要安装 `gh`。宿主只从显式 Store adapter 获取候选版本；没有目录数据时显示不可用，不拼装或猜测下载地址。

MusicStore 的在线机器目录为 `https://dancingmusic.github.io/MusicStore/registry/index.json`。更新前比较版本、协议兼容性和新增权限；下载制品后验证完整性，再由连接器运行时事务激活并在失败时回滚。
