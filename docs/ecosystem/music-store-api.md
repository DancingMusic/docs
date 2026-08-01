# MusicStore API

<span class="sdk-badge">@dancingmusic/music-store · 0.6.1</span>

MusicStore 拥有连接器 manifest、校验、目录生成和发现元数据。MusicConnect 才是连接器运行时协议的所有者。

本页对应 `main@eff3fcffaab9113038c18f25c0a05c38160d9b40`：

```bash
npm install github:DancingMusic/MusicStore#eff3fcffaab9113038c18f25c0a05c38160d9b40
```

包根导出数字字面量常量 `CONNECTOR_MANIFEST_SCHEMA_VERSION = 1`，生成 manifest 时应复用该常量：

```ts
export const CONNECTOR_MANIFEST_SCHEMA_VERSION = 1
```

## Store 构建目录

```text
https://dancingmusic.github.io/MusicStore/registry/index.json
https://dancingmusic.github.io/MusicStore/registry/connector-manifest.schema.json
```

这些地址用于开发、schema 发现和公开审计，不是生产宿主的官方信任根。生产宿主通过 `GET /v1/catalog/connectors/index.json` 获取 [StoreService](/ecosystem/official-store-service) 的 ES256 签名 envelope，并在 envelope、sequence、manifest 与制品 SHA-256 全部通过后才展示候选。

普通用户使用 App 内置市场，不填写这个构建目录或 StoreService URL。开发者可以通过公开 HTTPS manifest 添加一个连接器，或通过公开 HTTPS `index.json` 添加第三方市场；GitHub 不是必需。第三方来源只保存在当前设备，详见：[自定义来源 API 与教程](/ecosystem/custom-sources)。

目录 envelope：

```ts
interface ConnectorRegistryIndex {
  schemaVersion: 1
  generatedAt: string
  connectorCount: number
  connectors: ConnectorManifest[]
}
```

`ConnectorRegistryIndex` 目前只是机器 JSON 结构，0.6.1 尚未从包根导出同名 TypeScript 类型。调用方应先检查 envelope，再逐项使用 `assertConnectorManifest()`。

```ts
import {
  ConnectorManifestRegistry,
  assertConnectorManifest,
} from '@dancingmusic/music-store'

const response = await fetch(
  'https://dancingmusic.github.io/MusicStore/registry/index.json',
)
if (!response.ok) throw new Error(`MusicStore HTTP ${response.status}`)

const index = await response.json() as {
  schemaVersion: unknown
  connectors?: unknown[]
}
if (index.schemaVersion !== 1 || !Array.isArray(index.connectors)) {
  throw new Error('Invalid MusicStore index')
}

const connectors = index.connectors.map(value => {
  assertConnectorManifest(value)
  return value
})
const registry = new ConnectorManifestRegistry(connectors)
```

## `ConnectorManifest`

Schema 版本为数字 `1`。

```ts
type ConnectorManifestStatus = 'active' | 'deprecated' | 'unlisted'

interface ConnectorManifestPublisher {
  name: string
  url?: string
}
```

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `schemaVersion` | 是 | 数字 `1` |
| `id/familyId` | 是 | kebab-case 实现 ID 与平台家族 ID |
| `variant` | 是 | `anonymous/account/hybrid` |
| `authRequirement` | 是 | `none/optional/required` |
| `platforms` | 是 | `web`、`desktop`，至少一个 |
| `name/description` | 是 | 展示信息 |
| `publisher/repository/license` | 是 | 来源与许可证 |
| `homepage` | 否 | HTTPS 项目页 |
| `version/protocolVersion` | 是 | 实现 SemVer 与 MusicConnect 兼容范围 |
| `capabilities` | 是 | 至少一个已实现能力 |
| `artifact` | 是 | 固定版本 ESM、SRI 与可选镜像 |
| `releaseNotesUrl/publishedAt` | 否 | 版本说明和实现发布时间 |
| `permissions` | 否 | Worker、封面和账号权限 |
| `discovery` | 否 | 地域推荐排序 |
| `tags` | 否 | 发现标签 |
| `status` | 是 | `active/deprecated/unlisted` |
| `submittedAt/updatedAt` | 是 | Registry 审核时间 |

