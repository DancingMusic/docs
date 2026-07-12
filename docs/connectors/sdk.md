# MusicConnect 连接器协议

MusicConnect 定义音乐平台实现与宿主之间的标准接口。具体平台逻辑位于独立 `MusicConnect-*` 仓库；协议类型由 `@dancingmusic/music-connect` 提供，MusicStore 只管理实现目录与发布元数据。

## 最小契约

```ts
import type { MusicConnector } from '@dancingmusic/music-connect'

export default class ExampleConnector implements MusicConnector {
  readonly meta = {
    id: 'example', familyId: 'example', name: 'Example', version: '1.0.0',
    variant: 'anonymous', authRequirement: 'none',
    supportedHosts: ['web', 'desktop'],
    capabilities: ['search', 'stream'] as const
  }
  async init(config?: Record<string, unknown>) {}
  async search(query) { return { tracks: [], total: 0, page: 1, pageSize: 20 } }
  async getTrack(id) { return null }
  async getStreamUrl(id) { return null }
  dispose() {}
}
```

必需方法为 `search()`、`getTrack()` 和 `getStreamUrl()`；`init()`、`dispose()`、`getLyrics()`、`login()`、`listPlaylists()` 与 `getPlaylistTracks()` 按能力实现。

## 能力声明

当前 capability：`search`、`stream`、`lyrics`、`playlist`、`login`、`user-library`、`recommendations`。只声明真实实现且经过契约测试的能力。

配置字段当前支持 `text | url | password`，并可声明 `required/placeholder/default/help`。Cookie、Token、密码和密钥不得写入 URL、日志、Store 记录或浏览器 `localStorage`。宿主已提供按安装 ID 隔离的凭据保险库：桌面版使用 Electron `safeStorage` 加密并原子写入仅当前用户可读的密文文件，Linux `basic_text` 不视为安全后端；Web 版使用 AES-GCM 与 IndexedDB 中不可导出的密钥。安全能力不可用时都只保留当前会话内存态。

## 平台家族与变体

每个实现声明 `familyId`、`variant`、`authRequirement` 和 `supportedHosts`：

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

桌面宿主可按连接器返回的 `cookieCapture` 提示，在隔离 session 中打开官方页面并把允许域名的 Cookie 送回 `continue`。Web 端受跨站限制，不应伪装成相同能力。

登录成功后的 `configPatch` 只能包含非敏感配置。宿主只把用户或受控登录窗口提交的敏感字段写入该安装的保险库，并通过该连接器的 `init()` 重新注入；连接器不能用 `configPatch` 传回凭据，也不接触其他连接器的凭据。退出登录、卸载或恢复默认会清除对应凭据。

`authState`、最近认证时间、最近使用时间和保险库后端属于非敏感宿主状态，会与凭据分开持久化。公开 GitHub Pages 只提供文档或只读演示，不接收真实账号 Cookie/Token。

## 歌单与歌词

歌单查询支持 `category/page/pageSize` 及 `hot/new/trending` 排序。歌词可返回原文、翻译和带秒时间戳的 timeline。所有 track/playlist ID 应携带稳定平台前缀。

## 边界

插件不得调用连接器。只有宿主管理连接器实例、登录、缓存、速率、播放地址与队列，再通过只读快照或 `DanceHostActions` 服务插件。

下一步：[平台适配策略](/connectors/platforms) · [官方连接器](/connectors/implementations) · [Store 发布](/ecosystem/stores)
