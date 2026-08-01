# `dancingmusic.json` 参考

`dancingmusic.json` 是插件或连接器实现仓交给 CLI 的项目清单，不是宿主运行时配置。
本页对应 CLI 0.3.0 的账号直传 schema v2。旧 GitHub PR 工作流仍可读取 schema v1。

## v2 公共字段

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `$schema` | 否 | implementation-v2 schema URL |
| `schemaVersion` | 是 | 数字 `2` |
| `kind` | 是 | `plugin` 或 `connector` |
| `id` | 是 | 稳定小写实现 ID |
| `name/summary/version` | 是 | 展示信息和 SemVer |
| `repository` | 否 | 无凭据的通用 HTTPS 项目页或源码仓；不限定 GitHub |
| `license` | 是 | `{ name, url, commercialUse? }` |
| `protocol` | 是 | `{ package, range }` |
| `artifact` | 是 | 本地 `{ path }`，或 `{ url, integrity }` |
| `releaseNotesUrl/publishedAt` | 否 | HTTPS 说明页与 ISO 8601 UTC 时间 |
| `capabilities` | 是 | 实现能力 |
| `permissions` | 否 | 插件数组或连接器权限对象 |
| `connector` | 连接器必需 | 家族、变体、授权要求与平台 |
| `tags` | 否 | 发现标签 |

v2 禁止 `publisher`、`official`、审核状态和发布 artifact 地址等权威字段。发布人由
StoreService 根据当前 DancingMusic 账号注入；是否审核通过、是否进入官方签名目录、
是否已下架也都由服务端分别管理。

## 插件示例

```json
{
  "$schema": "https://raw.githubusercontent.com/DancingMusic/CLI/main/schemas/implementation-v2.schema.json",
  "schemaVersion": 2,
  "kind": "plugin",
  "id": "example-plugin",
  "name": "Example Plugin",
  "summary": "An audio-reactive visualization.",
  "version": "1.0.0",
  "repository": "https://code.example.com/example/DancePlugin-Example",
  "license": {
    "name": "MIT",
    "url": "https://code.example.com/example/DancePlugin-Example/license",
    "commercialUse": true
  },
  "protocol": {
    "package": "@dancingmusic/plugin-sdk",
    "range": "^1.1.0"
  },
  "artifact": { "path": "dist/index.js" },
  "capabilities": ["audio-reactive"],
  "permissions": [],
  "tags": ["example"]
}
```

插件必须使用 `@dancingmusic/plugin-sdk`。`license.commercialUse` 和插件 permissions
还会由目标 Store 的严格 schema 与审核策略再次检查。

## 连接器示例

```json
{
  "$schema": "https://raw.githubusercontent.com/DancingMusic/CLI/main/schemas/implementation-v2.schema.json",
  "schemaVersion": 2,
  "kind": "connector",
  "id": "example-music",
  "name": "Example Music",
  "summary": "An anonymous example catalog.",
  "version": "1.0.0",
  "license": {
    "name": "MIT",
    "url": "https://example.com/example-music/license"
  },
  "protocol": {
    "package": "@dancingmusic/music-connect",
    "range": ">=0.4.0"
  },
  "artifact": { "path": "dist/index.js" },
  "connector": {
    "familyId": "example-music",
    "variant": "anonymous",
    "authRequirement": "none",
    "platforms": ["web", "desktop"]
  },
  "capabilities": ["search", "stream"],
  "permissions": {
    "networkOrigins": ["https://api.example.com"],
    "artworkOrigins": ["https://images.example.com"],
    "account": false
  },
  "tags": ["example"]
}
```

连接器必须使用 `@dancingmusic/music-connect`。匿名变体不能声明 `login`；账号变体
必须声明 `login`、`authRequirement: required` 和 `permissions.account: true`。
匿名与账号能力建议使用独立实现 ID，避免权限升级被伪装成普通更新。

## Artifact

账号发布推荐本地文件：

```json
{ "path": "dist/index.js" }
```

路径必须解析到项目根目录内的普通文件。CLI 会拒绝目录、逃逸 symlink、空文件、
超限文件和读取期间变化的字节，并计算最终 SHA-256/SRI。

v2 也允许描述已存在的不可变 HTTPS 制品：

```json
{
  "url": "https://downloads.example.com/example-plugin/1.0.0/index.js",
  "integrity": "sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU="
}
```

当前账号直传仍必须提供本地字节，可通过 `--artifact` 指定对应文件；服务端不从清单
中的任意 URL 代下载。URL 形状主要用于兼容预览与迁移，最终官方制品地址由受保护
发布流程改写为 StoreService 内容寻址路径。

## 权限与秘密

插件 permissions 是字符串数组；连接器 permissions 是包含 `networkOrigins`、
`artworkOrigins` 与 `account` 的对象。origin 必须是精确 HTTPS origin。

不要在清单、URL、制品或 Source Map 中写 Cookie、token、密码、私钥、签名文件、
带凭据 URL 或本机绝对路径。账号连接器的登录状态必须由协议允许的宿主凭据代理保存，
不能静态打包进连接器。

## v1 兼容边界

schema v1 仅用于 `dancingmusic github submit` 旧 PR 流程：它要求项目自报 publisher、
GitHub repository 和固定 URL/SRI。v1 publisher 不会转换为 DancingMusic 账号发布人，
更不能声明官方身份。新实现应使用 v2 与 `dancingmusic publish`。

## 校验与投稿

```bash
dancingmusic validate
dancingmusic manifest
dancingmusic publish --dry-run
dancingmusic publish --yes
```

本地 `validate` 只完成 CLI schema 与基础语义检查。StoreService 会重新检查确切字节、
摘要、协议与安全约束；DancingStore/MusicStore CI 和人工审核仍是最终准入。

继续阅读：[CLI 命令](/ecosystem/cli) · [账号登录与发布](/ecosystem/account-publishing) · [DancingStore API](/ecosystem/dancing-store-api) · [MusicStore API](/ecosystem/music-store-api)
