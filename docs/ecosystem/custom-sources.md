# 添加单连接器与自定义 Store 源

自定义来源适合开发、内部分发和第三方市场。它不会修改 App 内置官方源，也不会获得“官方”标记。GitHub 不是必需条件；只要来源是公开 HTTPS、制品版本不可变、摘要准确，并满足对应协议和权限清单即可。

本文就是开发者自定义上传的公开网页教程，固定入口为
<https://dancingmusic.github.io/docs/ecosystem/custom-sources>。教程内容随 docs GitHub
Pages 发布，不要求开发者浏览仓库源码。普通用户安装官方实现时仍直接使用 App
市场，不需要阅读本页或手工填写官方源。

## 先选择合适的路径

| 需求 | 入口 | 是否持久化 |
| --- | --- | --- |
| 安装官方连接器或插件 | App 内置市场 | 正式安装记录 |
| 添加一个连接器 | 连接器管理 → 创建/添加连接器 → 添加连接器 → 单个连接器 | 当前设备安装记录 |
| 添加连接器市场 | 同一弹窗的“连接器市场”标签 | 当前设备保存市场源 |
| 测试本机连接器或插件 | CLI `dancingmusic dev` + Dev Bridge | 仅当前测试会话 |
| 添加自定义 Dance registry | 设置 → 开发者的受限工具 | 当前设备自定义源 |

普通用户安装官方项目时不需要进入这些页面。

## 添加单个连接器

最通用的输入是一个公开 HTTPS MusicStore connector manifest：

```text
https://extensions.example.net/connectors/example-music/1.0.0/manifest.json
```

1. 在“单个连接器”中粘贴 manifest URL，点击“检查连接器”。
2. 核对 ID、发布者、版本、匿名/账号变体、支持平台、网络 origin 和 SHA-256 状态。
3. 对第三方来源勾选风险确认，再点击“仍要添加”。
4. 安装不会自动切换当前音乐渠道；返回“已安装”列表选择使用。

输入连接器 ID 或项目首页只会在官方目录和当前设备已经添加的市场中查找现有记录。发布一个全新的独立连接器时，应提供精确 manifest JSON URL。

manifest 应遵守 [MusicStore API](/ecosystem/music-store-api)。最小分发要求包括：

- `version` 使用 SemVer，并且 artifact URL 固定该版本；
- artifact、repository 和权限 origin 均为无凭据的公开 HTTPS；
- artifact 提供精确 `sha256-...` SRI；
- `protocolVersion` 与当前 MusicConnect 兼容；
- `capabilities` 只声明已经实现并测试的能力；
- `permissions.networkOrigins/artworkOrigins/account` 完整且最小；
- `variant`、`authRequirement`、`login` capability 和 `permissions.account` 相互一致。

GitHub Release、其他 Git 托管平台的 Release/Package、对象存储或自建 CDN 都可以承载制品。托管方式不是信任信号；URL 必须保持相同版本字节不变，摘要才是安装时的字节身份。

### 发布自己的构件

1. 把连接器或插件构建为自包含 ESM，例如 `dist/index.js`；
2. 为实际字节计算 SHA-256：

   ```bash
   openssl dgst -sha256 -binary dist/index.js | openssl base64 -A
   ```

3. 把结果加上 `sha256-` 前缀写入 connector manifest 的 `artifact.integrity`；插件旧 registry 使用同一摘要的十六进制形式写入 `checksumSha256`，正式 DancingStore manifest 使用 SRI；
4. 上传到包含明确版本号的公开 HTTPS 路径，并禁止覆盖同一路径；
5. 最后发布 manifest 或 `index.json`，从公开地址回读并再次核对摘要。

不要把本机文件路径、SSH URL、带 Token 的临时下载地址或可变 `latest/main` 路径交给 App。需要快速本机测试时直接使用 Dev Bridge，不要先上传未审核构件。

## 添加连接器 Store 源

