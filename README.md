# DancingMusic Docs

DancingMusic 组织的统一文档源与独立 GitHub Pages 文档站。插件、音乐连接器、协议、宿主和跨项目文档将逐步迁移到这里统一维护。

## 本地开发

需要 Node.js 20 和 pnpm 9：

```bash
pnpm install --frozen-lockfile
pnpm docs:dev
```

构建与本地预览：

```bash
pnpm docs:build
pnpm docs:preview
```

## GitHub Pages

推送到 `main` 后，[`deploy-pages.yml`](.github/workflows/deploy-pages.yml) 会构建并部署站点；维护者也可以通过 `workflow_dispatch` 从经过评审的 feature 分支进行部署验收。仓库的 Pages Source 必须设为 **GitHub Actions**。

公开文档地址为 <https://dancingmusic.github.io/docs/>。开发者上传单个连接器、发布自定义市场或添加第三方插件源的网页教程位于 <https://dancingmusic.github.io/docs/ecosystem/custom-sources>，不是只保存在 Git 仓库中的 Markdown 说明。

默认站点地址是 `https://dancingmusic.github.io/docs/`，因此默认 `base` 为 `/docs/`。若以后绑定独立域名：

1. 在仓库 Actions Variables 新建 `DOCS_BASE_PATH`，值设为 `/`；
2. 在仓库 Pages 设置中配置并验证域名；
3. 在 `docs/public/CNAME` 写入域名并提交；
4. 等待 DNS 和 HTTPS 生效后再更新对外链接。

不要在尚未确定域名时提交占位 `CNAME`，否则会破坏当前项目 Pages 路由。

## 文档结构

```text
docs/
├── index.md
├── guide/
├── plugins/
├── connectors/
├── protocols/
├── ecosystem/
├── host/
└── public/
```

- `guide/`：用户与开发者通用指南。
- `plugins/`：插件开发、发布和接入文档。
- `connectors/`：音乐连接器开发、发布和接入文档。
- `protocols/`：DancePlugin 与 MusicConnect 协议说明。
- `ecosystem/`：DancingStore、MusicStore、CLI、manifest 和发布 API。
- `host/`：宿主公开边界与 Dev Bridge 协议。
- `public/`：图标、静态附件以及确认后的 `CNAME`。

API 参考页以各包根导出和精确源码提交为依据；宿主私有结构、兼容导出和当前实现缺口必须单独标注。

## 发布约束

- 文档站是文档唯一公开展示入口，协议和实现仓库只保留就近 README 与链接。
- 不提交密钥、Token、Cookie、内部地址或受限组织资料。
- 合并前至少运行 `pnpm docs:build`，确保链接和静态构建没有错误。
