# MusicConnect API 参考

<span class="sdk-badge">@dancingmusic/music-connect · 0.4.0</span>

本页对应协议仓 `main@a07c7956cf140cba02a3a06e2a984c8b989b1f9d` 的公开导出。生产项目应固定版本标签或完整提交。

```bash
npm install github:DancingMusic/MusicConnect#a07c7956cf140cba02a3a06e2a984c8b989b1f9d
```

## 公开导出

| 分组 | 导出 |
| --- | --- |
| 核心 | `MusicConnector`、`MusicConnectorMeta`、`MusicConnectorHostContext`、`ConnectorConfigField` |
| 能力与平台 | `MusicConnectorCapability`、`MusicConnectorVariant`、`MusicConnectorAuthRequirement`、`MusicConnectorHost` |
| 曲目 | `MusicListQuery`、`MusicTrack`、`MusicSearchResult`、`MusicStreamInfo`、`MusicLyrics`、`LyricLine` |
| 播放权益 | `MusicTrackAvailability`、`MusicTrackAccess`、`MusicTrackBadge`、`MusicTrackEntitlement`、`MusicTrackEntitlementState`、`MusicTrackPreview` |
| 歌单 | `MusicPlaylist`、`MusicPlaylistList`、`MusicPlaylistQuery` |
| 收藏 | `MusicFavoriteTracksQuery`、`MusicFavoriteTrackList`、`MusicFavoriteMutationResult` |
| 登录 | `MusicConnectorLoginStatus`、`MusicConnectorLoginIntent`、`MusicConnectorLoginFlow`、`MusicConnectorLoginActionType`、`MusicConnectorLoginCookieProvider`、`MusicConnectorLoginRequest`、`MusicConnectorLoginCookieCapture`、`MusicConnectorLoginAction`、`MusicConnectorMembership`、`MusicConnectorLoginResult` |

## `MusicConnector`

```ts
interface MusicConnector {
  readonly meta: MusicConnectorMeta
  init?(config?: Record<string, unknown>, host?: MusicConnectorHostContext): Promise<void>
  dispose?(): void
  search(query: MusicListQuery): Promise<MusicSearchResult>
  getTrack(trackId: string): Promise<MusicTrack | null>
  getStreamUrl(trackId: string): Promise<MusicStreamInfo | null>
  getLyrics?(trackId: string): Promise<MusicLyrics | null>
  login?(request?: MusicConnectorLoginRequest): Promise<MusicConnectorLoginResult>
  listPlaylists?(query?: MusicPlaylistQuery): Promise<MusicPlaylistList>
  getPlaylistTracks?(
    playlistId: string,
    opts?: { page?: number; pageSize?: number },
  ): Promise<MusicSearchResult>
  listFavoriteTracks?(query?: MusicFavoriteTracksQuery): Promise<MusicFavoriteTrackList>
  setTrackFavorite?(
    trackId: string,
    favorite: boolean,
  ): Promise<MusicFavoriteMutationResult>
}
```

### 生命周期与必需方法

| 成员 | 必需 | 说明 |
| --- | --- | --- |
| `meta` | 是 | 身份、版本、平台、能力和配置 schema |
| `init(config, host)` | 否 | 宿主在注册或替换前调用；只读取本安装的配置和受控宿主上下文 |
| `search(query)` | 是 | 返回标准分页搜索结果 |
| `getTrack(trackId)` | 是 | 找不到时返回 `null` |
| `getStreamUrl(trackId)` | 是 | 当前不可播放时返回 `null` |
| `dispose()` | 否 | 释放当前实例持有的资源 |

替换实现时，宿主应先初始化候选实例，成功后再切换并销毁旧实例。连接器不能创建第二套宿主状态数据库。

## 能力与方法映射

| capability | 对应方法或语义 |
| --- | --- |
| `search` | `search()` |
| `stream` | `getStreamUrl()` |
| `lyrics` | `getLyrics()` |
| `playlist` | `listPlaylists()`、`getPlaylistTracks()` |
| `login` | `login()` |
| `favorites-read` | `listFavoriteTracks()` |
| `favorites-write` | `setTrackFavorite()` |
| `user-library` | 兼容能力；不自动代表收藏读写 |
| `recommendations` | 推荐语义声明；当前协议没有额外专用方法 |

