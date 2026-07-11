# DancingMusic Docs Instructions

先阅读 `README.md` 和 `openspec/DOCS_SITE.md` 再修改文档站。

- 本仓库是统一文档源和独立 GitHub Pages 站点，不承载宿主、插件或连接器运行时代码。
- 文档按产品能力归档，不把具体实现源码复制到这里。
- 新增页面时同步维护导航或侧边栏，并确保站内链接适配 Pages `base`。
- 不提交密钥、Cookie、Token、内网地址或 `.github-private` 内容。
- 修改配置或依赖后必须运行 `pnpm docs:build`。
