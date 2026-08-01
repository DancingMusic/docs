# 账号登录与 CLI 发布

DancingMusic CLI 使用 DancingMusic 账号完成插件或连接器发布。GitHub、其他 Git
平台或普通 HTTPS 站点可以继续托管源码，但它们不是账号身份，也不是官方身份。

## 发布结果

`dancingmusic publish` 会完成本地校验、加密上传并创建一条绑定当前账号的投稿。
普通开发者投稿的初始状态为 `pending_review`，不会立即出现在 App 市场或官方签名
目录。机器校验和人工审核都通过后，受保护的发布流程才会把该不可变版本加入目录。

```text
本地构建 → CLI 校验 → 私有 staging 上传 → 自动校验
         → pending_review → 人工审核 → 受保护签名发布 → App 市场
```

官方账号可以进入受控快速审核通道，但仍不能绕过制品摘要、协议、权限、安全扫描、
审计或目录签名。

## 登录边界

交互式终端优先打开官方 HTTPS 登录页并使用 PKCE；无浏览器环境使用设备码：

```bash
dancingmusic login
dancingmusic whoami
dancingmusic logout
```

浏览器通过当前区域的 DancingMusic 账号提供者确认身份，CLI 只换取 StoreService
签发的短期、受 scope 和 audience 约束的 DancingMusic access token，以及可轮换的
refresh token。CloudBase、Firebase 或其他区域提供者的 access/refresh token 不会交给
CLI。refresh token 只存入操作系统凭据库；没有安全凭据库时仅保留当前进程会话。

GitHub 兼容投稿使用独立命令与独立凭据，不会获得发布者或官方权限。

## 发布人资料

发布人信息由服务端根据已登录账号或组织写入，投稿 manifest 不能自行决定：

```ts
interface PublisherSnapshot {
  id: string
  kind: 'developer' | 'organization' | 'official' | 'legacy'
  displayName: string
  avatarUrl?: string
  profileUrl?: string
}
```

`id` 是面向 Store 的稳定公开 ID，不是账号提供者 uid。昵称与头像是发布时的公开
快照，经过长度、字符、HTTPS、媒体类型和大小限制。头像读取失败时 App 使用首字母
回退。已安装记录可保存这份非秘密快照供离线展示；在线签名目录中的新快照优先。

以下信息彼此独立：

- 谁发布：publisher snapshot；
- 是否完成审核：submission review state；
- 来自哪个目录：catalog provenance；
- 当前能否安装：publish/withdraw lifecycle；
- 是否为 DancingMusic 官方主体：服务端官方角色映射。

昵称叫“DancingMusic”、使用组织仓库、使用官方邮箱或出现在某个第三方签名源中，
都不能自行获得官方身份。只有服务端官方主体映射和宿主已钉住的官方签名来源同时
成立时，App 才显示固定官方昵称与内置官方 Logo。

## 上传与接口加密

所有端点都使用 HTTPS。账号 API 在此基础上从签名的服务端公钥与客户端临时密钥
通过 ECDH/HKDF 派生会话密钥，每个请求和响应使用 AES-256-GCM，并把 session、
method、path、timestamp 与一次性 nonce 绑定到 AAD。服务端通过共享持久化的原子
nonce claim 拒绝重放；存储不可用时失败关闭。

大文件使用一次性内容密钥和有序分块 nonce。服务端组装后重新检查字节数与
SHA-256，再执行 ESM、schema、协议和安全验证。公开 CLI 永远不会包含内部 CI 导入
接口使用的预共享 AES key。

## 发布步骤

在实现仓根目录：

```bash
dancingmusic login
dancingmusic whoami
dancingmusic validate
dancingmusic publish --dry-run
dancingmusic publish --yes
```

`--dry-run` 不上传字节。正式发布返回 submission id；可继续查询审核状态。不要把
Cookie、账号 Token、私钥、带凭据 URL、`.env` 或 Source Map 放进可执行制品。

继续阅读：[CLI 命令](/ecosystem/cli) · [`dancingmusic.json`](/ecosystem/cli-manifest) · [Store 审核与撤回](/ecosystem/store-review) · [官方 StoreService](/ecosystem/official-store-service)