只声明实际实现并经过契约测试的能力。`favorites-read` 与 `favorites-write` 必须分别声明。

## `MusicConnectorMeta`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 运行时稳定实现 ID；kebab-case 是 MusicStore 发布要求 |
| `familyId` | `string?` | 同平台匿名版和账号版共享的家族 ID |
| `variant` | `(anonymous \| account \| hybrid)?` | 安全边界变体 |
| `authRequirement` | `(none \| optional \| required)?` | 是否要求账号 |
| `supportedHosts` | `(web \| desktop)[]?` | 协议当前公开的平台集合 |
| `name` | `string` | 展示名称 |
| `icon` | `string?` | 展示图标 |
| `description` | `string?` | 简短说明 |
| `version` | `string` | 实现 SemVer |
| `capabilities` | `MusicConnectorCapability[]` | 能力声明 |
| `configSchema` | `ConnectorConfigField[]?` | 由宿主渲染的非执行配置 schema |

这些家族字段在运行时协议中为兼容旧实现而可选，但发布到 MusicStore manifest v1 时全部必需。Store manifest 是发布和权限事实来源；运行时 `meta` 不能扩大 Store 已审核的平台、能力或权限。

### 配置字段

```ts
interface ConnectorConfigField {
  key: string
  label: string
  type?: 'text' | 'url' | 'password'
  required?: boolean
  placeholder?: string
  default?: string
  help?: string
}
```

Cookie、Token、密码和 API key 可以由用户或受控登录流程提交，但不能进入 URL、日志、Store、诊断或普通持久化。`type: 'password'` 目前只是 UI 展示类型，协议 0.4.0 还没有显式 secret 标志；`default` 绝不能包含真实秘密。

::: warning 当前字段命名约束
当前宿主按字段 key 是否具有 `cookie/token/secret/password/credential/authorization/api-key/music-key` 等语义识别秘密，再按安装 ID 存入保险库。未匹配的字段即使使用 `type: 'password'`，也可能被当作普通配置。连接器应使用明确的秘密字段名；后续协议仍需增加显式 secret 分类。
:::

## 查询与分页

```ts
interface MusicListQuery {
  page?: number
  pageSize?: number
  keyword?: string
  genre?: string
}

interface MusicSearchResult {
  tracks: MusicTrack[]
  total: number
  page: number
  pageSize: number
}
```

页码、页大小和 `total` 必须反映当前调用的标准化结果。连接器应返回稳定的平台前缀 ID，例如 `netease:123456`。

歌单查询：

```ts
interface MusicPlaylistQuery {
  category?: string
  page?: number
  pageSize?: number
  sort?: 'hot' | 'new' | 'trending'
}
```

## 曲目、播放与歌词

```ts
interface MusicTrack {
  id: string
  title: string
  artist: string
  album?: string
  coverUrl?: string
  durationSec: number
  price?: number
  currency?: string
  version?: string
  createdAt?: string
  updatedAt?: string
  access?: MusicTrackAccess
}
```

`coverUrl` 必须是平台返回或由连接器按平台规则构造的真实封面 URL。宿主只可根据 MusicStore 审核过的 `permissions.artworkOrigins` 做安全转换，不能按实现 ID 猜测 URL。

`durationSec` 明确使用秒。协议 0.4.0 尚未规定 `price/currency` 的金额单位、`bitrate` 的单位或 `createdAt/updatedAt` 的格式；在协议固化前只能把它们作为实现自述的兼容字段。

```ts
interface MusicStreamInfo {
  url: string
  format: string
  bitrate?: number
  expiresAt?: number
}

interface MusicLyrics {
  text: string
  translated?: string
  timeline?: Array<{ time: number; text: string; translated?: string }>
}
```

现有官方实现通常把 `expiresAt` 作为 Unix epoch 毫秒、歌词 `time` 作为秒，但 MusicConnect 0.4.0 的类型源码尚未正式规定这两个单位。实现必须在自己的契约测试和说明中保持一致，调用方不能只凭字段名换算。

## 播放权益元数据

`MusicTrack.access` 只描述可展示的目录与权益事实，不包含凭据或权益证明。

