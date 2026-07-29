# Dev Bridge API

Dev Bridge 让插件或连接器项目把本机构建的 ESM 制品推送给显式开启测试模式的 DancingMusic 宿主。它是 loopback 开发传输，不是 Registry、安装、登录或发布渠道。

当前协议版本：`1`。

## 启动

实现仓：

```bash
dancingmusic dev --watch --build
```

源码宿主：

```bash
VITE_DANCINGMUSIC_DEV_BRIDGE=1 pnpm dev
```

打包桌面 Release：

```bash
"/absolute/path/to/DancingMusic.app/Contents/MacOS/DancingMusic" \
  --enable-local-dev-bridge
```

CLI 默认绑定 `127.0.0.1:17373`。非默认端口需要两端一致：

```bash
dancingmusic dev --watch --build --port 17374

DancingMusic \
  --enable-local-dev-bridge \
  --local-dev-bridge-url=ws://127.0.0.1:17374/events
```

WebSocket URL 必须使用 `ws` 或 `wss`、loopback 主机和 `/events` 路径，不能包含 URL 凭据、查询或 fragment。

## HTTP API

基础地址：

```text
http://127.0.0.1:17373
```

| 方法与路径 | 成功响应 | 说明 |
| --- | --- | --- |
| `GET /health` | JSON | Bridge 身份、revision、sequence 和诊断计数 |
| `GET /manifest` | JSON | 已通过 CLI 校验的 `dancingmusic.json` |
| `GET /artifact` | JavaScript 或 JSON | 当前选择的项目内制品 |
| `WS /events` | WebSocket | `implementation:update` 事件 |

所有 JSON 和 artifact 响应禁用缓存并允许本地 CORS。CLI 不提供任意文件路由。

### `GET /health`

```json
{
  "ok": true,
  "protocolVersion": 1,
  "kind": "plugin",
  "id": "example-plugin",
  "revision": 3,
  "sequence": 4,
  "connectedClients": 1,
  "artifactRequests": 2,
  "lastBroadcastAt": "2026-07-30T12:00:00.000Z",
  "lastArtifactRequestAt": "2026-07-30T12:00:01.000Z"
}
```

| 字段 | 含义 |
| --- | --- |
| `revision` | 当前制品修订号；成功变化或构建后递增 |
| `sequence` | 当前进程已经生成的事件序号 |
| `connectedClients` | 当前 WebSocket 宿主数量 |
| `artifactRequests` | `/artifact` 请求次数 |
| `lastBroadcastAt` | 最近事件发送时间；尚未发送时缺省 |
| `lastArtifactRequestAt` | 最近制品请求时间；尚未请求时缺省 |

`connectedClients > 0` 只证明传输已连接；是否加载和初始化成功仍以宿主日志与可见“测试”实现为准。

### `GET /manifest`

返回 CLI 已校验的原始 implementation manifest。它不包含宿主状态或平台凭据。

### `GET /artifact`

返回 `--artifact` 指定的单个文件，默认是 `dist/index.js`。CLI 会在每次请求前重新检查：

- 文件位于项目根目录内；
- 路径不是目录；
- symlink 没有逃逸项目；
- 文件仍然存在。

Bridge 不导入或执行这个制品。

### 错误响应

| 情况 | HTTP | body |
| --- | --- | --- |
| 非 `GET` | `405` | `{ "error": "method_not_allowed" }` |
| 未知路径 | `404` | `{ "error": "not_found" }` |
| 制品消失或不可读 | `404` | `{ "error": "artifact_unavailable", "message": "..." }` |
| 无效 WebSocket upgrade | `400` | 关闭连接 |

错误消息不得包含凭据、连接器配置、查询词或 artifact 内容。

## WebSocket 协议

端点：

```text
ws://127.0.0.1:17373/events
```

连接成功时立即发送一次 update；每次成功的 watch 变化或构建后继续发送：

```json
{
  "protocolVersion": 1,
  "type": "implementation:update",
  "kind": "plugin",
  "id": "example-plugin",
  "version": "0.1.0",
  "bundleUrl": "http://127.0.0.1:17373/artifact",
  "sequence": 4
}
```

```ts
interface DevBridgeImplementationUpdate {
  protocolVersion: 1
  type: 'implementation:update'
  kind: 'plugin' | 'connector'
  id: string
  version: string
  bundleUrl: string
  sequence: number
}
```

规则：

- `bundleUrl` 必须是 loopback HTTP/HTTPS；
- `sequence` 是当前 Bridge 进程内单调递增的非负安全整数；
- 宿主按 `kind:id` 丢弃旧序号；
- 插件和连接器共享 transport，但由不同运行时消费；
- subscriber 失败不会终止其他 subscriber；
- 宿主在还有 subscriber 时采用最多 10 秒的指数退避重连。

## Watch 与构建

| 选项 | 行为 |
| --- | --- |
| `--watch` | 监听项目变化，排除 `.git`、`node_modules` 和受构建管理的输出目录 |
| `--build` | 启动前运行一次本地 `scripts.build` |
| `--watch --build` | 变化后串行、合并地运行本地构建，成功后广播 |
| `--artifact <path>` | 选择项目内单个制品 |
| `--port 0` | 自动选择可用 loopback 端口 |

构建失败不会广播新 update；终端会保留失败信息，上一测试实例不应被不完整制品替换。

## 宿主加载语义

宿主收到有效事件后：

1. 验证协议、kind、ID、sequence 和 loopback bundle URL；
2. 请求无缓存 artifact；
3. 校验默认导出和实现 ID；
4. 初始化候选；
5. 成功后替换同 ID 的测试实例；
6. 失败时保留先前可用实例并隔离错误。

正式安装的来源、版本、权限和配置不会被 Dev Bridge 持久化覆盖。临时实现带 `runtimeMode: testing` 和测试版本，应用重启后消失。

## 安全边界

- 只绑定 `127.0.0.1`，没有 LAN/public 监听选项；
- Web Release 禁用；
- 桌面 Release 必须由用户传入明确启动参数；
- 不接收或返回 Cookie、Token、连接器实例、播放 URL 或宿主状态；
- 不提升插件或连接器的正式权限；
- 不替代 Store 的固定版本、SRI、许可证和权限审核；
- 只对可信本地源码开启。

## 验收清单

本机联调至少确认：

1. `/health` 中 `connectedClients` 增加；
2. 宿主请求 `/artifact`，计数和时间发生变化；
3. 终端打印 update 广播；
4. 宿主界面出现带“测试”标识的正确 ID 和版本；
5. 修改源码后 sequence 增长、实现可见更新；
6. 重启应用后测试实现消失；
7. 正式安装记录和配置没有被改写。

下一步：[CLI 命令](/ecosystem/cli) · [`dancingmusic.json`](/ecosystem/cli-manifest) · [插件发布](/plugins/distribution)
