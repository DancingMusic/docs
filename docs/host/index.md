# DancingMusic 轻量宿主

主仓只负责产品组合、UI、播放、队列、运行时编排、权限代理、加载和错误隔离，不保存任何插件或连接器实现源码。

```text
MusicConnect-* → connector runtime → 登录/缓存/播放/队列
                                          ↓ 只读快照与受控动作
DancePlugin-*  ← plugin runtime ← DancePlugin protocol
```

只有宿主调用连接器实例。插件消费歌曲、歌词、时间、播放列表和节奏快照，需要动作时使用 `DanceHostActions`。

宿主还负责连接器账号的持久化边界：敏感值进入桌面 OS 加密保险库或 Web AES-GCM/IndexedDB 密文存储，不进入 `localStorage`；认证状态、最近认证时间和节流后的最近使用时间作为非敏感记录单独保存。连接器退出、卸载与重置会删除对应秘密命名空间。

主仓使用 feature-first 结构：产品能力在 `src/app/features/<feature>` 内拥有自己的状态、服务、类型、UI 和测试。`App.tsx`、`MusicDrawer.tsx` 与通用 `lib` 不应成为无关功能容器。

生产依赖只接受不可变协议引用和带完整性信息的 SemVer 实现制品；`main/master/latest` 不得作为生产实现版本。

- [Dev Bridge API 与本机测试](/host/dev-bridge)
- [发布与升级](/ecosystem/releases)
