# DancingMusic CLI

<span class="sdk-badge">@dancingmusic/cli · 0.3.0</span>

CLI 面向独立插件和连接器开发者，提供 manifest 校验、DancingMusic 账号登录、加密
制品上传、审核投稿、旧 GitHub PR 投稿和本机 Dev Bridge。它不承载宿主或实现运行时，
也不要求安装 `gh`。

## 安装与服务配置

要求 Node.js 20 或更高版本。发布正式版本前，请从经过核对的完整提交安装：

```bash
npm install --global github:DancingMusic/CLI#<verified-commit>
dancingmusic --version
```

`dancingmusic` 与 `dmusic` 两个可执行名等价。账号发布还必须由官方发行配置提供
StoreService HTTPS origin、签名 key id 和用于固定 discovery 信任根的 ES256 公钥：

```bash
export DANCINGMUSIC_STORE_ORIGIN='https://store.example.com'
export DANCINGMUSIC_STORE_SIGNING_KEY_ID='production-key-id'
export DANCINGMUSIC_STORE_SIGNING_JWK='{"kty":"EC","crv":"P-256","x":"...","y":"..."}'
```

这些值不是私钥，但必须来自可信发行渠道，不能根据服务器响应临时改写。CLI 不内置
服务端私钥、内部 AES key、账号提供者 token 或私有 Git 凭据。

## 推荐发布流程

在包含 schema v2 `dancingmusic.json` 的实现仓根目录执行：

```bash
dancingmusic login
dancingmusic whoami
dancingmusic validate
dancingmusic manifest
dancingmusic publish --dry-run
dancingmusic publish --yes
dancingmusic status <submission-id>
```

`login` 启动 DancingMusic Device Flow＋PKCE，并打开服务端原样返回的 HTTPS 审批
地址。App 先展示请求的 CLI 客户端与 scope，用户完成已有账号登录后还必须明确批准；
CLI 不接收账号密码或 CloudBase/Firebase 等区域提供者 token。

`publish --yes` 会读取本地制品、计算 SHA-256、加密分块上传、让服务端再次校验，
随后创建 `pending_review` 投稿。它不会立即出现在 App 市场。机器校验、人工审核和
受保护签名发布是独立后续状态；普通账号不能自行写入 publisher 或 official 身份。

## 命令参考

| 命令 | 常用选项 | 行为 |
| --- | --- | --- |
| `validate` | `--json` | 校验 implementation v1/v2 清单 |
| `manifest` | `--write` | 预览规范化 Store 记录或账号投稿草稿 |
| `doctor` | — | 检查 Node、manifest、账号配置与 GitHub 凭据状态 |
| `login` | — | 通过 DancingMusic Device Flow 登录 |
| `whoami` | `--json` | 远程验证并显示当前发布身份 |
| `logout` | `--all` | 撤销当前会话或该账号全部 CLI 会话 |
| `upload` | `--artifact`、`--json` | 上传并校验本地制品，返回 upload id |
| `publish` | `--artifact`、`--upload-id`、`--notes`、`--dry-run`、`--yes`、`--json` | 上传或复用已验证 upload，并提交审核 |
| `status <submission-id>` | `--json` | 查询投稿审核/发布状态 |
| `github login/status/logout/submit` | `submit` 支持 `--dry-run`、`--yes` | 旧 GitHub PR 投稿流程 |
| `dev` | `--artifact`、`--port`、`--watch`、`--build` | 启动本机 Dev Bridge |

命令成功退出码为 `0`，清单校验失败为 `1`，参数、确认、网络或外部操作失败为 `2`。

## 会话与加密边界

`whoami` 每次向 StoreService 验证会话，不能仅凭本地 token 存在就报告成功。短期
access token 与轮换 refresh token 按 StoreService origin 隔离，优先放入操作系统
凭据库；没有安全凭据库时不会写入普通文件。`DANCINGMUSIC_TOKEN` 仅作为当前进程
的 CI 输入。

CLI 先验证签名 discovery，再为每个 JSON 请求生成 P-256 临时密钥，使用 ECDH、
HKDF-SHA-256 和 AES-256-GCM 保护请求与响应，并把 method、path、status、时间与
nonce 绑定到 AAD。制品 chunk 与 ACK 使用一次性 upload 内容密钥。HTTPS 仍是必需
传输层，应用层 AEAD 不替代 TLS。

## 上传约束

`upload` 和自动上传会：

- 只读取项目根目录内的普通文件，拒绝逃逸 symlink、目录和读取中变化的制品；
- 限制连接器 5 MiB、插件 10 MiB；
- 校验清单已有 SRI 时必须与实际字节一致；
- 按服务端声明的 chunk 大小加密上传，并在 complete 后要求 `validated`；
- 使用幂等键安全重试 prepare、complete 与 submission。

可以先单独上传再投稿：

```bash
dancingmusic upload --json
dancingmusic publish --upload-id <validated-upload-id> --yes
```

## 旧 GitHub PR 流程

schema v1 继续支持旧 Store PR 投稿：

```bash
export DANCINGMUSIC_GITHUB_CLIENT_ID='可信 OAuth App 的公开 client id'
dancingmusic github login
dancingmusic github submit --dry-run
dancingmusic github submit --yes
```

GitHub token 与 DancingMusic 账号会话使用不同凭据槽，不能互换。旧 `auth ...` 和
顶层 `submit` 暂时作为带警告的兼容别名。schema v1 中项目自报的 publisher 只用于
旧记录展示，不能获得账号身份或官方身份。

## Dev Bridge

```bash
dancingmusic dev
dancingmusic dev --watch --build
dancingmusic dev --artifact dist/plugin.js --port 0
```

Bridge 仅监听 loopback，提供 `/artifact`、`/manifest`、`/health` 和
`ws://127.0.0.1:PORT/events`。源码宿主需显式设置 `VITE_DANCINGMUSIC_DEV_BRIDGE=1`；
打包桌面端需使用 `--enable-local-dev-bridge`。它是当前会话的测试入口，不进入 Store、
正式安装记录或生产升级通道。完整协议见 [Dev Bridge API](/host/dev-bridge)。

继续阅读：[`dancingmusic.json` v2](/ecosystem/cli-manifest) · [账号登录与发布](/ecosystem/account-publishing) · [Store 审核与撤回](/ecosystem/store-review)
