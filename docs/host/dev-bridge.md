# Dev Bridge：本机实现测试

Dev Bridge 让插件或连接器开发项目把重新构建的 ESM 制品推送给显式开启测试模式的宿主。它不是 registry、安装或发布渠道。

## 启动

```bash
# 实现仓
dancingmusic dev --watch --build

# 主仓源码开发
VITE_DANCINGMUSIC_DEV_BRIDGE=1 pnpm dev

# 已安装桌面 Release
open -a DancingMusic --args --enable-local-dev-bridge
```

非默认端口可通过 CLI `--port` 和宿主 `--local-dev-bridge-url=ws://127.0.0.1:PORT` 对齐。Web 生产版始终禁用。

## Protocol v1

```json
{
  "protocolVersion": 1,
  "type": "implementation:update",
  "kind": "plugin",
  "id": "example-plugin",
  "version": "0.1.0-dev.4",
  "bundleUrl": "http://127.0.0.1:17373/artifact",
  "sequence": 4
}
```

URL 必须为 loopback，sequence 对每个实现单调递增。插件与连接器共用一个 WebSocket transport，但由各自 runtime 消费。

## 重载与隔离

候选先加载验证，再替换现有实例。旧实例会 dispose；过期异步结果会被丢弃；初始化失败时宿主尝试恢复上一实例。单个订阅者错误不得终止共享连接或渲染循环。

所有注入实现都携带 `testing` runtime marker 和开发版本，在选择器、管理页面和诊断中显示“测试”。正式安装来源、版本和配置不会被覆写，应用重启后测试实现消失。

## 安全

CLI 只绑定 `127.0.0.1`，只服务项目内选中的制品，关闭缓存并拒绝目录穿越。Bridge 不接收凭据、Cookie、连接器实例或播放 URL。只对可信本地源码开启该模式。