### 家族和账号约束

- `anonymous` 必须使用 `authRequirement: none`，且不能声明 `login`；
- `account` 必须使用 `authRequirement: required`、声明 `login`，并设置 `permissions.account: true`；
- `optional/required` 授权都要求 `login`；
- 同一平台的匿名版与账号版共享 `familyId`，但使用不同 ID、制品和凭据命名空间。

### Artifact

```ts
interface ConnectorManifestArtifact {
  url: string
  format: 'esm'
  integrity?: `sha256-${string}`
  mirrors?: ConnectorManifestArtifactMirror[]
}

interface ConnectorManifestArtifactMirror {
  region: 'global' | 'china'
  url: string
}
```

- URL 必须是无 URL 凭据的 HTTPS；
- URL 和镜像必须在路径中固定当前 manifest 版本；
- 每个地域最多一个镜像，总数最多两个；
- 声明镜像时必须提供一个覆盖相同字节的 SHA-256 SRI；
- `active` 连接器必须提供 SHA-256 SRI。

### 权限

```ts
interface ConnectorManifestPermissions {
  networkOrigins?: string[]
  artworkOrigins?: string[]
  account?: boolean
}
```

- `networkOrigins` 是连接器 Worker 的审核网络范围；
- 宿主 `main@1e6b4cb` 还会按配置 key 的 URL 语义推断并追加用户网关 origin；这不是逐字段用户批准，也不是稳定协议，连接器不能把它当成 Store 权限；
- 新宿主若允许用户网关扩展来源，应使用明确的批准流程，不能把任意配置字段视为隐式网络权限；
- `artworkOrigins` 只接受去重的精确 HTTPS origin，不能包含路径、查询、fragment 或 URL 凭据；
- `artworkOrigins` 只授权宿主处理连接器返回的真实封面，不扩大 Worker 网络权限；
- `account` 只表示请求宿主协同账号流程，不授予任意网络或 Cookie 访问。

::: warning Schema 与校验器
0.6.1 的 JSON Schema、TypeScript validator 和组织级安全政策仍有少量严格度差异。以 Store CI 和维护者审核的最终结果为准；本地 schema 通过不能替代完整投稿检查。
:::

### 发现

```ts
interface ConnectorManifestDiscovery {
  recommendedRegions?: Array<'mainland' | 'global'>
  priority?: number
}
```

`priority` 必须是 `0–100` 的整数。地域与优先级只影响推荐排序，不能用于自动安装、激活、授权或隐藏其他连接器。

## 官方 catalog profile

官方分发工作流另有一个经过评审的 catalog profile；它不是 0.6.1 包根 API，也不会原样进入公开 registry：

```ts
interface OfficialConnectorCatalogProfile {
  $schema?: string
  schemaVersion: 1
  id: 'official-connectors'
  entries: Array<
    | { id: string; version: string; state: 'publish' }
    | {
        id: string
        version: string
        state: 'withdraw'
        reason: string
        at: string
      }
  >
  updatedAt: string
}
```

`publish` 不能携带 `reason/at`；`withdraw` 必须同时提供非空原因和 UTC 时间。profile 只提供经过审核的发布意图，StoreService 再通过私有 lifecycle 执行 publish、withdraw 或恢复，并为每次操作增加一次 sequence。公开签名 payload 只包含 active 连接器，不包含 profile、撤回条目或内部审计。

`ConnectorManifest.status` 的 `active/deprecated/unlisted` 仍用于描述 Store 记录的发现和维护状态；只修改该字段不会替代官方 lifecycle 的 withdraw 操作。

## 校验 API

```ts
import {
  ConnectorManifestValidationError,
  assertConnectorManifest,
  validateConnectorManifest,
} from '@dancingmusic/music-store'
```

| API | 行为 |
| --- | --- |
| `validateConnectorManifest(value)` | 返回 `{ valid, issues }` |
| `assertConnectorManifest(value)` | 无效时抛出 `ConnectorManifestValidationError` |

issue 包含：

