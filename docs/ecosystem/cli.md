# DancingMusic CLI

<span class="sdk-badge">@dancingmusic/cli · 0.2.0</span>

CLI 面向独立插件和连接器开发者，提供 manifest 校验、Store 记录预览、GitHub 投稿和本机 Dev Bridge。它不承载宿主或实现运行时代码，也不要求安装 `gh`。

## 安装

要求 Node.js 20 或更高版本。当前从经过核对的完整提交安装：

```bash
npm install --global github:DancingMusic/CLI#4fae14b6af32a5791e0d85cc2557299c75b56b0a
dancingmusic --version
```

两个可执行名等价：

```text
dancingmusic
dmusic
```

## 五分钟检查

在包含 `dancingmusic.json` 的实现仓根目录执行：

```bash
dancingmusic validate
dancingmusic manifest
dancingmusic doctor
dancingmusic submit --dry-run
```

完整字段和两个可校验示例见 [`dancingmusic.json` 参考](/ecosystem/cli-manifest)。

## 命令参考

| 命令 | 选项 | 行为 |
| --- | --- | --- |
| `validate` | `--json` | 校验 CLI implementation-v1 清单；可输出机器 JSON |
| `manifest` | `--write` | 预览规范化 Store 记录；可写入本地预览文件 |
| `doctor` | — | 输出 Node、manifest、GitHub 登录和目标 Store 状态 |
| `auth login` | — | 启动 GitHub Device Flow |
| `auth status` | — | 检查当前进程是否有可用 Token |
| `auth logout` | — | 删除系统凭据库中的 Token |
| `submit` | `--dry-run`、`--yes` | 预览或创建 Store 投稿 PR |
| `dev` | `--artifact`、`--port`、`--watch`、`--build` | 启动本机 Dev Bridge |

### `manifest --write`

根据 kind 写入：

```text
.plugin-store-record.json
.connector-store-record.json
```

命令使用“仅新建”模式，不会覆盖已有文件。

### 退出码

| 退出码 | 含义 |
| --- | --- |
| `0` | 成功 |
| `1` | `validate` 或 `doctor` 的清单校验失败 |
| `2` | 命令异常、参数错误、缺少确认或外部操作失败 |

## GitHub 登录

`auth login` 直接使用 GitHub Device Flow，请求公开仓库投稿所需的 `public_repo` 权限。

先设置组织 OAuth App 的公开 client ID：

```bash
export DANCINGMUSIC_GITHUB_CLIENT_ID='公开的 OAuth App client id'
dancingmusic auth login
```

client ID 不是秘密，但必须来自可信的 DancingMusic OAuth App。不要把用户 Token 写入项目文件。

Token 来源顺序：

1. 当前进程的 `DANCINGMUSIC_GITHUB_TOKEN`；
2. 可用时由可选依赖 `keytar` 读取系统凭据库。

如果 `keytar` 不可用，Device Flow 可以完成，但新 Token 不会持久化；CLI 会提示安装可选依赖，或只为当前进程设置 `DANCINGMUSIC_GITHUB_TOKEN`。

## 投稿

```bash
dancingmusic submit --dry-run
dancingmusic submit --yes
```

`--dry-run` 只显示记录，不修改 GitHub。`--yes` 会：

1. 根据 kind 选择 DancingStore 或 MusicStore；
2. 通过 GitHub REST 创建或复用 fork；
3. 创建 `submit/<kind>-<id>-<version>` 分支；
4. 写入一条规范化 Registry 记录；
5. 创建 Pull Request。

Token 不进入 Git remote URL，PR 不上传实现源码。已有同分支开放 PR 时会复用；同名分支存在但没有开放 PR 时，需要清理投稿分支或提升版本后再提交。

::: warning 当前更新限制
CLI 0.2.0 的 `submit --yes` 主要面向新增记录，尚未完整读取并保留既有 Store 记录的审核元数据。更新已存在的实现记录时，当前使用目标 Store 的手工 PR 流程。
:::

`dancingmusic validate` 是本地预检，不等于 Store 最终审核。目标 Store CI 还会检查枚举、ID、镜像、权限、协议范围和生成索引。

## Dev Bridge

```bash
# 默认制品 dist/index.js，默认端口 17373
dancingmusic dev

# 启动前构建，并在文件变化后串行重建
dancingmusic dev --watch --build

# 指定项目内制品；端口 0 表示自动选择可用端口
dancingmusic dev --artifact dist/plugin.js --port 0
```

`--build` 会先执行一次当前项目的 `scripts.build`；与 `--watch` 一起使用时，每次有效变化后重新构建并广播。CLI 只执行当前项目的本地构建脚本，不下载或执行远程制品。

源码宿主显式开启：

```bash
VITE_DANCINGMUSIC_DEV_BRIDGE=1 pnpm dev
```

打包桌面版应启动这次构建的明确二进制，避免命中 `/Applications` 中的旧副本：

```bash
"/absolute/path/to/DancingMusic.app/Contents/MacOS/DancingMusic" \
  --enable-local-dev-bridge
```

非默认端口：

```bash
DancingMusic \
  --enable-local-dev-bridge \
  --local-dev-bridge-url=ws://127.0.0.1:17374/events
```

WebSocket URL 必须是 loopback 且路径为 `/events`。

::: danger 测试专用
Dev Bridge 注入的插件和连接器必须显示“测试”标识，仅在当前会话存在，不进入 Store、正式安装记录或生产升级通道。Web Release 不支持该入口。
:::

完整 HTTP/WebSocket 协议、诊断字段和错误响应见 [Dev Bridge API](/host/dev-bridge)。

## 排查

先运行：

```bash
dancingmusic doctor
dancingmusic validate --json
dancingmusic submit --dry-run
```

常见检查：

- artifact URL 是否固定当前版本，而不是 `main/master/latest`；
- 连接器是否提供 SHA-256 SRI；
- 插件许可证是否声明 `commercialUse`；
- kind 与协议包是否匹配；
- 账号连接器是否声明 `login`、required auth 和 account 权限；
- 镜像是否分发相同字节；
- Dev Bridge URL 是否包含 `/events`。

成功创建 PR 只代表投稿完成，仍需 Store CI 和维护者审核。

通过审核后还要完成制品预热、StoreService 签名发布和 App 市场验收，才算正式上架。常规下架、恢复和紧急撤销流程见：[Store 审核、上架与撤回](/ecosystem/store-review)。不准备投稿官方 Store 时，可以发布公开 HTTPS manifest/index 并让测试用户按 [自定义来源](/ecosystem/custom-sources) 添加；这条路径不会获得官方标记。