```ts
interface MusicTrackBadge {
  kind: string
  label: string
  reason?: string
}

interface MusicTrackEntitlement {
  kind: string
  state: 'granted' | 'required' | 'unknown'
  tier?: string
}

interface MusicTrackPreview {
  available: boolean
  startMs?: number
  endMs?: number
}

interface MusicTrackAccess {
  availability:
    | 'playable'
    | 'preview'
    | 'membership-required'
    | 'copyright-restricted'
    | 'region-restricted'
    | 'unavailable'
  requiredMembership?: string
  label?: string
  reason?: string
  badges?: MusicTrackBadge[]
  entitlement?: MusicTrackEntitlement
  preview?: MusicTrackPreview
}
```

| 字段 | 值 |
| --- | --- |
| `availability` | `playable`、`preview`、`membership-required`、`copyright-restricted`、`region-restricted`、`unavailable` |
| `requiredMembership` | 平台展示的会员层级 |
| `label` / `reason` | 安全、简短、可直接展示的说明 |
| `badges` | 开放 kind、标签和可选原因 |
| `entitlement` | `kind`、`granted/required/unknown`、可选 tier |
| `preview` | 是否有试听以及可选起止毫秒 |

`membership-required` 不等于连接器可以绕过会员限制；宿主只能按账号真实权益使用可用播放地址。

## 歌单

```ts
interface MusicPlaylist {
  id: string
  name: string
  description?: string
  coverUrl?: string
  trackCount?: number
  curator?: string
  externalUrl?: string
}
```

`listPlaylists()` 返回 `MusicPlaylistList`，结构与搜索分页一致但数组字段为 `playlists`。`getPlaylistTracks()` 返回标准 `MusicSearchResult`。

## 收藏同步

读取：

```ts
interface MusicFavoriteTrackList {
  tracks: MusicTrack[]
  total: number
  page: number
  pageSize: number
  syncedAt?: number
}
```

写入：

```ts
interface MusicFavoriteMutationResult {
  trackId: string
  favorite: boolean
  changed?: boolean
  syncedAt?: number
}
```

`setTrackFavorite(trackId, favorite)` 是幂等的“设为目标状态”，不是切换命令。重复提交相同状态必须安全。`syncedAt` 使用 Unix epoch 毫秒。

## 登录协议

### 请求

```ts
interface MusicConnectorLoginRequest {
  intent?: 'status' | 'start' | 'continue' | 'cancel' | 'logout'
  flowId?: string
  input?: Record<string, unknown>
}
```

### 结果

状态为：

```text
unsupported | anonymous | pending | authenticated | expired | error
```

流程为：

```text
qr | oauth | browser | device-code | manual-token | custom
```

`MusicConnectorLoginResult` 可返回：

- `flow`、`flowId`、`expiresAt`、`nextPollMs`；
- `actions`；
- 只读用户摘要和会员摘要；
- 安全的人类可读 `message`；
- 只包含非敏感值的 `configPatch`。

```ts
interface MusicConnectorLoginResult {
  status: MusicConnectorLoginStatus
  flow?: MusicConnectorLoginFlow
  flowId?: string
  actions?: MusicConnectorLoginAction[]
  user?: { id?: string; name?: string; avatarUrl?: string }
  membership?: MusicConnectorMembership
  message?: string
  expiresAt?: number
  nextPollMs?: number
  configPatch?: Record<string, unknown>
}
```

action 类型：

| 类型 | 用途 |
| --- | --- |
| `qr` | 二维码 payload 或图片 |
| `open-url` | OAuth、浏览器、device-code 或官方页面 |
| `manual-input` | 使用 `ConnectorConfigField[]` 请求输入 |
| `message` | 只读提示 |

action 精确字段：

```ts
interface MusicConnectorLoginAction {
  type: 'qr' | 'open-url' | 'manual-input' | 'message'
  label?: string
  qrUrl?: string
  imageUrl?: string
  url?: string
  cookieCapture?: MusicConnectorLoginCookieCapture
  fields?: ConnectorConfigField[]
  message?: string
}
```

```ts
interface MusicConnectorLoginCookieCapture {
  provider?: 'netease' | 'qq-music' | 'kugou' | 'apple-music' | 'custom' | string
  url?: string
  title?: string
  partition?: string
  domains?: string[]
  requiredCookieNames?: string[]
  playbackCookieNames?: string[]
  cookieNames?: string[]
  warmupUrl?: string
  message?: string
}
```

这些字段是跨宿主的协议表达，不代表远端 bundle 获得登录窗口授权。生产宿主必须只允许连接器选择宿主内置的 provider preset；远端提供的 URL、域名、Cookie 名、partition 和 warmup 不能扩展 preset。

