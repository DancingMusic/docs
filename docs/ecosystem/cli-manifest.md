# `dancingmusic.json` 参考

`dancingmusic.json` 是插件或连接器实现仓提交给 CLI 的项目清单。CLI 读取它生成 DancingStore 或 MusicStore 投稿记录；它不是宿主运行时配置。

本页对应 CLI 0.2.0、`main@4fae14b6af32a5791e0d85cc2557299c75b56b0a`。

::: warning 当前不支持 `$schema`
CLI 的 implementation-v1 schema 设置了 `additionalProperties: false`，但当前没有声明 `$schema` 字段。把 `$schema` 写进 `dancingmusic.json` 会导致 `dancingmusic validate` 失败。编辑器可以单独关联 schema；在 CLI 修复前不要把 `$schema` 放进文件。
:::

## 公共字段

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `schemaVersion` | 是 | 数字 `1` |
| `kind` | 是 | `plugin` 或 `connector` |
| `id` | 是 | 推荐使用小写 kebab-case |
| `name/summary/version` | 是 | 展示信息和 SemVer |
| `publisher` | 是 | `{ name, url }` |
| `repository` | 是 | HTTPS 源码仓 |
| `license` | 是 | `{ name, url, commercialUse? }` |
| `protocol` | 是 | `{ package, range }` |
| `artifact` | 是 | 固定版本 URL、SRI 和可选镜像 |
| `releaseNotesUrl/publishedAt` | 否 | 版本说明与 ISO 8601 UTC 发布时间 |
| `capabilities` | 是 | 实现能力 |
| `permissions` | 否 | 插件数组或连接器权限对象 |
| `connector` | 连接器必需 | 家族、变体、授权要求和平台 |
| `tags` | 否 | 发现标签 |

`kind: plugin` 必须使用 `@dancingmusic/plugin-sdk`；`kind: connector` 必须使用 `@dancingmusic/music-connect`。

## 插件示例

```json
{
  "schemaVersion": 1,
  "kind": "plugin",
  "id": "example-plugin",
  "name": "Example Plugin",
  "summary": "An audio-reactive visualization.",
  "version": "1.0.0",
  "publisher": {
    "name": "Example",
    "url": "https://github.com/example"
  },
  "repository": "https://github.com/example/DancePlugin-Example",
  "license": {
    "name": "MIT",
    "url": "https://github.com/example/DancePlugin-Example/blob/main/LICENSE",
    "commercialUse": true
  },
  "protocol": {
    "package": "@dancingmusic/plugin-sdk",
    "range": "^1.1.0"
  },
  "artifact": {
    "url": "https://github.com/example/DancePlugin-Example/releases/download/v1.0.0/index.js",
    "integrity": "sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU="
  },
  "capabilities": ["audio-reactive"],
  "permissions": [],
  "tags": ["example"]
}
```

插件 `license.commercialUse` 在生成 Store 记录时必需；`permissions` 必须是字符串数组。

## 连接器示例

```json
{
  "schemaVersion": 1,
  "kind": "connector",
  "id": "example-music",
  "name": "Example Music",
  "summary": "An anonymous example catalog.",
  "version": "1.0.0",
  "publisher": {
    "name": "Example",
    "url": "https://github.com/example"
  },
  "repository": "https://github.com/example/MusicConnect-Example",
  "license": {
    "name": "MIT",
    "url": "https://github.com/example/MusicConnect-Example/blob/main/LICENSE"
  },
  "protocol": {
    "package": "@dancingmusic/music-connect",
    "range": ">=0.4.0"
  },
  "artifact": {
    "url": "https://cdn.jsdelivr.net/gh/example/MusicConnect-Example@v1.0.0/dist/index.js",
    "integrity": "sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU="
  },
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

连接器提交前必须提供 SHA-256 SRI。匿名变体不能声明 `login`；账号变体必须声明 `login`、`authRequirement: required` 和 `permissions.account: true`。

## Artifact 与镜像

```ts
interface Artifact {
  url: string
  integrity?: string
  mirrors?: Array<{
    region: 'global' | 'china'
    url: string
  }>
}
```

- URL 必须是 HTTPS，并在路径中固定当前版本；
- 禁止 `main/master/head/latest`；
- 镜像必须提供与主入口完全相同的字节；
- 声明镜像时必须提供共同的 `sha256-...`；
- Store 最终只接受各地域至多一个镜像。

示例摘要是空字节串的合法 SHA-256 SRI，只用于让 JSON 通过格式校验。真实投稿必须替换为实际制品字节的摘要，否则 Store 制品验证会失败。

## 权限形状

插件使用数组：

```json
["host-actions:playback", "host-actions:navigation"]
```

连接器使用对象：

```json
{
  "networkOrigins": ["https://api.example.com"],
  "artworkOrigins": ["https://images.example.com"],
  "account": false
}
```

`artworkOrigins` 必须是精确 HTTPS origin。不要在任何权限或配置字段中写 Cookie、Token、密码、签名密钥或带 URL 凭据的地址。

## 规范化映射

`dancingmusic manifest` 会把实现清单映射为 Store 记录：

| CLI 字段 | 插件 Store | 连接器 Store |
| --- | --- | --- |
| `summary` | `summary` | `description` |
| `protocol` | `compatibility` | `protocolVersion` |
| `artifact` | `distribution` | `artifact` |
| `connector.*` | 不适用 | 家族、变体、授权和平台 |
| `license` | 完整许可证对象 | 当前只写入许可证名称 |
| 时间 | 生成 `submittedAt/updatedAt` | 生成 `submittedAt/updatedAt` |

CLI 0.2.0 还不能表达插件 `compatibility.hostVersion`、连接器 `homepage` 或 `discovery`。需要这些字段时，当前应在 Store PR 中按维护者要求补充。

## 本地校验与 Store 准入

```bash
dancingmusic validate
dancingmusic manifest
dancingmusic submit --dry-run
```

::: danger `validate` 不是最终 Store 审核
CLI 0.2.0 的本地 schema 与两个 Store 尚未完全收敛。例如 CLI 会接受包含 `.` 或 `_` 的 ID、任意 capability/插件 permission、过多镜像或过宽的协议范围，而 Store 会拒绝其中部分值。项目 ID 应始终使用 kebab-case，并以目标 Store CI、Schema 和维护者审核为最终准入。
:::

当前 `submit --yes` 适合新增记录。更新既有记录还不能完整保留旧记录元数据，应该手工向目标 Store 提交 PR，直到 CLI 提供正式更新流程。

继续阅读：[CLI 命令](/ecosystem/cli) · [DancingStore API](/ecosystem/dancing-store-api) · [MusicStore API](/ecosystem/music-store-api)
