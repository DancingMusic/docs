# 添加 QQ 音乐与网易云音乐连接器

QQ 音乐和网易云音乐都提供两个独立实现：

| 选择 | 可用平台 | 适合谁 | 安装后还需要什么 |
| --- | --- | --- | --- |
| `QQ Music` | Web / Desktop | 不登录账号，只使用公开曲库 | 配置自己信任的 QQ Music 兼容 HTTPS 网关 |
| `QQ Music Account` | Desktop | 需要账号歌单、歌词、按账号实际权益获取可用播放地址或喜欢同步 | 宿主修复后在 QQ 音乐官方窗口扫码登录 |
| `NetEase Cloud Music` | Web / Desktop | 不登录账号，只使用公开曲库 | 配置自己信任的网易云兼容 HTTPS 网关 |
| `NetEase Cloud Music Account` | Desktop | 需要账号资料、我的歌单和登录后的曲库 | 宿主修复后在网易云音乐官方窗口扫码或登录 |

匿名版和账号版属于同一平台家族，但拥有独立安装记录和安全边界，可以同时安装。版本号和当前可安装状态以 MusicStore 目录为准。

::: warning 当前已知兼容性问题
截至 2026-07-30，对 DancingMusic 宿主 `main@1e6b4cb` 的验收发现：

- 四个 QQ / 网易云安装记录会在页面重载或应用重启时被持久化读取中的撤回列表误清理；该问题已在源码开发态和由此提交构建的本地测试包中复现；
- 桌面登录 provider preset 表为空，账号连接器返回的 `cookieCapture` 会被判定为不支持，因此“完成设置”不能打开 QQ 音乐或网易云官方登录窗口；
- 从当前代码路径确认，账号版所需的宿主官方渠道请求还没有注入隔离 Worker，因此目录、播放和账号操作的调用链被阻断。本次未使用真实账号扫码，不能视为已完成账号登录端到端验证。

在包含对应修复的桌面版本发布前，下面流程可用于安装界面和同一应用会话内的匿名网关联调，但不要把账号版当成已完成的正式可用能力。如果安装后消失、官方登录窗口没有打开或账号版提示官方渠道不可用，不要反复粘贴 Cookie；请等待修复，之后升级到发行说明明确包含持久化、登录 preset 和 Worker 受控桥接修复的版本。
:::

## 从音乐库快速安装

这是从已配置来源添加连接器的最短路径：

1. 打开 DancingMusic 的音乐面板。
2. 点击音乐库顶部的当前渠道头像或名称，打开“切换音乐渠道”列表。
3. 在对应条目右侧点击“安装”；条目说明会标注匿名版安装后可直接使用，账号版安装后需要扫码登录。
4. 安装完成后，新连接器会被设为当前渠道。

如果列表空间不足，可以拖动列表底部的横向手柄调整高度。

## 从连接器市场安装

需要查看已安装状态或一次管理多个连接器时：

1. 打开“切换音乐渠道”列表。
2. 点击底部的“管理数据源”。
3. 在连接器页面搜索以下准确名称：
   - `QQ Music`
   - `QQ Music Account`
   - `NetEase Cloud Music`
   - `NetEase Cloud Music Account`
4. 点击“安装”。账号版安装后再点击“完成设置”。
5. 需要切换渠道时，点击“设为当前”。

右上角的“创建”菜单用于创建连接器项目或添加符合协议的 Store 源。来源是否官方由宿主固定的 origin 和 signing key profile 共同确定，不能根据连接器名称或仓库组织推断。

## 配置匿名版网关

匿名连接器安装后，如果还没有网关，音乐库会显示“还没有配置曲库 API”。

1. 点击提示中的“配置 … 曲库 API”；也可以在连接器页面点击该连接器的“…”。
2. 选择“高级设置”。
3. 填写网关地址：
   - QQ 音乐填写“QQ Music API 端点”；
   - 网易云音乐填写“API 端点”。
4. 点击“保存”，返回音乐库搜索一首歌曲。

