# 生态、Store 与交付

DancingMusic 把协议、实现、发现和运行时拆开维护：

```text
DancePlugin-* → DancePlugin → DancingStore → DancingMusic Host
MusicConnect-* → MusicConnect → MusicStore → DancingMusic Host
开发者项目 → CLI 校验/提交 ────────────────┘
Host 安装包 → Release（GitHub + Gitee）→ 应用升级
```

- [Store 的职责与 manifest](/ecosystem/stores)
- [开发者 CLI 与测试桥](/ecosystem/cli)
- [实现目录](/ecosystem/implementations)
- [发布与升级](/ecosystem/releases)
- [轻量宿主](/host/)
