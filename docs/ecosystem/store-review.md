# Store 审核、上架与撤回

DancingStore 和 MusicStore 是官方审核事实源，StoreService 只负责把审核结果签名和分发。提交 PR、CI 通过或使用 DancingMusic 组织仓库都不等于已经上架；只有进入最新有效官方签名目录的记录才会出现在 App 官方市场。

## 首次审核与上架

1. **开发者预检**：构建自包含 ESM，运行协议/契约测试，生成固定 SemVer 制品和 SHA-256。
2. **提交 Store**：通过已登录的 CLI 加密上传不可变可执行制品并创建 `pending_review` 投稿，或使用兼容 Store PR 提交 manifest；两条路径都不上传实现源码或凭据。
3. **机器审核**：CI 校验 schema、唯一 ID、版本、协议范围、平台、capabilities、permissions、许可证、HTTPS 和摘要格式。
4. **制品审核**：从固定版本下载，核对体积与 SHA-256，拒绝重定向到可变版本、凭据 URL、额外网络来源或与 manifest 不一致的字节。
5. **人工审核**：维护者检查来源、许可证、权限最小化、账号流程、内容合规、用户文案和风险提示。账号型实现需要额外检查凭据隔离和宿主登录边界。
6. **批准入档**：合并 Store 记录，并在官方 catalog profile 中用 `state: publish` 声明准备发布的精确 ID 与版本。profile 可以为空；Store 中存在记录不自动代表进入当前官方目录。
7. **缓存预热**：受保护 CI 从私有 Git 冷源读取精确制品，验 SHA-256 后发布到内容寻址缓存。
8. **签名上架**：生成更高 sequence 的两个 StoreService envelope，原子发布并从官方端点回读验证。
9. **App 验收**：在市场检查展示、安装、权限确认、更新、卸载和离线恢复；账号型实现还需完成受支持平台的真实授权测试。

任一步骤失败都不能推进官方目录。连接器上限为 5 MiB，Dancing 插件上限为 10 MiB。

发布人资料由账号服务注入，不接受 manifest 自报的账号 ID、验证状态或官方状态。
`pending_review`、`approved` 与 `published` 是不同状态；审核批准不等于 HTTP 请求已
直接修改签名目录，最终发布只能由受保护 operator/CI 完成。

## 更新已有实现

每次更新都按新版本重新审核，不能覆盖既有内容寻址 URL：

- 增加 capability、network origin、账号权限或宿主动作属于权限升级，App 必须重新提示；
- 摘要变化必须同时提升版本；同一版本不同字节视为供应链异常；
- 更新 Store 记录时保留原审核历史和下架原因；
- 新版本发布失败时，官方目录继续引用上一安全版本。

## 官方 profile 与发布生命周期

两个 Store 的官方 catalog profile 使用同一套通用条目状态：

```ts
type OfficialCatalogEntry =
  | { id: string; version: string; state: 'publish' }
  | {
      id: string
      version: string
      state: 'withdraw'
      reason: string
      at: string
    }
```

- `publish` 只声明经过审核、准备进入官方目录的精确 ID 与版本，不能携带 `reason/at`；
- `withdraw` 必须携带非空原因和 UTC 时间，用于把审核事实明确传给受保护发布流程；
- MusicStore profile 的 `schemaVersion` 是数字 `1`、ID 为 `official-connectors`；DancingStore profile 的 `schemaVersion` 是字符串 `"1"`、ID 为 `official-plugins`；
- profile 是经过评审的期望状态，不是公开目录，也不包含发布 actor、缓存 key 或完整审计历史。

StoreService 的私有 catalog lifecycle 才是实际发布控制面。首次发布必须选择已审核的 Store source snapshot；撤回必须记录 actor、reason 和 at；恢复上架是重新执行一次 `publish`，可以复用仍在保留期内的已审核 source snapshot，也可以使用新的审核输入。每次 publish 或 withdraw 都让 sequence **恰好增加一次**，新版本发布还会自动撤回同 ID 的旧活动版本。

