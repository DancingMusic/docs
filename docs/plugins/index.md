# 插件开发

视觉插件实现必须位于独立的 `DancePlugin-*` 仓库，通过 DancePlugin 协议与宿主交互，并由 DancingStore 收集和分发。

插件不直接调用音乐连接器。需要音乐能力时，通过宿主注入的数据或 `DanceHostActions` 请求，由 DancingMusic 统一代理。

> 详细的 SDK、CLI、发布和升级文档将在现有插件文档迁移后补充。