会员摘要：

```ts
interface MusicConnectorMembership {
  active: boolean
  label?: string
  tier?: string
  expiresAt?: number
}
```

`expiresAt` 的单位在协议 0.4.0 中尚未正式规定，实现需要自行说明。

协议允许桌面端根据 `cookieCapture.provider` 选择宿主内置 preset，并在隔离 session 打开官方页面。实际 URL、允许域名、Cookie 名称、partition 和 warmup 都必须来自该 host-owned preset；连接器不能覆盖这些安全边界，也不能读取其他安装的会话。Web 端不能跨站捕获第三方 HttpOnly Cookie。

## 受控宿主上下文

```ts
interface MusicConnectorHostContext {
  officialProviderRequest?<T = unknown>(
    operation: string,
    params?: Record<string, unknown>,
  ): Promise<T>
}
```

账号连接器可在 `init(config, host)` 中获得这个可选上下文。它只接受宿主审核的 operation ID 和结构化参数：

- 连接器不能提交任意 URL、Header、Cookie 或重定向策略；
- operation 可用范围由具体宿主版本和平台适配器决定；
- 缺少方法或 operation 不受支持时，连接器可以安全 reject；登录流程可返回 `status: 'error'` 和不含秘密的说明；
- 该能力不是通用网络代理，也不能转发到用户配置的匿名网关。

::: info 宿主版本能力
支持账号渠道的桌面宿主版本注册 host-owned QQ 音乐/网易云登录 preset，并通过受控 provider bridge 将审核 operation 暴露给隔离 Worker。连接器仍不能提供任意 URL、Cookie 范围或请求策略。旧版或未声明能力的平台必须按方法缺失或 operation 不支持处理，不承诺账号登录。具体连接器是否已上线、可安装和可用，以当前签名 Store 目录与发行说明为准。
:::

## 错误与空结果

协议当前没有统一错误类：

- 找不到曲目或当前无播放地址时返回 `null`；
- 正常的空搜索或空歌单返回结构完整的空分页结果；
- 配置缺失、上游失败或协议响应无效时可以 reject Promise，但错误信息不能包含凭据、完整上游响应或播放 URL；
- 调用方必须按可选方法和 capability 做能力检测。

## 安全边界

- 连接器由宿主管理，视觉插件不能调用。
- 生产制品必须是不可变 ESM，并由 MusicStore 提供 SHA-256 SRI 与权限。
- Store 审核的 `networkOrigins` 是稳定权限来源。宿主 `main@1e6b4cb` 还会按配置 key 的 URL 语义推断并追加来源，但这不是逐字段用户批准，也不是稳定协议能力；连接器和新宿主都不应依赖该私有行为。
- `artworkOrigins` 只授权宿主处理返回的真实封面，不扩大 Worker 网络权限。
- 登录、退出、卸载和恢复默认时，凭据生命周期由宿主负责。
- 公开 Pages 和文档示例不得接收真实 Cookie、Token 或密码。

## Store 来源与侧载

实现 MusicConnect 接口只证明运行时形状，不证明发布者或制品可信：

- 官方连接器由 App 内置 StoreService endpoint 提供，必须同时通过 ES256 envelope、固定 `keyId`、sequence、MusicStore manifest 和 artifact SHA-256 校验；
- 单个第三方连接器使用公开 HTTPS manifest，两步检查结果绑定精确输入；输入改变后必须重新检查；
- 第三方市场使用公开 HTTPS `index.json`，保存市场不会自动安装数组中的连接器；
- GitHub 不是协议要求。repository、manifest、index 和 artifact 可以位于其他公开 HTTPS 服务，但版本与字节必须不可变，并提供精确 SHA-256；
- 第三方账号型实现和缺少上游摘要的实现需要额外确认，且不会获得官方来源身份。

协议允许宿主在兼容侧载中首次下载后本地固定摘要，但这不能替代发布者提供 SHA-256，也不满足官方准入。完整教程见：[添加单连接器与自定义 Store 源](/ecosystem/custom-sources)。

继续阅读：[SDK 快速开始](/connectors/sdk) · [MusicStore API](/ecosystem/music-store-api) · [自定义来源](/ecosystem/custom-sources) · [平台适配策略](/connectors/platforms)