所有动态导入、发布、下架与恢复写操作都只能走受保护的内部接口：HTTPS 与
bearer 鉴权之外，请求和响应必须按 [StoreService 内部写接口加密契约](/ecosystem/official-store-service#内部写接口加密契约)
使用 AES-256-GCM，并通过 timestamp 时间窗与 nonce 原子 claim 防重放。公开目录
GET 只承载已签名 active 投影，不提供写入口。生产 nonce claim 必须跨实例持久化；
replay guard 故障时写操作 fail-closed，并返回加密 `503`。

公开签名 payload 只包含 lifecycle 中仍为 active 的条目，不包含 withdraw 条目、actor、原因、source snapshot 或审计日志。

## 常规下架

常规下架不能只修改旧 manifest 的 `unlisted`、`withdrawn` 或 `deprecated`：这些字段继续表达 Store 记录本身的发现、维护或迁移状态，但不会单独触发官方 StoreService 撤回。

1. 在官方 catalog profile 中为精确 ID 与版本提交 `state: withdraw`、`reason` 和 `at`；
2. 受保护流程以维护者 actor 执行 lifecycle withdraw；
3. StoreService 将 sequence 增加一次，并发布只保留 active 条目的新签名目录；
4. 若要同时提示迁移或停止维护，再按对应 Store schema 更新 manifest 的 `deprecated/unlisted/withdrawn` 状态和替代方案。

下架不会静默删除用户本地配置、歌单、插件设置或凭据。若实现仍可安全运行，已经安装的摘要固定版本可以继续使用；来源移除后不再授权新安装或更新。

撤回制品的预热缓存默认保留 30 天。清理计划只返回已经超过保留期、处于 withdrawn 且未被任何 active 条目引用的缓存 key；物理删除仍是单独的受保护运维或 CI 步骤，不能由公开目录请求触发。

## 恢复上架

恢复不是撤销一次状态提交，而是一次新的审核：

1. 说明原下架原因和修复证据；
2. 重新运行 Store、协议、制品、权限和平台测试；
3. 若制品字节改变，发布新 SemVer 与新 SHA-256，不复用旧 URL；
4. 维护者重新批准 profile 的 `publish` 条目；
5. StoreService 执行 lifecycle publish，并将 sequence 增加一次；
6. 在 App 市场验证恢复项不会越权替换用户本地版本。

## 紧急撤销

发现恶意代码、凭据泄漏、远程执行、违法内容或严重供应链问题时：

1. 冻结该实现的 Store 合并和缓存导入权限；
2. 为受影响 ID 与版本提交带原因和时间的 `withdraw` 条目，由私有 lifecycle 发布只含 active 条目的新目录；
3. 标记受影响的全部 ID、版本和 SHA-256，阻止新的安装和更新；
4. 必要时由宿主安全策略阻止已安装制品继续运行，并向用户说明卸载、清凭据或升级步骤；
5. 法律或安全要求必须删除时，在签名目录撤回后再清理 Static Hosting 缓存和私有 Git 冷源；
6. 若目录签名 key 受影响，执行 [StoreService 密钥轮换](/ecosystem/official-store-service#密钥轮换)，不能只删除目录文件；
7. 保存受限审计记录，公开公告不得包含凭据、私有仓库地址或可利用细节。

紧急撤销不能通过降低 sequence 回滚旧目录，也不能让客户端接受未签名替代文件。

## 第三方来源

第三方 Store 可制定自己的审核流程，但不能使用“DancingMusic 官方审核”标记。App 对第三方来源只做协议、安全形状、权限和制品检查，并要求用户确认；这些检查不等于官方人工审核。

继续阅读：[官方 StoreService](/ecosystem/official-store-service) · [添加自定义来源](/ecosystem/custom-sources) · [发布与升级](/ecosystem/releases)
