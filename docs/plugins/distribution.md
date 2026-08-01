# 插件发布与升级

每个实现位于独立 `DancePlugin-*` 仓库，构建为自包含 ESM，并默认导出插件实例或无参插件 class。主仓不保存官方插件源码。

生产发布流程：

1. 构建、测试独立实现并创建不可变 SemVer 制品；
2. 为新生产制品计算精确的 SHA-256 SRI；
3. 在 `DancingStore` 提交 manifest；
4. Store 校验协议兼容范围、能力、权限、HTTPS 制品与镜像；
5. 宿主发现更高版本后展示版本及新增权限；
6. 下载候选、校验、准备并原子激活，失败恢复旧版本。

插件 manifest v1 包含身份、发布者、仓库、许可证、兼容范围、`distribution`、能力、权限、状态与时间信息。国内外镜像使用固定版本 URL；声明镜像时必须提供完整性摘要。

DancingStore 1.0.0 的 schema 为兼容旧记录，在没有镜像时仍允许缺少 integrity；这不代表旧记录满足最新生产安全政策。新投稿和升级都应提供 SHA-256，宿主也可能拒绝缺少完整性信息的生产安装。

::: warning Dev Bridge 不是发布入口
`dancingmusic dev` 只用于本机测试。注入实现必须显示“测试”标识、仅在当前会话生效，不能覆盖正式安装记录。
:::

普通用户直接在 App Dance 市场安装官方插件，不需要填写官方源。第三方 registry 或远程 bundle 只通过“设置 → 开发者”的受限流程添加，不会获得官方签名身份；由于插件与 renderer 共享 JavaScript 上下文，发布者必须提供不可变版本、SHA-256、协议兼容和完整权限清单。详见：[自定义来源与侧载](/ecosystem/custom-sources)。

参见 [DancingStore API](/ecosystem/dancing-store-api)、[`dancingmusic.json`](/ecosystem/cli-manifest)、[Store 审核流程](/ecosystem/store-review) 与 [CLI](/ecosystem/cli)。
