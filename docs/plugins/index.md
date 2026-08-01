# 插件开发

视觉插件实现必须位于独立的 `DancePlugin-*` 仓库，通过 DancePlugin 协议与宿主交互，并由 DancingStore 收集和分发。

插件不直接调用音乐连接器。需要音乐能力时，通过宿主注入的数据或 `DanceHostActions` 请求，由 DancingMusic 统一代理。

普通用户从 [App 内置 Dance 市场](/guide/app-market) 安装官方目录中的插件，无需手动添加插件源。

继续阅读：[DancePlugin 快速开始](/plugins/sdk)、[完整 API 参考](/plugins/api-reference)、[发布与升级](/plugins/distribution)、[自定义来源与侧载](/ecosystem/custom-sources)、[CLI 与 Dev 工具](/ecosystem/cli)。
