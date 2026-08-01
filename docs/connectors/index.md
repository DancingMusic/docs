# 音乐连接器开发

音乐平台实现必须位于独立的 `MusicConnect-*` 仓库，实现 MusicConnect 协议，并由 MusicStore 收集和分发。

登录、数据获取、播放地址解析等平台能力由连接器实现负责；宿主负责共享实例、凭据、缓存、权限和生命周期。

账号型连接器的 Cookie/Token 由宿主保险库持久化，连接器只在自身 `init()`/`login()` 生命周期中使用；公开 Pages 不用于真实账号登录。

普通用户从 [App 内置市场](/guide/app-market) 安装官方目录中的连接器，无需手动配置源。平台示例可参考：[添加 QQ 音乐与网易云音乐连接器](/guide/qq-netease-connectors)。

开发者继续阅读：[MusicConnect 快速开始](/connectors/sdk)、[完整 API 参考](/connectors/api-reference)、[添加单连接器或市场](/ecosystem/custom-sources)、[平台适配策略](/connectors/platforms)、[MusicStore API](/ecosystem/music-store-api)、[CLI 与 Dev 工具](/ecosystem/cli)。
