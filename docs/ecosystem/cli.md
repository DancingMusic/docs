# DancingMusic CLI

<span class="sdk-badge">@dancingmusic/cli</span>

CLI 面向独立插件和连接器开发者，提供 manifest 校验、诊断、Store 投稿和本机联调，不承载宿主或实现运行时代码。

要求 Node.js 20 或更高版本。CLI 尚未发布到 npm，当前安装固定 Git 提交：

```bash
npm install --global github:DancingMusic/CLI#b0b5b3e077cd4e51c830c4bd7f10ff851f63aaf7
dancingmusic validate
dancingmusic manifest
dancingmusic doctor
dancingmusic auth login
dancingmusic submit --dry-run
```

## `dancingmusic.json`

每个实现仓根目录都必须提供 manifest。插件最小示例：

```json
{
  "$schema": "https://raw.githubusercontent.com/DancingMusic/CLI/main/schemas/implementation-v1.schema.json",
  "schemaVersion": 1,
  "kind": "plugin",
  "id": "example-plugin",
  "name": "Example Plugin",
  "summary": "An audio-reactive visualization.",
  "version": "1.0.0",
  "publisher": { "name": "Example", "url": "https://github.com/example" },
  "repository": "https://github.com/example/DancePlugin-Example",
  "license": { "name": "MIT", "url": "https://example.com/license", "commercialUse": true },
  "protocol": { "package": "@dancingmusic/plugin-sdk", "range": "^1.1.0" },
  "artifact": { "url": "https://github.com/example/DancePlugin-Example/releases/download/v1.0.0/index.js" },
  "capabilities": ["audio-reactive"],
  "permissions": []
}
```

连接器 manifest 还必须声明 `familyId/variant/authRequirement/platforms`。生产 artifact 必须使用不可变版本；连接器投稿及任何带 GitHub/Gitee mirrors 的投稿必须提供共同的 integrity 摘要。

## 常用命令

- `dancingmusic validate [--json]`：校验 manifest。
- `dancingmusic manifest [--write]`：预览或写出规范化 Store record。
- `dancingmusic doctor`：检查 Node、manifest、认证和目标 Store。
- `dancingmusic auth status|login|logout`：管理 GitHub Device Flow 会话。
- `dancingmusic submit --dry-run`：只预览投稿。
- `dancingmusic submit --yes`：创建 Store fork、分支与 Pull Request。

`auth login` 直接使用 GitHub Device Flow，不调用 `gh`。`submit --yes` 通过 GitHub REST fork 所属 Store、写入规范化记录并打开 PR；Token 不写入 Git remote，Store PR 不包含实现源码。

## 本机测试

```bash
dancingmusic dev --watch --build
dancingmusic dev --artifact dist/index.js --port 17373
```

CLI 仅在 `127.0.0.1` 提供 artifact、manifest、health 与 WebSocket events，拒绝项目外路径和 symlink。宿主必须显式开启：源码开发使用 `VITE_DANCINGMUSIC_DEV_BRIDGE=1`，已安装桌面版使用 `--enable-local-dev-bridge`。

::: danger 测试专用
Dev Bridge 注入的插件和连接器必须显示“测试”标识，仅在当前会话存在，不进入 Store、正式安装记录或生产升级通道。Web Release 不支持该入口。
:::

完整协议见 [Dev Bridge](/host/dev-bridge)。

## 投稿失败排查

先运行 `doctor` 与 `submit --dry-run`。确认版本 URL 没有使用 `main/master/latest`、协议包与 kind 匹配、插件许可证声明 `commercialUse`，并且新增镜像带 integrity。PR 仍需 Store CI 与维护者审核；成功创建 PR 不代表实现已经进入正式目录。
