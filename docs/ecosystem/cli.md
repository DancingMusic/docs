# DancingMusic CLI

<span class="sdk-badge">@dancingmusic/cli</span>

CLI 面向独立插件和连接器开发者，提供 manifest 校验、诊断、Store 投稿和本机联调，不承载宿主或实现运行时代码。

```bash
npm install --global @dancingmusic/cli
dancingmusic validate
dancingmusic manifest
dancingmusic doctor
dancingmusic auth login
dancingmusic submit --dry-run
```

`auth login` 直接使用 GitHub Device Flow，不调用 `gh`。`submit --yes` 通过 GitHub REST fork 所属 Store、写入规范化记录并打开 PR；Token 不写入 Git remote，Store PR 不包含实现源码。

## 本机测试

```bash
dancingmusic dev --watch --build
```

CLI 仅在 `127.0.0.1` 提供 artifact、manifest、health 与 WebSocket events，拒绝项目外路径和 symlink。宿主必须显式开启：源码开发使用 `VITE_DANCINGMUSIC_DEV_BRIDGE=1`，已安装桌面版使用 `--enable-local-dev-bridge`。

::: danger 测试专用
Dev Bridge 注入的插件和连接器必须显示“测试”标识，仅在当前会话存在，不进入 Store、正式安装记录或生产升级通道。Web Release 不支持该入口。
:::

完整协议见 [Dev Bridge](/host/dev-bridge)。
