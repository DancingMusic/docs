# DancingMusic Documentation Site

- Status: authoritative
- Updated: 2026-07-30

## Ownership

This repository is the single source of public documentation for DancingMusic and owns the independent documentation website. Product, protocol, plugin and connector repositories may keep concise local READMEs, but long-form documentation belongs here.

## Site architecture

- VitePress builds static files from `docs/`.
- GitHub Actions deploys `docs/.vitepress/dist` with the official Pages artifact and deployment actions.
- The default project-site base path is `/docs/` for `https://dancingmusic.github.io/docs/`.
- A verified custom domain may switch the base to `/` through the `DOCS_BASE_PATH` Actions variable and a committed `docs/public/CNAME`.
- VitePress owns the generated `404.html`; deployment must preserve it.

## Content boundaries

- `guide`: product and contributor guides.
- `plugins`: DancePlugin implementation and distribution documentation.
- `connectors`: MusicConnect implementation and distribution documentation.
- `protocols`: public protocol documentation.
- `ecosystem`: DancingStore、MusicStore、CLI、manifest 与发布 API。
- `host`: 宿主公开边界和 Dev Bridge 开发协议；不公开私有运行时模块。
- Secrets, credentials, private organization material and implementation source are forbidden.
- Public connector pages document the host-owned credential vault and
  non-secret account/usage metadata, but MUST NOT collect or demonstrate with
  live Cookie, Token, password or API-key values.

## API reference policy

- API reference pages MUST name the owning package, current source version and
  exact source commit used for the documentation snapshot.
- Public TypeScript reference MUST follow the package root exports. Internal
  source types, host-only snapshots and compatibility exports are labeled
  separately and MUST NOT be presented as new stable API.
- Examples MUST use immutable dependency references and be valid under the
  owning package's TypeScript settings.
- Documentation MUST distinguish normative protocol behavior from current host,
  Store or CLI implementation gaps. A documented type does not imply every
  released host already supports it.
- Store machine endpoints, manifest schemas, validation errors, security
  boundaries and known compatibility behavior are documented without copying
  implementation source into this repository.

## Deployment policy

- Pull requests build the site but never deploy it.
- Pushes to `main` and explicit workflow dispatches may deploy.
- Deployments use least-privilege Pages permissions and concurrency cancellation.
- The build uses a frozen lockfile and a pinned Node major version.
