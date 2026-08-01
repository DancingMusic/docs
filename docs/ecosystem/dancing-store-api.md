# DancingStore API

<span class="sdk-badge">@dancingmusic/dancing-store · 1.0.0</span>

DancingStore 是插件 manifest、官方默认组合和发现客户端的事实来源，不定义 DancePlugin 运行时，也不保存插件源码。

本页对应 `main@074500c0ba44ea117c5886fae0cb7111fdfbffe2`：

```bash
npm install github:DancingMusic/DancingStore#074500c0ba44ea117c5886fae0cb7111fdfbffe2
```

## 包导出

| 子路径 | 内容 |
| --- | --- |
| `@dancingmusic/dancing-store` | TypeScript 类型、客户端和校验函数 |
| `@dancingmusic/dancing-store/registry.json` | 构建生成的插件索引 |
| `@dancingmusic/dancing-store/official-defaults.json` | 构建生成的官方默认 profile |
| `@dancingmusic/dancing-store/manifest.schema.json` | 插件 manifest JSON Schema |
| `@dancingmusic/dancing-store/official-defaults.schema.json` | 官方默认 profile JSON Schema |

`official-defaults.json` 是构建产物，不保证存在于 Git 仓库的原始 `dist/` 路径。通过包子路径或本地构建消费，不要拼接一个未经发布的 raw URL。

Store 仓库的开发/审计目录可读取：

```text
https://raw.githubusercontent.com/DancingMusic/DancingStore/main/dist/registry.json
```

该地址不是生产宿主的官方信任根。生产宿主通过 `GET /v1/catalog/plugins/index.json` 获取 [StoreService](/ecosystem/official-store-service) 的 ES256 签名 envelope；其中每个生产制品 URL 必须固定版本并指向已验摘要的内容寻址缓存。

普通用户使用 App 内置 Dance 市场，不填写目录 URL。旧 `PluginRegistry` 自定义源仅属于开发者兼容工作流，不能宣称拥有官方 StoreService provenance，见：[自定义来源与侧载](/ecosystem/custom-sources)。

## Schema 常量

包根导出三个字符串字面量常量，适合生成文件和调用方避免手写版本号：

```ts
export const PLUGIN_MANIFEST_SCHEMA_VERSION = '1'
export const PLUGIN_REGISTRY_SCHEMA_VERSION = '1'
export const OFFICIAL_DEFAULTS_SCHEMA_VERSION = '1'
```

## `DancingStoreClient`

```ts
import { DancingStoreClient } from '@dancingmusic/dancing-store'

const store = new DancingStoreClient({
  registryUrl:
    'https://raw.githubusercontent.com/DancingMusic/DancingStore/main/dist/registry.json',
})

await store.refresh()
const plugins = await store.list({
  capability: 'audio-reactive',
  status: 'published',
})
const plugin = await store.get('dance-plugin-mineradio')
```

### 构造选项

```ts
interface DancingStoreClientOptions {
  registryUrl: string
  fetch?: typeof globalThis.fetch
}
```

自定义 `fetch` 适合测试、缓存或受控网络环境。缺少 `registryUrl` 或 fetch 实现时构造函数会抛错。

### 方法

| 方法 | 返回 | 行为 |
| --- | --- | --- |
| `refresh()` | `Promise<PluginRegistryIndex>` | 重新请求、校验并缓存目录 |
| `list(query?)` | `Promise<PluginManifest[]>` | 按状态、标签、能力和关键字过滤 |
| `get(pluginId)` | `Promise<PluginManifest \| null>` | 按 ID 查询 |
| `config` | `{ registryUrl, loaded }` | 只读客户端状态 |

`list()` 和 `get()` 在尚未加载时会自动执行 `refresh()`。HTTP 非成功状态、索引结构错误或任一 manifest 无效时会 reject。

### 查询

```ts
interface PluginRegistryQuery {
  keyword?: string
  tag?: string
  capability?: PluginCapability
  status?: 'published' | 'deprecated' | 'withdrawn'
}
```

关键字匹配 ID、名称、摘要和标签，大小写不敏感。

## `PluginManifest`

`schemaVersion` 是字符串字面量 `"1"`，与 MusicStore 和 CLI manifest 使用的数字 `1` 不同。

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `$schema` | 否 | 编辑器提示用 schema URL |
| `schemaVersion` | 是 | `"1"` |
| `id/name/summary/version` | 是 | kebab-case ID、展示信息和 SemVer |
| `publisher` | 是 | `{ name, url }`，URL 必须 HTTPS |
| `repository` | 是 | HTTPS 源码仓 |
| `license` | 是 | `{ name, url, commercialUse }` |
| `compatibility` | 是 | 协议包、协议范围和可选宿主范围 |
| `distribution` | 是 | 固定版本 HTTPS ESM 制品 |
| `releaseNotesUrl/publishedAt` | 否 | 版本说明和实现发布时间 |
| `capabilities/permissions/tags` | 是 | 经 Store 枚举和格式校验 |
| `status` | 是 | `published/deprecated/withdrawn` |
| `submittedAt/updatedAt` | 是 | ISO 8601 UTC 时间 |

公开辅助类型对应这些嵌套结构：

```ts
interface PluginPublisher {
  name: string
  url: string
}

interface PluginLicense {
  name: string
  url: string
  commercialUse: boolean
}

interface PluginCompatibility {
  protocolPackage: '@dancingmusic/plugin-sdk'
  protocolVersion: string
  hostVersion?: string
}
```

