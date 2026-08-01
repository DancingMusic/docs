# 发布与升级

## 主应用 Release

`DancingMusic/Release` 管理主仓构建后的公开安装包、Web bundle 和签名更新 manifest。GitHub 是国际源，Gitee `dancingmusic/Release` 是国内源。

两个源使用相同 tag、文件名、字节数、SHA-256 和 manifest。只有所有引用制品均已上传并远程回读验证后，才能发布 `update/stable.json` 或 `update/beta.json`。

桌面宿主默认采用 `notify`：检查更高兼容版本并让用户打开官方安装包，不静默替换。`auto` 源策略会在官方 GitHub/Gitee 源间竞速和回退。Web 产品不执行原生应用升级。

## 实现升级

插件与连接器从官方 StoreService 签名目录或用户明确添加的第三方源获取候选，执行：来源与 envelope 验签 → sequence 防回滚 → 版本与兼容检查 → 权限差异确认 → 下载与 integrity 校验 → prepare → 原子 activate/persist → 失败 rollback。

官方目录发布先从私有 Git 固定版本读取制品，校验 SHA-256，再预热 CloudBase Static Hosting 内容寻址缓存，最后原子切换稳定目录。连接器单制品不超过 5 MiB，Dancing 插件单制品不超过 10 MiB；Source Map、符号、源码归档和其他大文件只保留在私有 Git 冷源。详见：[官方 StoreService](/ecosystem/official-store-service)。

开发者自定义来源不经过这条官方发布链，只保存在当前设备；安装与更新风险见：[自定义来源](/ecosystem/custom-sources)。官方实现的上架、下架、恢复和紧急撤销见：[Store 审核流程](/ecosystem/store-review)。

Dev Bridge 与正式升级完全隔离；loopback bundle 永远不能成为发布候选。

## 私有诊断

Source map、dSYM/PDB、符号归档、签名与公证日志不得进入公开 Release 或公开 Actions artifact。密钥只存在于受保护的仓库/环境 secrets。
