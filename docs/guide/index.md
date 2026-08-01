# 开始使用

DancingMusic 采用轻量宿主、公开协议、Store 管理与独立实现的架构。可直接使用 [Web App](https://dancingmusic.github.io/app/)，桌面安装包从 [官网下载页](https://dancingmusic.github.io/) 按平台选择。

首次使用时，直接从 App 内置市场安装音乐连接器或 Dance 插件，不需要手动配置官方源。音乐渠道头像列表只用于切换已安装连接器；发现和安装在“管理数据源”市场完成。桌面版与 Web 版的登录能力可能不同，涉及网页登录 Cookie Capture 时以连接器页面的桌面提示为准。

## 文档入口

- [从 App 市场安装连接器和插件](/guide/app-market)
- [添加 QQ 音乐与网易云音乐连接器](/guide/qq-netease-connectors)
- [插件开发](/plugins/)
- [音乐连接器开发](/connectors/)
- [公开协议与 API 版本](/protocols/)
- [DancingStore / MusicStore API](/ecosystem/stores)
- [Host 与权限边界](/host/)
- [CLI 与本机 Dev 测试](/ecosystem/cli)
- [发布、升级与回滚](/ecosystem/releases)
- [开发者上传单实现或发布自定义 Store 源](/ecosystem/custom-sources)：本站公开网页教程，覆盖构建、摘要、HTTPS 托管、安装和更新验证。

遇到问题时先确认应用版本、当前连接器/插件版本及是否带“测试”标识。Dev Bridge 内容只存在于当前测试会话，不代表正式安装。
