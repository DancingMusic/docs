# 发布与升级

## 主应用 Release

`DancingMusic/Release` 管理主仓构建后的公开安装包、Web bundle 和签名更新 manifest。GitHub 是国际源，Gitee `dancingmusic/Release` 是国内源。

两个源使用相同 tag、文件名、字节数、SHA-256 和 manifest。只有所有引用制品均已上传并远程回读验证后，才能发布 `update/stable.json` 或 `update/beta.json`。

桌面宿主默认采用 `notify`：检查更高兼容版本并让用户打开官方安装包，不静默替换。`auto` 源策略会在官方 GitHub/Gitee 源间竞速和回退。Web 产品不执行原生应用升级。

## 实现升级

插件与连接器从各自 Store 获取候选，执行：版本与兼容检查 → 权限差异确认 → 下载与 integrity 校验 → prepare → 原子 activate/persist → 失败 rollback。

Dev Bridge 与正式升级完全隔离；loopback bundle 永远不能成为发布候选。

## 私有诊断

Source map、dSYM/PDB、符号归档、签名与公证日志不得进入公开 Release 或公开 Actions artifact。密钥只存在于受保护的仓库/环境 secrets。
