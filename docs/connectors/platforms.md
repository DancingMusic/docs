# 音乐平台适配策略

不同音乐平台不能套用同一登录与播放方案。DancingMusic 把“协议稳定”与“平台实现变化”分开：MusicConnect 保持统一接口，各实现通过 MusicStore 独立发布和升级。

## 当前决策

| 平台 | 当前实现 | 登录 | 可用端 | 推荐后端 | 主要限制 |
| --- | --- | --- | --- | --- | --- |
| 网易云音乐 | `netease-cloud-music` | 无 | Web / Desktop | 自部署 NeteaseCloudMusicApi 兼容 HTTPS 网关 | 代表性社区项目已停止维护；不绑定公共实例 |
| 网易云音乐 | `netease-cloud-music-account` | 必需 | Desktop | 宿主拥有的官方会话适配器 | 支持该 preset/bridge 的版本可提供官方窗口登录、账号摘要、我的歌单与曲库 |
| QQ 音乐 | `qq-music` | 无 | Web / Desktop | 自部署 DancingMusic 标准网关 | 社区项目路由和许可证不同，连接器只依赖自己的稳定契约 |
| QQ 音乐 | `qq-music-account` | 必需 | Desktop | 宿主拥有的官方会话适配器 | 支持该 preset/bridge 的版本可提供官方窗口扫码、账号播放与喜欢同步 |
| 酷狗音乐 | `kugou-music` | 无 | Web / Desktop | 自部署 DancingMusic 标准网关；商用优先官方开放平台 | 公开播放受版权、地区和会员限制 |
| 汽水音乐 | 暂不上架 | — | — | 等待官方第三方 API/SDK | 不接入设备签名、CENC 解密或无许可证逆向代码 |
| iTunes | `itunes` | 无 | Web / Desktop | Apple 官方公共 API | 仅官方试听片段 |
| Spotify | `spotify` | 必需 | Web / Desktop | Spotify 官方 Web API | Token 短期有效，完整播放另需 Premium/Web Playback SDK |

::: info 版本与上线状态
支持账号渠道的桌面版本提供 host-owned QQ 音乐/网易云登录 preset 和受控 provider bridge；旧版或未声明该能力的平台不作账号登录承诺。截至 2026-08-01，官方连接器 profile 为空，QQ 音乐/网易云实现尚未进入官方签名目录；后续是否可安装仍只以宿主验签后的 StoreService payload 为准。
:::

## 网关规则

- 生产只允许 HTTPS；本地开发仅允许 loopback HTTP。
- 连接器仓库只实现客户端适配，不捆绑或自动部署第三方逆向服务。
- 网关地址由用户显式配置；未配置时返回空目录，不悄悄切换公共代理。
- 匿名连接器禁止 Cookie、Token、账号和密码字段，也不得把凭据拼进查询参数。
- Store 记录声明真实网络权限，制品使用不可变版本和 SHA-256 SRI。

## 账号实现何时拆仓

只要账号能力会增加 Cookie、Token、扫码、收藏、受账号权益约束的播放或用户资料权限，就建立独立账号仓库。例如：

```text
MusicConnect-QQMusic          -> qq-music          (anonymous)
MusicConnect-QQMusic-Account  -> qq-music-account  (account)
```

宿主可同时安装两个实现，但一个 `implementationId` 只对应一个安全与升级边界。账号凭据由宿主代理，插件实现永远不能直接调用连接器或读取凭据。

用户安装与配置步骤见：[添加 QQ 音乐与网易云音乐连接器](/guide/qq-netease-connectors)。
