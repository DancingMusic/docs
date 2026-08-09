# 生态、Store 与交付

DancingMusic 把协议、实现、发现和运行时拆开维护：

```text
DancePlugin-* → DancePlugin → DancingStore → DancingMusic Host
MusicConnect-* → MusicConnect → MusicStore → DancingMusic Host
开发者项目 → CLI 校验/提交 ────────────────┘
                         StoreService → 签名目录与制品缓存 ─┘
Host 安装包 → Release（GitHub + Gitee）→ 应用升级
```

- [Store 的职责与 manifest](/ecosystem/stores)
- [官方 StoreService](/ecosystem/official-store-service)
- [开发者上传单实现与发布自定义 Store 源](/ecosystem/custom-sources)
- [Store 审核、上架与撤回](/ecosystem/store-review)
- [DancingStore API](/ecosystem/dancing-store-api)
- [MusicStore API](/ecosystem/music-store-api)
- [`dancingmusic.json` 参考](/ecosystem/cli-manifest)
- [开发者 CLI 与测试桥](/ecosystem/cli)
- [实现目录](/ecosystem/implementations)
- [发布与升级](/ecosystem/releases)
- [区域化运营自动化（提案）](/ecosystem/regional-automation)：国内、海外的受控传播、内容治理、采集与邮件插件边界。
- [轻量宿主](/host/)

## 当前 API 快照

| 组件 | 版本 | Schema / 协议 |
| --- | --- | --- |
| `@dancingmusic/dancing-store` | `1.0.0` | Plugin manifest `"1"`、official defaults `"1"` |
| `@dancingmusic/music-store` | `0.6.1` | Connector manifest `1` |
| `@dancingmusic/cli` | `0.2.0` | implementation manifest `1`、Dev Bridge `1` |

页面中的版本对应 2026-07-30 已核对的远程 `main`。生产依赖仍应固定标签或完整提交。