自定义市场使用公开 HTTPS `index.json`，至少包含 `connectors` 数组：

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-08-01T00:00:00Z",
  "connectorCount": 1,
  "connectors": [
    {
      "schemaVersion": 1,
      "id": "example-music",
      "familyId": "example-music",
      "variant": "anonymous",
      "authRequirement": "none",
      "platforms": ["web", "desktop"],
      "name": "Example Music",
      "description": "Protocol-conformant example catalog.",
      "publisher": { "name": "Example Publisher", "url": "https://publisher.example.net" },
      "repository": "https://code.example.net/example/example-music",
      "license": "MIT",
      "version": "1.0.0",
      "protocolVersion": ">=0.4.0",
      "capabilities": ["search", "stream"],
      "artifact": {
        "url": "https://extensions.example.net/example-music/1.0.0/index.js",
        "format": "esm",
        "integrity": "sha256-<base64-of-the-exact-index.js-bytes>"
      },
      "permissions": {
        "networkOrigins": ["https://api.example.net"],
        "artworkOrigins": ["https://images.example.net"],
        "account": false
      },
      "tags": ["example"],
      "status": "active",
      "submittedAt": "2026-08-01T00:00:00Z",
      "updatedAt": "2026-08-01T00:00:00Z"
    }
  ]
}
```

`integrity` 中的占位文本必须替换为实际 `index.js` 字节的 SHA-256 base64；原样复制会被拒绝。字段严格度以当前 MusicStore schema 和 App 检查器中更严格的一方为准。

1. 在“连接器市场”中填写完整的 `https://…/index.json`。
2. 点击“检查市场”。检查结果会显示总数、当前平台可用数、账号型数量和未提供上游摘要的数量。
3. 确认后点击“添加市场”。这一步只保存发现源，不自动安装任何连接器。
4. 返回市场逐个查看并安装实现。

市场 URL 不接受 SSH、URL 凭据、查询参数、fragment、私网地址或重定向。GitHub 仓库可以使用 `owner/repository` 便捷输入并指定 ref/path，但这只是可选适配；任何能公开提供合规 `index.json` 的 HTTPS 服务都可以使用。

移除市场只停止后续发现和更新，已经安装的连接器仍保留在当前设备，直到用户单独卸载。

## 自定义 Dancing 插件源

正式插件从 App 内置 Dance 市场安装。开发中的插件优先使用 `dancingmusic dev`，避免把测试 bundle 写入正式安装记录。

需要长期添加第三方插件 registry 时，使用“设置 → 开发者”的受限来源工具。registry 必须通过 HTTPS 返回兼容的 `PluginRegistry`，每个条目固定 `id + version + bundleUrl`，声明兼容的 DancePlugin SDK 版本，并提供 `checksumSha256`。插件还应在自己的 DancingStore manifest 中声明完整 capabilities、permissions、许可证和发布者信息。

自定义 registry 不使用官方 StoreService 的 ES256 信任身份，来源与缓存只保存在当前设备。即使条目与官方插件同名，也不能覆盖官方或本地已固定的身份和制品。

## 账号型连接器风险

账号型与 hybrid 连接器能够请求登录、账号曲库或收藏写入，风险高于匿名目录：

- 安装前查看发布者、账号权限、全部网络 origin 和实际登录方式；
- 第三方连接器不能声明新的宿主 Cookie Capture provider，也不能扩大宿主内置登录 preset 的 URL、Cookie 名或 session partition；
- Cookie、Token、密码和授权头由宿主按安装 ID 隔离保存，不得出现在 manifest、Store URL、日志或 `localStorage`；
- Web/移动端受跨站与平台能力限制，不能假装拥有桌面隔离登录窗口；
- 卸载或退出登录时只清理该安装的凭据，不访问其他连接器的保险库。

宿主把远程连接器放入隔离 Worker，并按 manifest 的网络 origin 约束外部请求；登录窗口、凭据保险库、播放队列和账号状态仍由宿主控制。隔离会缩小影响面，但不代表第三方代码安全，也不能替代权限审查。

## 未签名和侧载风险

第三方 manifest 没有 SHA-256 时，兼容路径可能在明确警告后下载一次并由本机固定实际摘要。这不是上游签名，也不能证明发布者身份：第一次下载若已被替换，本机只会固定被替换后的字节。

因此开发者发布时始终应提供 SHA-256；没有上游摘要的实现不能进入官方审核。侧载实现还具有这些限制：

- 只保存在当前设备，不通过账号同步到其他设备；
- 更新继续受原第三方来源控制，每次新增权限或缺少摘要都需要重新确认；
- 自定义源失效时，宿主只能恢复本机已有且摘要匹配的制品；
- 移除来源不会自动卸载，紧急处置需要用户卸载或宿主安全策略阻止运行。

Dev Bridge 比远程侧载更适合开发迭代：它只接受 loopback、显示“测试”标记，并在会话结束后移除。

Dance 插件与连接器的隔离强度不同：插件当前运行在 renderer JavaScript 上下文，可访问页面 DOM，因此自定义插件必须视为高权限代码；连接器虽在 Worker 中，仍可能使用其获准的网络 origin 和宿主传入的数据。两者都不能因为“符合协议”就视为可信。

## 示例与参考

具体音乐平台可以作为 connector manifest 和账号流程的学习案例，但通用“添加连接器”弹窗只使用“单个连接器”“连接器市场”“参考”等中性文案，不把任何平台名称写成官方背书。

继续阅读：[MusicConnect 快速开始](/connectors/sdk) · [DancePlugin 发布](/plugins/distribution) · [CLI](/ecosystem/cli) · [Store 审核与撤回](/ecosystem/store-review)
