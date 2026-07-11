# MusicConnect 连接器协议

MusicConnect 定义音乐平台实现与宿主之间的标准接口。具体平台逻辑位于独立 `MusicConnect-*` 仓库；Store 记录和契约类型当前由 `@dancingmusic/music-store` 提供。

## 最小契约

```ts
import type { MusicConnector } from '@dancingmusic/music-store'

export default class ExampleConnector implements MusicConnector {
  readonly meta = {
    id: 'example', name: 'Example', version: '1.0.0',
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

配置字段当前支持 `text | url | password`，并可声明 `required/placeholder/default/help`。敏感值由宿主持久化并只传给对应连接器。

## 登录协议

登录 intent 为 `status/start/continue/cancel/logout`；状态为 `unsupported/anonymous/pending/authenticated/expired/error`。连接器返回宿主可渲染的 action：

- `qr`：二维码 payload 或图片；
- `open-url`：OAuth、浏览器或 device-code 页面；
- `manual-input`：按配置字段请求用户输入；
- `message`：只读提示。

桌面宿主可按连接器返回的 `cookieCapture` 提示，在隔离 session 中打开官方页面并把允许域名的 Cookie 送回 `continue`。Web 端受跨站限制，不应伪装成相同能力。

登录成功后的 `configPatch` 由宿主保存；连接器不接触其他连接器凭据。

## 歌单与歌词

歌单查询支持 `category/page/pageSize` 及 `hot/new/trending` 排序。歌词可返回原文、翻译和带秒时间戳的 timeline。所有 track/playlist ID 应携带稳定平台前缀。

## 边界

插件不得调用连接器。只有宿主管理连接器实例、登录、缓存、速率、播放地址与队列，再通过只读快照或 `DanceHostActions` 服务插件。

下一步：[官方连接器](/connectors/implementations) · [Store 发布](/ecosystem/stores)