生产网关必须使用 HTTPS。本地开发只允许 `http://localhost`、`http://127.0.0.1` 或 IPv6 loopback，并需要允许 DancingMusic 发起跨域请求。匿名版配置中不要填写 Cookie、Token、账号、密码或带凭据的 URL。

QQ Music 网关需要实现：

```text
GET /search
GET /song
GET /song/url
GET /top/playlist
GET /playlist
```

网易云网关需要实现：

```text
GET /cloudsearch
GET /song/detail
GET /song/url/v1
GET /lyric
GET /top/playlist
GET /playlist/track/all
```

各路由的请求参数和响应结构以对应连接器仓库的 README 与契约测试为准。

连接器仓库只定义客户端契约，不捆绑公共代理。未配置网关时返回空目录是预期行为，不能据此判断连接器已经连通真实平台。

## 完成账号版登录（宿主修复后）

账号版只支持桌面端。以下是宿主补齐登录 preset 与 Worker 受控桥接后的预期流程，`main@1e6b4cb` 当前无法完成：

1. 安装 `QQ Music Account` 或 `NetEase Cloud Music Account`。
2. 在连接器页面点击“完成设置”。
3. 在 DancingMusic 打开的官方隔离窗口中扫码或登录。
4. 登录状态完成后回到连接器页面，设为当前渠道。
5. 返回音乐库验证搜索、账号歌单、歌词和可播放歌曲。

桌面宿主负责在官方隔离窗口中获取会话。系统安全存储可用时，会话由当前连接器的安全保险库存储；安全后端不可用时只保留在当前应用会话内存中，不写入普通配置。连接器页面、普通配置、日志和公开文档都不应出现 Cookie 或 Token。Web 和移动端不能跨站捕获第三方 HttpOnly Cookie，因此不能安装账号变体。

## 验证是否添加成功

至少检查：

1. 连接器页面的“已安装”数量增加，目标连接器显示在“已导入的连接器”中。
2. 匿名版保存网关后能返回带正确渠道标识的搜索结果。
3. 账号版登录后能显示登录状态，并能读取其声明的账号能力。
4. 重载页面或完全退出并重启应用后，安装记录、当前渠道和非敏感配置仍然保留。
5. 退出账号或移除连接器后，对应会话被清理。

第 3 项需要宿主同时恢复登录 preset 与账号版受控官方渠道请求后再用真实账号完成；第 4 项已在上述宿主提交中复现失败。包含对应修复的版本发布前，不能把这两项标记为通过。

## 常见问题

### 安装成功但没有搜索结果

匿名版首先检查是否已填写网关、网关是否使用允许的协议、路由和响应结构是否兼容，以及服务是否允许跨域请求。账号版出现“官方渠道服务不可用”时，应先检查 DancingMusic 版本，不要把 Cookie 改填到匿名网关。

### 某些歌曲没有播放地址

播放能力受版权、地区、会员状态和上游接口影响。部分歌曲不可播放不代表安装失败；应同时验证至少一首普通可播歌曲和一首受限歌曲的状态提示。

### 搜索结果里出现多个渠道

DancingMusic 可以同时查询已安装的数据源。每首歌旁边会显示 QQ 音乐或网易云音乐等渠道标识，播放时使用该条结果所属的连接器。

## 相关文档

- [连接器实现快照](/connectors/implementations)
- [音乐平台适配策略](/connectors/platforms)
- [MusicConnect 连接器协议](/connectors/sdk)
- [DancingStore 与 MusicStore](/ecosystem/stores)
- [QQ Music 匿名连接器](https://github.com/DancingMusic/MusicConnect-QQMusic)
- [QQ Music 账号连接器](https://github.com/DancingMusic/MusicConnect-QQMusic-Account)
- [网易云匿名连接器](https://github.com/DancingMusic/MusicConnect-NetEase)
- [网易云账号连接器](https://github.com/DancingMusic/MusicConnect-NetEase-Account)
