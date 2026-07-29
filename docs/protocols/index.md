# 公开协议

| 协议 | 当前包版本 | 统一文档 | 源码 |
| --- | --- | --- | --- |
| DancePlugin | `@dancingmusic/plugin-sdk` 1.2.0 | [快速开始](/plugins/sdk) · [API 参考](/plugins/api-reference) | [DancingMusic/DancingPlugin](https://github.com/DancingMusic/DancingPlugin) |
| MusicConnect | `@dancingmusic/music-connect` 0.4.0 | [快速开始](/connectors/sdk) · [API 参考](/connectors/api-reference) | [DancingMusic/MusicConnect](https://github.com/DancingMusic/MusicConnect) |

协议仓只定义稳定 API，不包含具体视觉效果或音乐平台实现。实现发现与发布元数据分别由 DancingStore 和 MusicStore 定义，运行时编排由 DancingMusic 宿主负责。

::: info 版本说明
这里的版本来自当前协议仓 `main`。生产实现必须把依赖固定到已发布标签或完整提交；文档列出的包版本不代表同名 Git 标签一定已经发布。
:::
