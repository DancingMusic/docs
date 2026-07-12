# 音乐连接器开发

音乐平台实现必须位于独立的 `MusicConnect-*` 仓库，实现 MusicConnect 协议，并由 MusicStore 收集和分发。

登录、数据获取、播放地址解析等平台能力由连接器实现负责；宿主负责共享实例、凭据、缓存、权限和生命周期。

继续阅读：[MusicConnect SDK](/connectors/sdk)、[平台适配策略](/connectors/platforms)、[官方连接器](/connectors/implementations)、[CLI 与 Dev 工具](/ecosystem/cli)。