```ts
type ConnectorManifestIssueCode =
  | 'invalid_type'
  | 'missing_field'
  | 'unknown_field'
  | 'invalid_value'
  | 'duplicate_value'

interface ConnectorManifestIssue {
  path: string
  code: ConnectorManifestIssueCode
  message: string
}

interface ConnectorManifestValidationResult {
  valid: boolean
  issues: ConnectorManifestIssue[]
}
```

`ConnectorManifestValidationError.issues` 保留结构化问题列表，适合 UI 或 CI 展示。

## `ConnectorManifestRegistry`

这个类管理已验证的分发记录，不加载连接器制品。

| 方法 | 说明 |
| --- | --- |
| `constructor(manifests?)` | 校验并加入初始记录 |
| `add(manifest)` | 新增；重复 ID 抛错 |
| `replace(manifest)` | 替换已存在的相同 ID；不存在时抛错 |
| `remove(id)` | 删除并返回是否存在 |
| `get(id)` | 返回结构化克隆或 `null` |
| `list(query?)` | 过滤、按 ID 排序并返回克隆 |

```ts
interface ConnectorManifestQuery {
  status?: 'active' | 'deprecated' | 'unlisted'
  capability?: MusicConnectorCapability
  publisher?: string
  keyword?: string
}
```

关键字匹配 ID、名称、说明、发布者和标签，大小写不敏感。

## 运行时兼容 API

MusicStore 仍兼容性重导出 MusicConnect，并提供 `MusicConnectorRegistry`：

| 方法 | 说明 |
| --- | --- |
| `register(connector, config?)` | 初始化后注册 |
| `replace(connector, config?)` | 先初始化候选，成功后替换并销毁旧实例 |
| `unregister(id)` | 销毁并移除 |
| `activate(id)` / `active` | 设置或读取当前实例 |
| `get(id)` / `list()` | 查询实例 |
| `dispose()` | 销毁全部实例 |

新连接器应从 `@dancingmusic/music-connect` 导入协议类型，不要把兼容重导出当成协议所有权。

`MusicConnectorRegistry.register()` 和 `replace()` 只调用 `init(config)`，不传入 `MusicConnectorHostContext`。这个兼容 Registry 不适合依赖 `officialProviderRequest` 的账号连接器；账号运行时必须由实现受控 HostContext 注入的宿主编排。

`MusicStoreClient` 也仍在包中，但它不是机器目录客户端。公开方法面为：

| 方法或属性 | 当前行为 |
| --- | --- |
| `registerConnector(connector)` | 注册运行时连接器 |
| `search(query?)` | 委托当前连接器；没有当前连接器时返回空结果 |
| `getStreamUrl(trackId)` | 委托当前连接器；没有当前连接器时返回 `null` |
| `getLyrics(trackId)` | 方法存在时委托；否则返回 `null` |
| `list(query?)` | 委托当前连接器搜索并返回 tracks |
| `get(trackId)` | 委托当前连接器；没有当前连接器时返回 `null` |
| `createOrder(trackId)` | 返回零金额 `pending` 占位对象 |
| `verifyOrder(orderId)` | 当前始终返回 `null` |
| `connectors` / `config` | 运行时 Registry 与只读摘要 |

当前实现不会请求 Store Registry，`timeoutMs` 没有参与请求，订单方法是历史占位兼容行为。新代码使用 `fetch + assertConnectorManifest + ConnectorManifestRegistry`，不要基于 `createOrder()` 或 `verifyOrder()` 构建功能。

历史兼容类型为：

```ts
interface MusicStoreClientOptions {
  baseUrl: string
  token?: string
  timeoutMs?: number
}

interface MusicOrder {
  orderId: string
  trackId: string
  amount: number
  currency: string
  status: 'pending' | 'paid' | 'failed' | 'refunded'
}
```

继续阅读：[Store 总览](/ecosystem/stores) · [MusicConnect API](/connectors/api-reference) · [自定义来源](/ecosystem/custom-sources) · [审核与撤回](/ecosystem/store-review) · [实现 manifest](/ecosystem/cli-manifest)
