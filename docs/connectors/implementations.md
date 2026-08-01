# 连接器实现快照

本页记录 MusicStore 已知实现，便于协议开发和兼容性核对。进入 Store 仓库或使用 DancingMusic 组织命名空间不自动获得“官方”身份；实时可安装状态和来源身份必须以宿主验签后的目录为准。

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

通过正式审核的连接器使用不可变 SemVer 制品和 SHA-256 SRI。宿主安装前验证来源 envelope 与制品摘要，升级失败时保留旧实现。需要自部署网关的连接器安装后必须先填写网关地址。

::: info 账号宿主能力
支持账号渠道的桌面宿主版本具备 host-owned QQ 音乐/网易云登录 preset，并通过受控 provider bridge 向隔离 Worker 提供审核 operation。旧版不承诺这些能力。截至 2026-08-01，官方连接器 profile 为空；这些实现记录仅保留作协议开发与后续审核参考，尚未进入官方签名目录，也不会作为预置连接器出现。
:::

## QQ / 网易云协议兼容

| 实现 ID | Store 版本 | MusicConnect 范围 |
| --- | --- | --- |
| `qq-music` | `0.5.5` | `>=0.2.0` |
| `qq-music-account` | `0.4.2` | `>=0.4.0` |
| `netease-cloud-music` | `0.5.4` | `>=0.2.0` |
| `netease-cloud-music-account` | `0.3.1` | `>=0.4.0` |

以上快照来自 MusicStore `codex/official-store-source@bdf5440` 的已发布官方 profile。实时可安装版本以宿主已验签的 [StoreService 连接器目录](/ecosystem/official-store-service) 或用户明确添加的第三方源为准。

QQ 音乐与网易云音乐的具体安装、匿名网关配置和桌面账号登录步骤见：[添加 QQ 音乐与网易云音乐连接器](/guide/qq-netease-connectors)。

汽水音乐当前没有上架实现：暂未找到适合普通第三方应用的稳定官方目录 API，而公开样例多依赖设备标识、签名参数或媒体解密。DancingMusic 不集成绕过、解密或无明确许可的实现；取得官方 SDK/API 后再建立独立仓库。
