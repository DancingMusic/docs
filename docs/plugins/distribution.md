# 插件发布与升级

每个实现位于独立 `DancePlugin-*` 仓库，构建为自包含 ESM，并默认导出插件实例或宿主加载器支持的构造形式。主仓不保存官方插件源码。

生产发布流程：

1. 构建、测试独立实现并创建不可变 SemVer 制品；
2. 计算 SRI 完整性摘要；
3. 在 `DancingStore` 提交 manifest；
4. Store 校验协议兼容范围、能力、权限、HTTPS 制品与镜像；
5. 宿主发现更高版本后展示版本及新增权限；
6. 下载候选、校验、准备并原子激活，失败恢复旧版本。

插件 manifest v1 包含身份、发布者、仓库、许可证、兼容范围、`distribution`、能力、权限、状态与时间信息。国内外镜像使用固定版本 URL；声明镜像时必须提供完整性摘要。

::: warning Dev Bridge 不是发布入口
`dancingmusic dev` 只用于本机测试。注入实现必须显示“测试”标识、仅在当前会话生效，不能覆盖正式安装记录。
:::

参见 [DancingStore / MusicStore](/ecosystem/stores) 与 [CLI](/ecosystem/cli)。
