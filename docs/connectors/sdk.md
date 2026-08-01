# MusicConnect 连接器协议

<span class="sdk-badge">@dancingmusic/music-connect · 0.4.0</span>

MusicConnect 定义音乐平台实现与宿主之间的标准接口。具体平台逻辑位于独立 `MusicConnect-*` 仓库；协议类型由 `@dancingmusic/music-connect` 提供，MusicStore 只管理实现目录与发布元数据。

```bash
npm install github:DancingMusic/MusicConnect#a07c7956cf140cba02a3a06e2a984c8b989b1f9d
```

当前参考页对应协议仓 `main@a07c795`。生产项目应固定版本标签或完整提交。

## 最小契约

```ts
import type {
  MusicConnector,
  MusicConnectorMeta,
  MusicListQuery,
  MusicSearchResult,
  MusicStreamInfo,
  MusicTrack,
} from '@dancingmusic/music-connect'

export default class ExampleConnector implements MusicConnector {
  readonly meta: MusicConnectorMeta = {
    id: 'example', familyId: 'example', name: 'Example', version: '1.0.0',
    variant: 'anonymous', authRequirement: 'none',
    supportedHosts: ['web', 'desktop'],
    capabilities: ['search']
  }
  async init(_config?: Record<string, unknown>): Promise<void> {}
  async search(_query: MusicListQuery): Promise<MusicSearchResult> {
    return { tracks: [], total: 0, page: 1, pageSize: 20 }
  }
  async getTrack(_id: string): Promise<MusicTrack | null> { return null }
  async getStreamUrl(_id: string): Promise<MusicStreamInfo | null> { return null }
  dispose(): void {}
}
```

必需方法为 `search()`、`getTrack()` 和 `getStreamUrl()`；`init()`、`dispose()`、`getLyrics()`、`login()`、`listPlaylists()`、`getPlaylistTracks()`、`listFavoriteTracks()` 与 `setTrackFavorite()` 按能力实现。

## 能力声明

当前 capability：`search`、`stream`、`lyrics`、`playlist`、`login`、`user-library`、`favorites-read`、`favorites-write`、`recommendations`。只声明真实实现且经过契约测试的能力；`user-library` 不自动代表收藏读写。

配置字段当前支持 `text | url | password`，并可声明 `required/placeholder/default/help`。`password` 只是 UI 展示类型，协议 0.4.0 还没有显式 secret 标志；真实秘密不能写入 `default`，字段 key 也必须使用宿主可识别的 Cookie、Token、Secret、Password、Credential、Authorization 或 API key 语义。Cookie、Token、密码和密钥不得写入 URL、日志、Store 记录或浏览器 `localStorage`。

宿主按安装 ID 隔离凭据：桌面安全后端可用时使用 Electron `safeStorage`，Linux `basic_text` 不视为安全后端；Web 使用 AES-GCM 与 IndexedDB 中不可导出的密钥。安全能力不可用时只保留当前会话内存态。

## 平台家族与变体

运行时 meta 为兼容旧实现而允许省略 `familyId`、`variant`、`authRequirement` 和 `supportedHosts`；正式发布到 MusicStore 时这些字段全部必需：

- `anonymous`：不提供登录，不读取账号凭据；
- `account`：必须提供登录能力，并由宿主管理凭据与会话；
- `hybrid`：只在匿名与账号确实共享同一安全边界时使用。

同一平台同时存在匿名与账号能力时，默认使用两个实现仓库和不同实现 ID，例如 `qq-music` 与 `qq-music-account`。这样匿名网关不会接触账号 Cookie，用户也能单独安装、授权和升级。

## 登录协议

登录 intent 为 `status/start/continue/cancel/logout`；状态为 `unsupported/anonymous/pending/authenticated/expired/error`。连接器返回宿主可渲染的 action：

- `qr`：二维码 payload 或图片；
- `open-url`：OAuth、浏览器或 device-code 页面；
- `manual-input`：按配置字段请求用户输入；
- `message`：只读提示。

协议允许桌面宿主根据 `cookieCapture.provider` 选择宿主内置、受信任的登录 preset，在隔离 session 中打开官方页面并把 preset 允许的 Cookie 送回 `continue`。远端连接器携带的 URL、域名、Cookie 名、partition 和 warmup 字段不能扩展宿主 preset。Web 端受跨站限制，不应伪装成相同能力。

::: info 宿主版本能力
支持账号渠道的桌面宿主版本具备 host-owned QQ 音乐与网易云登录 preset，并通过受控 provider bridge 向隔离 Worker 暴露经过审核的 operation。连接器仍不能自定义登录 URL、Cookie 范围、redirect 或任意上游请求。旧版或未声明该能力的平台不承诺账号登录，应按 `unsupported/error` 安全降级。是否可以安装和启用仍以当前签名 Store 目录与发行说明为准；这里描述协议能力，不代表任一具体连接器已经上线。
:::

登录成功后的 `configPatch` 只能包含非敏感配置。宿主只把用户或受控登录窗口提交的敏感字段写入该安装的保险库，并通过该连接器的 `init()` 重新注入；连接器不能用 `configPatch` 传回凭据，也不接触其他连接器的凭据。退出登录、卸载或恢复默认会清除对应凭据。

`authState`、最近认证时间、最近使用时间和保险库后端属于非敏感宿主状态，会与凭据分开持久化。公开 GitHub Pages 只提供文档或只读演示，不接收真实账号 Cookie/Token。

## 歌单与歌词

歌单查询支持 `category/page/pageSize` 及 `hot/new/trending` 排序。歌词可返回原文、翻译和 timeline；现有官方实现通常使用秒，但协议 0.4.0 尚未固化 `timeline[].time` 的单位。所有 track/playlist ID 应携带稳定平台前缀。

收藏读取使用分页 `listFavoriteTracks()`；收藏写入使用幂等的 `setTrackFavorite(trackId, favorite)`，参数表示目标状态，不是切换命令。曲目还可通过 `access` 返回播放可用性、平台 badge、权益状态和试听范围，这些只属于展示元数据，不包含凭据或权益证明。

## 边界

插件不得调用连接器。只有宿主管理连接器实例、登录、缓存、速率、播放地址与队列，再通过只读快照或 `DanceHostActions` 服务插件。

完整字段、登录 action、播放权益和收藏同步类型见：[MusicConnect API 参考](/connectors/api-reference)。

下一步：[API 参考](/connectors/api-reference) · [添加单连接器或自定义市场](/ecosystem/custom-sources) · [平台适配策略](/connectors/platforms) · [Store 发布](/ecosystem/stores)
