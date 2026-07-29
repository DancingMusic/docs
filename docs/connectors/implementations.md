# 官方连接器实现

| 实现 | 变体 | 平台 | 数据源与边界 |
| --- | --- | --- | --- |
| [NetEase](https://github.com/DancingMusic/MusicConnect-NetEase) | 匿名 | Web / Desktop | 用户自部署兼容 HTTPS 网关；不内置公共代理，不接收 `MUSIC_U` 或 Cookie |
| [NetEase Account](https://github.com/DancingMusic/MusicConnect-NetEase-Account) | 账号 | Desktop | 设计为网易云官方窗口登录；通过宿主受限官方适配器读取账号摘要、我的歌单与登录后曲库 |
| [QQMusic](https://github.com/DancingMusic/MusicConnect-QQMusic) | 匿名 | Web / Desktop | 用户自部署标准网关；不再声称直接兼容路由不同的社区项目，不含登录代码 |
| [QQMusic Account](https://github.com/DancingMusic/MusicConnect-QQMusic-Account) | 账号 | Desktop | 设计为 QQ 音乐官方窗口扫码；通过宿主受限官方适配器读取账号曲库、歌词、按账号实际权益获取可用播放地址、推荐和喜欢同步 |
| [KuGou](https://github.com/DancingMusic/MusicConnect-KuGou) | 匿名 | Web / Desktop | 用户自部署标准网关；播放地址允许因版权或会员限制为空 |
| [iTunes](https://github.com/DancingMusic/MusicConnect-iTunes) | 匿名 | Web / Desktop | Apple 公共 iTunes Search / RSS 与官方预览，不等于完整 Apple Music |
| [Archive](https://github.com/DancingMusic/MusicConnect-Archive) | 匿名 | Web / Desktop | Internet Archive 公共音频、元数据与直连播放 |
| [Radio](https://github.com/DancingMusic/MusicConnect-Radio) | 匿名 | Web / Desktop | Radio Browser 互联网直播流 |
| [Audius](https://github.com/DancingMusic/MusicConnect-Audius) | 匿名 | Web / Desktop | Audius 官方只读 API；免配置搜索、趋势歌单、封面和流媒体 |
| [Spotify](https://github.com/DancingMusic/MusicConnect-Spotify) | 账号 | Web / Desktop | 官方 Spotify Web API；短期 Token 或可信 Token 端点，预览 URL 可能为空 |

所有正式连接器都通过 MusicStore 发布不可变 SemVer 制品和 SHA-256 SRI。主仓安装前验证摘要，升级失败时保留旧实现。需要自部署网关的连接器安装后必须先填写网关地址。

::: warning 当前账号实现不可用
宿主 `main@1e6b4cb` 尚未注册 QQ 音乐和网易云登录 preset，也未向隔离 Worker 注入受控官方请求上下文。表中的账号能力描述的是连接器契约与目标交互，不代表该宿主提交已经可登录或调用账号 API。
:::

## QQ / 网易云协议兼容

| 实现 ID | Store 版本 | MusicConnect 范围 |
| --- | --- | --- |
| `qq-music` | `0.5.4` | `>=0.2.0` |
| `qq-music-account` | `0.4.1` | `>=0.4.0` |
| `netease-cloud-music` | `0.5.3` | `>=0.2.0` |
| `netease-cloud-music-account` | `0.3.1` | `>=0.4.0` |

以上快照来自 MusicStore `main@eff3fcf`。实时可安装版本以 [MusicStore 机器目录](https://dancingmusic.github.io/MusicStore/registry/index.json) 为准。

QQ 音乐与网易云音乐的具体安装、匿名网关配置和桌面账号登录步骤见：[添加 QQ 音乐与网易云音乐连接器](/guide/qq-netease-connectors)。

汽水音乐当前没有上架实现：暂未找到适合普通第三方应用的稳定官方目录 API，而公开样例多依赖设备标识、签名参数或媒体解密。DancingMusic 不集成绕过、解密或无明确许可的实现；取得官方 SDK/API 后再建立独立仓库。