### 能力

`PluginCapability` 的可选值：

```text
audio-reactive
cover-art
lyrics
playlist
host-actions
pointer-interaction
settings
```

### 权限

`PluginPermission` 的可选值：

```text
host-actions:playback
host-actions:navigation
network
storage
```

权限是审核和用户提示元数据，不是插件沙箱。插件当前与宿主 renderer 处于同一 JavaScript 上下文，安装前仍需审查来源和制品。

### 分发

```ts
interface PluginDistribution {
  url: string
  format: 'esm'
  integrity?: string
  mirrors?: PluginDistributionMirror[]
}

interface PluginDistributionMirror {
  region: 'global' | 'china'
  url: string
}
```

- URL 必须使用 HTTPS，并固定到 manifest 版本或完整提交；
- 禁止 `main/master/head`；
- 每个地域最多一个镜像；
- 声明镜像时当前校验器强制 `integrity`；
- 校验器当前接受 SHA-256/384/512 SRI。

::: warning 完整性门槛
组织的生产安全政策要求新生产制品提供精确 SHA-256 SRI。DancingStore 1.0.0 的兼容 schema 尚未对所有无镜像旧记录强制 integrity；通过旧 schema 不等于满足最新宿主生产门槛。
:::

## 校验 API

```ts
import {
  assertPluginManifest,
  buildRegistryIndex,
  validatePluginManifest,
} from '@dancingmusic/dancing-store'
```

| API | 说明 |
| --- | --- |
| `validatePluginManifest(value)` | 返回 `{ valid, issues[] }`，不抛出校验错误 |
| `assertPluginManifest(value)` | 无效时抛出合并后的 `Error`，并收窄类型 |
| `buildRegistryIndex(manifests)` | 校验唯一 ID、按 ID 排序并生成索引 |

`ManifestValidationIssue` 包含 JSON 路径和消息。`buildRegistryIndex()` 的 `generatedAt` 取所有记录中最大的 `updatedAt`。

```ts
interface ManifestValidationResult {
  valid: boolean
  issues: ManifestValidationIssue[]
}
```

## 官方 catalog profile

官方分发工作流使用独立于 legacy defaults 的 catalog profile；它不会原样进入公开 registry：

```ts
interface OfficialPluginCatalogProfile {
  $schema?: string
  schemaVersion: '1'
  id: 'official-plugins'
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

`publish` 不能携带 `reason/at`；`withdraw` 必须同时提供非空原因和 UTC 时间。profile 是评审后的期望状态，StoreService 私有 lifecycle 才执行 publish、withdraw 和恢复，并为每次操作增加一次 sequence。公开签名 payload 只包含 active 插件，不包含 profile、撤回条目或内部审计。

`PluginManifest.status` 的 `published/deprecated/withdrawn` 继续描述 Store 记录的发布或维护状态；只修改该字段不会替代官方 lifecycle 的 withdraw 操作。

## Legacy 官方默认 profile

```ts
interface OfficialDefaultPlugin {
  id: string
  version: string
  order: number
  installMode: 'preinstalled' | 'recommended'
  updatePolicy: 'notify'
}

interface OfficialDefaultsProfile {
  $schema?: string
  schemaVersion: '1'
  id: 'official-defaults'
  channel: 'stable' | 'beta'
  revision: string
  defaultPluginId: string
  plugins: OfficialDefaultPlugin[]
  updatedAt: string
}
```

- profile 只能引用 Registry 中 `published` 且版本完全相同的插件；
- ID、顺序不能重复；
- `defaultPluginId` 必须引用 profile 内的插件；
- `preinstalled` 允许 Release 携带独立制品作为离线 seed，不代表源码属于宿主；
- 当前升级策略只允许 `notify`。

相关 API：

| API | 说明 |
| --- | --- |
| `assertOfficialDefaultsProfile(profile, manifests)` | 校验插件条目、唯一 ID/顺序、默认 ID 和 Registry 版本/状态关系 |
| `buildOfficialDefaultsProfile(profile, manifests)` | 校验后按 `order` 排序 |

::: warning 当前断言范围
`assertOfficialDefaultsProfile()` 不是完整的 JSON Schema 校验器：1.0.0 当前不检查 profile 的 `schemaVersion/id/channel/revision/updatedAt`，也不检查条目的 `installMode/updatePolicy`。不可信输入应先通过 `official-defaults.schema.json`，再调用该函数做 Registry 交叉校验。
:::

`OfficialDefaultsProfile` 是历史默认组合模型，不等同于新的 `official-plugins` catalog profile。StoreService 不把任何 profile 或 `defaultPluginId` 加入公开 envelope；没有 active lifecycle 条目时，payload 中 `plugins: []` 是合法空目录，不得触发宿主恢复历史默认插件。

## Registry 结构

```ts
interface PluginRegistryIndex {
  schemaVersion: '1'
  generatedAt: string
  plugins: PluginManifest[]
}
```

Registry 不包含实现源码、凭据、订单或授权记录。`DancePluginConfig.price` 只是协议兼容字段，新插件应使用 `0`；DancingStore 没有商品、支付或订单 API。

继续阅读：[Store 总览](/ecosystem/stores) · [DancePlugin API](/plugins/api-reference) · [自定义来源](/ecosystem/custom-sources) · [审核与撤回](/ecosystem/store-review) · [实现 manifest](/ecosystem/cli-manifest)
