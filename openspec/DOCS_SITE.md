# DancingMusic Documentation Site

- Status: authoritative
- Updated: 2026-08-02

## Ownership

This repository is the single source of public documentation for DancingMusic and owns the independent documentation website. Product, protocol, plugin and connector repositories may keep concise local READMEs, but long-form documentation belongs here.

## Site architecture

- VitePress builds static files from `docs/`.
- GitHub Actions deploys `docs/.vitepress/dist` with the official Pages artifact and deployment actions.
- The default project-site base path is `/docs/` for `https://dancingmusic.github.io/docs/`.
- A verified custom domain may switch the base to `/` through the `DOCS_BASE_PATH` Actions variable and a committed `docs/public/CNAME`.
- VitePress owns the generated `404.html`; deployment must preserve it.
- Navigation branding reuses the official DancingMusic product logo shared by the website and desktop host; independent placeholder artwork is not allowed.

## Content boundaries

- `guide`: product and contributor guides.
- `plugins`: DancePlugin implementation and distribution documentation.
- `connectors`: MusicConnect implementation and distribution documentation.
- `protocols`: public protocol documentation.
- `ecosystem`: DancingStore、MusicStore、CLI、manifest 与发布 API。
- `ecosystem/regional-automation`: 区域化运营控制面、内容治理、受控传播与采集的提案和验收边界；它不包含真实渠道凭据、私有地址或未部署端点。
- `ecosystem/official-store-service`: 官方 StoreService 的签名目录、制品缓存、发布与灾备边界。
- `ecosystem/custom-sources`: 单实现侧载、第三方 Store 源及其本机信任边界。
- `ecosystem/store-review`: 官方审核、上架、下架、恢复与紧急撤销流程。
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
- Official StoreService documentation MUST distinguish the Store repositories
  (review facts), the signed catalog service (distribution), CloudBase Static
  Hosting (content-addressed cache) and private Git hosting (artifact source of
  truth). It MUST NOT expose private Git locations or credentials.
- A cryptographically valid third-party source remains third-party. Only the
  pinned official origin and approved signing keys may identify a source as the
  official profile; an empty official profile is a valid, intentional state.
- StoreService API examples MUST use the implemented flat ES256 envelope and
  content-addressed `/v1/artifacts/...` paths. They MUST NOT describe the
  envelope as JWS JSON Serialization or add transport fields around the Store
  registry payload.
- StoreService security documentation MUST distinguish public read endpoints
  from internal service mutation and developer account endpoints. Every endpoint uses HTTPS. Public catalog
  and artifact responses remain publicly readable and use ES256 plus SHA-256
  for authenticity and byte integrity; documentation MUST NOT claim that a
  client-shared encryption key protects public files. Internal mutation
  requests require bearer authorization and AES-256-GCM encrypted request and
  response bodies, including a bounded timestamp and single-use nonce to reject
  replay. Response AAD MUST bind the originating request nonce and HTTP status.
  Production replay claims MUST be atomic and persistent across service
  instances; an unavailable replay guard fails closed with an encrypted `503`,
  and an in-memory guard is test-only. Key material, bearer values and decrypted
  payloads MUST NOT appear in public examples, query strings or ordinary logs.
- Public CLI/account APIs MUST NOT share the internal AES key. They document a
  browser/device authorization flow that returns only DancingMusic-scoped
  tokens, followed by signed server-key discovery, ephemeral ECDH/HKDF session
  derivation and per-message AES-256-GCM. Provider tokens, provider uid and
  production encryption material never appear in examples.
- Publisher documentation MUST distinguish account identity, public publisher
  snapshot, review state, signed catalog provenance and publish/withdraw state.
  Official branding is server-authoritative and cannot be inferred from a name,
  email, repository or self-declared manifest field.
- End-user guides MUST direct users to the built-in App markets for official
  connectors and plugins; manual source configuration is a developer or
  third-party workflow and MUST NOT be presented as an official prerequisite.
- Custom-source documentation MUST distinguish account access, upstream
  integrity, local digest pinning, unsigned side-loading and official review.
  Product copy examples stay provider-neutral; named music platforms belong
  only in explicit tutorial/reference sections.

## AI-assisted development copy

- Every ordinary documentation page exposes an AI development toolbar before
  the article. The default action copies one structured prompt containing the
  public page URL, docs source path, inferred owning repository/domain, project
  boundary reminders, verification expectations and the rendered article text.
- The toolbar also offers explicit actions to copy only the page context or the
  canonical page link. Copying is always a user gesture with visible success or
  failure feedback and keyboard-accessible menu behavior.
- AI target hints are advisory routing metadata, not authorization to edit a
  repository. The generated prompt MUST require the receiving agent to read the
  target repository's `AGENTS.md` and OpenSpec, inspect current Git state and
  resolve ownership before changing code.
- Public documentation may describe capabilities that are Proposed or not yet
  deployed. The generated prompt MUST tell the receiving agent to verify current
  implementation and maturity evidence instead of treating prose as runtime
  proof.
- The feature is clipboard-only. It MUST NOT send page content, selection,
  cookies, account state, local storage, referrers or clipboard data to an AI or
  third-party endpoint. Opening an AI provider with a prefilled prompt requires
  a separate future privacy review and explicit user confirmation.
- Copied content is derived only from the public article and public route
  metadata. Navigation, hidden DOM, browser storage and environment values are
  excluded. Pages may opt out through `aiCopy: false` frontmatter.

## Deployment policy

- Pull requests build the site but never deploy it.
- Pushes to `main` and explicit workflow dispatches may deploy.
- Deployments use least-privilege Pages permissions and concurrency cancellation.
- The build uses a frozen lockfile and a pinned Node major version.
- Developer upload and custom-source tutorials are public website content, not
  repository-only notes. Their canonical route is
  `https://dancingmusic.github.io/docs/ecosystem/custom-sources` (or the same
  route on an explicitly configured custom domain), and releases MUST verify
  that route after a Pages deployment.
