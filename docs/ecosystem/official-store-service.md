# 官方 StoreService

官方 StoreService 为 DancingMusic 宿主提供稳定、可验证的插件和音乐连接器目录。它是 **分发与缓存层**，不替代 DancingStore、MusicStore 的审核事实源，也不保存实现源码。

## 接口安全分层

“接口加密”不能把公开下载与内部写操作混为一类。StoreService 对所有接口强制
HTTPS，并按用途叠加不同的应用层保护：

| 接口类型 | 可见性 | 应用层保护 | 客户端判定 |
| --- | --- | --- | --- |
| 官方目录 `GET /v1/catalog/**` | 公开只读 | ES256 签名 envelope | 固定 origin、公钥、`keyId`、时间与 sequence |
| 内容寻址制品 `GET /v1/artifacts/**` | 公开只读 | manifest SHA-256 + 不可变路径 | 路径摘要与下载字节同时匹配 |
| 健康检查 `GET /health` | 最小公开状态 | 不返回配置、版本细节或秘密 | 仅用于存活探测 |
| CLI 登录、资料、上传与投稿 `/v1/**` | 账号受保护 | DancingMusic token + 临时 ECDH/HKDF 会话 + AES-256-GCM | scope、ownership、时间窗、nonce、AEAD 与业务状态全部通过 |
| 内部导入及后续运维写接口 | 受保护 | Bearer + AES-256-GCM 请求/响应加密 | 鉴权、时间窗、nonce 与 AEAD 全部通过 |

公开目录和公开制品不能依赖 App 内置的共享解密密钥：一旦把同一对称密钥分发给
所有客户端，它就不再是秘密。公开读取的正确安全模型是 HTTPS 保护传输、ES256
证明目录发布者身份、SHA-256 固定制品字节。内部写接口不面向 App，除 HTTPS 外
还必须使用下面的应用层加密契约。公开 CLI 不能持有内部预共享 AES key，开发者
账号接口使用独立的临时会话契约。

## 开发者账号与发布 API

账号 API 把区域账号提供者与公开 CLI 会话隔离。浏览器 PKCE 或设备码审批只向 CLI
返回一次性 authorization code；StoreService 再签发短期、受 audience/scope 约束的
access token 和每次使用都轮换的 opaque refresh token。服务端只保存 refresh token
的摘要；检测到旧 refresh token 被复用时撤销整个 token family。

开发者接口按职责分组：

```text
POST /v1/auth/device/authorize
POST /v1/auth/device/inspect
POST /v1/auth/device/approve
POST /v1/auth/token
POST /v1/auth/whoami
POST /v1/auth/revoke
POST /v1/uploads/prepare
POST /v1/uploads/{id}/chunks/{index}
POST /v1/uploads/{id}/complete
POST /v1/submissions/publish
POST /v1/submissions/status
```

具体部署可以把制品分块直接写入私有 staging，并由校验 worker 处理；API 不接受可变
或带凭据的任意 artifact URL。投稿必须引用已经完成摘要与协议校验的 upload id。
普通账号只能创建 `pending_review`，不能调用批准、签名发布或官方身份写入。

### 开发者会话加密

CLI 从固定 HTTPS origin 取得带签名的服务端加密公钥，并为当前会话生成临时密钥。
双方通过 ECDH 与 HKDF-SHA-256 派生方向独立的 AES-256-GCM key。envelope 至少绑定
协议版本、server key id、session id、timestamp、nonce、HTTP method 与规范化 path；
响应还绑定 status 和原请求 nonce。服务端在所有实例共享的存储中原子 claim nonce，
重放或 claim 失败均在业务处理前失败关闭。

上传分块使用一次性内容密钥和由 upload id、chunk index 派生的唯一 nonce/AAD；服务端
必须拒绝缺块、重复块、乱序覆盖、超限字节和组装后摘要不符。会话 key、内容 key、
access/refresh token、账号提供者 token 与解密明文不得进入 URL、manifest 或普通日志。

这套协议和下面的内部预共享 AES 契约使用不同 key、audience、路由与权限，不能互换。

## 对外只读契约

官方源提供两个目录端点：

```text
GET /v1/catalog/plugins/index.json
GET /v1/catalog/connectors/index.json
```

生产宿主从发布配置获得官方 HTTPS origin，并把上面的相对路径拼接到该 origin。文档、插件或连接器不得硬编码尚未发布的域名，也不得根据仓库地址猜测目录地址。

两个端点都返回同一种 ES256 扁平签名 envelope；`payload` 分别直接承载 DancingStore 插件 registry 或 MusicStore 连接器 registry。响应应支持 `ETag`、`If-None-Match` 与 `Cache-Control`，但 HTTP 缓存不能替代签名、有效期和防回滚校验。

目录中的官方制品 URL 必须使用同源内容寻址路径：

```text
GET /v1/artifacts/connectors/{id}/{version}/{sha256Hex}/index.js
GET /v1/artifacts/plugins/{id}/{version}/{sha256Hex}/index.js
```

`sha256Hex` 是 manifest 中 SHA-256 SRI 对应的 64 位小写十六进制摘要。URL 不得携带查询参数、凭据或私有 Git 定位信息。

## ES256 扁平 envelope

传输结构是普通 JSON 对象，不是 JWS JSON Serialization：

```ts
interface OfficialStoreEnvelope<TRegistry> {
  schemaVersion: 1
  algorithm: 'ES256'
  keyId: string
  payloadKind: 'connectors' | 'plugins'
  sequence: number
  issuedAt: string
  expiresAt: string
  payload: TRegistry
  signature: string
}
```

- `algorithm` 固定为 `ES256`，使用 P-256 与 SHA-256；
- `payloadKind` 必须与端点绑定：连接器端点为 `connectors`，插件端点为 `plugins`；
- `sequence` 是对应官方源严格递增的正安全整数；
- `issuedAt` 与 `expiresAt` 使用 UTC ISO 8601，且后者必须晚于前者；
- `payload` 是私有 catalog lifecycle 生成、并已把制品地址重写为 `/v1/artifacts/...` 的 active Store registry 对象，不增加 `officialProfile`、`channel`、撤回记录或其他传输 wrapper；
- `signature` 是无填充 base64url 编码的 64 字节 IEEE-P1363 `R || S`，不是 ASN.1 DER。

签名时先删除 `signature` 字段，再对其余完整对象生成确定性 canonical JSON：对象 key 按字典序排列，数组保持原顺序，字符串与有限数字使用 JSON 编码。最终对 canonical JSON 的 UTF-8 字节执行 ES256 签名。`schemaVersion`、算法、key ID、payload kind、sequence、时间与 payload 因此被一起认证。

### 空官方 profile

空官方 profile 是合法且明确的发布状态，表示当前没有任何官方推荐或预装实现。profile 在 Store 构建阶段已经被解析，因此公开 envelope 不包含 `officialProfile` 字段；对应 payload 的 `connectors: []` 或 `plugins: []` 就是有效空目录。

宿主必须继续保留已安装的本地实现并允许用户添加第三方源，不得自动补入历史预置项。空 profile 不能伪造 `defaultPluginId`，也不能被转换成带默认项的旧 `OfficialDefaultsProfile`。

## 官方 profile 与私有 lifecycle

DancingStore 和 MusicStore 的官方 catalog profile 是经过代码评审的发布输入，条目统一使用 `publish/withdraw`：

```ts
type OfficialCatalogEntry =
  | { id: string; version: string; state: 'publish' }
  | {
      id: string
      version: string
      state: 'withdraw'
      reason: string
      at: string
    }
```

`publish` 不得携带 `reason/at`；`withdraw` 必须携带非空原因和 UTC 时间。MusicStore profile 使用数字 `schemaVersion: 1` 与 ID `official-connectors`，DancingStore profile 使用字符串 `schemaVersion: "1"` 与 ID `official-plugins`。

profile 表达 Store 侧审核后的期望状态，StoreService 受保护分支中的 `config/catalog-lifecycle.json` 才是实际发布控制面。私有 lifecycle 保存活动或撤回状态、固定的 Store source snapshot、制品导入信息、actor、reason、时间和审计事件；这些内部字段不得进入公开静态目录、客户端或普通日志。

生命周期规则如下：

- 首次 publish 必须绑定已审核 Store source；恢复发布可复用仍在保留期内的 source snapshot，或使用新的已审核输入；
- 同一 ID 发布新版本时，旧活动版本自动撤回；
- withdraw 必须记录 actor、reason 和 at；
- 每次 publish 或 withdraw 都让 lifecycle sequence 恰好增加一次，并追加私有审计事件；
- 公开 payload 只投影 `status: active` 的记录，不包含 withdrawals、source snapshot 或审计历史。

## 宿主校验顺序

宿主消费目录时依次执行：

1. 仅接受发布配置中明确允许的 HTTPS origin；
2. 严格校验 envelope 字段，拒绝未知字段、非 `ES256`、不匹配的 `payloadKind` 或未固定的 `keyId`；
3. 删除 `signature`，用相同 canonical JSON 规则重建 UTF-8 签名字节，并使用固定的 P-256 公钥验证 IEEE-P1363 签名；
4. 对 `payload` 执行对应 Store registry envelope 和逐项 manifest 校验；
5. 拒绝已经过期或生成时间明显在未来的 payload；
6. 对比本地已接受的最高 `sequence`，默认拒绝回退；
7. 验证每个制品 URL 与目录同源，并精确匹配 `/v1/artifacts/{kind}/{id}/{version}/{sha256Hex}/index.js`；
8. 下载制品后校验 manifest 声明的 SHA-256 SRI，再进入 prepare/activate 流程。

校验失败时继续使用仍在有效期内、签名有效且不低于已接受 sequence 的最后成功目录。没有安全缓存时，目录状态应显示不可用；宿主不能降级到未签名 JSON，也不能拼接 Git 下载地址。

## 存储与分发边界

```text
DancingStore / MusicStore
        │ CI 构建、schema 校验
        ▼
私有 Git Release / Package / LFS（制品事实源）
        │ CI 按固定版本读取
        │ SHA-256 回读验证
        ▼
CloudBase Static Hosting（内容寻址公开缓存）
        │
        ├── v1/artifacts/plugins/{id}/{version}/{sha256}/index.js
        └── v1/artifacts/connectors/{id}/{version}/{sha256}/index.js
```

- manifest 和 registry 仍由对应 Store 仓库审核和生成；
- 大文件、源码归档和历史版本由私有 Git Release、Package Registry 或 Git LFS 管理；
- CloudBase Static Hosting 只保存已经批准、可公开下载的精确制品和目录缓存；
- 私有 Git 项目路径、原始下载 URL、部署令牌和访问凭据不得写入 manifest、envelope、日志或客户端；
- 内容寻址路径中的 SHA-256 必须对应实际字节，已发布路径不可覆盖；
- Static Hosting 不充当动态鉴权代理。未预热或校验失败的制品不得进入官方目录。

私有 Git 是制品事实源，Static Hosting 是可重建缓存。删除缓存不会改变已审核版本；重新预热必须从固定 tag、release asset、package version 或 LFS object 读取同一字节并再次验 SHA-256。

### 内部导入 API

当前服务端提供两个动态运维接口，它们不是宿主 Store 源：

| 接口 | 用途 |
| --- | --- |
| `GET /health` | 返回最小服务存活状态 |
| `POST /internal/v1/artifacts/import` | 从允许列表中的私有 GitHub 仓库导入数字 Release asset ID |

导入接口解密后的明文只接受 `kind`、`artifactId`、`version`、`owner`、`repository`、正整数 `releaseAssetId` 和预期 `sha256`，不接受任意下载 URL。它要求内部 bearer 鉴权、限制密文和解密后的请求体，并校验仓库与每次重定向的 HTTPS hostname、字节上限和最终 SHA-256。明文 import JSON 以 HTTP `415` 拒绝；鉴权错误和日志不得暴露任何已配置凭据、加密密钥、解密明文或 GCM 失败细节。

### 内部写接口加密契约

内部写请求的 `Content-Type` 固定为
`application/vnd.dancingmusic.encrypted+json`。客户端先通过 HTTPS 和 bearer
鉴权，再提交严格 AES-256-GCM envelope；未知字段必须拒绝：

```ts
interface InternalEncryptedEnvelope {
  version: 1
  keyId: string
  timestamp: string
  nonce: string
  ciphertext: string
  tag: string
}
```

- AES key 固定为 256 bit，只从服务端密钥管理与受保护 CI secret 注入；不得写入
  仓库、Static Hosting、客户端配置或日志；
- `nonce` 同时是 12 字节 AES-GCM IV，每个方向、每次消息都必须随机生成，且不得
  在同一 key 下复用；`tag` 为 16 字节；`nonce`、`ciphertext` 和 `tag` 使用无填充
  base64url；
- 请求 AAD 按固定顺序绑定域标识、version、`keyId`、timestamp、nonce、HTTP
  method 和规范化 path，防止密文被换端点或换方法使用；
- timestamp 使用 UTC。默认最大请求年龄为 5 分钟，最多允许未来 30 秒的时钟
  偏差；超出窗口的请求在执行任何写操作前拒绝；
- 解密与 GCM tag 校验成功后，服务端通过可持久化的 replay guard 原子执行
  `claim(keyId + nonce, expiresAt)`。已经 claim 的 nonce 一律拒绝，记录保留时间不得
  短于请求接受窗口。生产 replay guard 必须把 claim 原子持久化到所有服务实例
  共享的存储；仅进程内存的实现只能用于单元测试和本机开发，不能进入生产；
- replay guard 超时、不可达或无法确认 claim 结果时必须 fail-closed，不执行导入、
  发布、下架或其他写操作，并返回使用同一加密响应契约保护的 HTTP `503`；不得
  为了可用性降级为跳过 nonce 检查；
- JSON schema、业务授权与幂等检查全部通过后才能导入、发布、下架或删除；失败
  响应不得指出究竟是 bearer、nonce、tag 还是明文字段错误；
- 成功与错误响应也使用相同 `keyId` 和全新的随机 nonce 进行 AES-256-GCM 加密，
  响应 AAD 在相同固定域上额外绑定原请求 nonce 与 HTTP status，避免同一路径、
  同一状态下的响应被串换到另一请求，也避免密文被解释成不同状态；
- bearer 和 AES key 分属不同用途并可独立轮换。只拿到其中一个不能构造有效写
  请求；轮换窗口通过 `keyId` 同时接受受限的当前/下一把 key，不接受由请求自行
  引入的新信任 key。

`GET /health`、公开目录和公开制品不进入这个对称加密协议。内部 endpoint、密钥
分发方式和 replay guard 存储属于受限运维配置；公开文档只定义安全性质，不提供
可用凭据、真实 key ID 或生产请求样本。

导入字节先写入不可猜测的 Cloud Storage staging key，成功后提升到内容寻址 final key，最后才把元数据写入 NoSQL；失败时清理 staging，且不能发布元数据。当前 HTTP importer 只实现私有 GitHub Release asset。Package Registry 与 LFS 可以作为冷源策略，但必须由受保护 CI 的专用 adapter 预热，不能伪装成该接口已支持的输入。

## CI 发布流程

正式发布由受保护 CI 执行：

1. 固定 Store 提交、经过评审的官方 catalog profile，以及 StoreService 受保护分支中的私有 lifecycle；
2. 构建 registry，并执行 Store schema、唯一 ID、版本、权限和 URL 校验；
3. 从私有 Git 的固定 Release、Package 或 LFS object 读取制品；
4. 计算并比对 manifest 中的 SHA-256 SRI；
5. 上传到新的内容寻址 Static Hosting 路径，再从公开缓存回读验摘要；
6. 对 profile 的 publish/withdraw 意图执行私有 lifecycle 操作；每个操作只增加一次 sequence，并把 active 条目投影成 Store registry payload；
7. 使用受保护的 ES256 发布密钥签名；
8. 在同一 staging 目录生成两个 envelope 与全部制品；两个目录都成功后才原子替换完整输出目录；
9. 从官方 endpoint 回读，完成签名、schema、sequence、registry 与制品抽样验证。

任何步骤失败都不得替换当前输出。插件和连接器 envelope 独立验签，但构建和静态发布是一个原子批次；其中一个失败时两个稳定 endpoint 都保持上一批次。

### 体积上限

官方缓存接收的单个可执行 ESM 制品上限为：

| 类型 | 上限 |
| --- | --- |
| 音乐连接器 | 5 MiB |
| Dancing 插件 | 10 MiB |

Source Map、调试符号、源码包、演示视频和其他大文件不进入官方可执行缓存，继续留在私有 Git 冷源。超过上限的实现必须拆分或优化，不能通过重定向或分片绕过审核。

## 密钥轮换

- 宿主信任集可同时包含当前 key 和下一把 key；`keyId` 只用于选 key，不增加信任；
- 新 key 必须通过旧 key 签名的宿主发布配置或应用版本分发，不能由目录响应自行声明为可信；
- 轮换期间先发布包含双 key 信任集的宿主，再让 CI 使用新 key 签名；
- 观察窗口结束且旧目录全部过期后，才从后续宿主版本移除旧 key；
- 签名私钥只存在于受保护的 CI/密钥管理环境，不进入仓库、Static Hosting 或客户端。

私钥疑似泄露时立即停止发布、撤销对应 CI 权限、使用已预置的应急 key 提升 sequence 重新签名，并发布宿主安全更新移除受影响 key。

## 防回滚、撤回与灾备

### 防回滚

宿主按官方源分别持久化最高已接受 sequence。较低 sequence 即使签名和有效期合法，也必须拒绝。灾备切换不能重置 sequence；恢复发布必须使用更大的值。

### 撤回

撤回实现时，Store profile 为精确 ID 与版本提交带 `reason/at` 的 `state: withdraw`，受保护流程再以明确 actor 执行 lifecycle withdraw。该操作将 sequence 增加一次；下一个公开 payload 只包含剩余 active 条目，不公开撤回原因、actor 或审计记录。旧 manifest 的 `withdrawn/deprecated/unlisted` 可以继续表达实现维护状态，但不能替代 lifecycle 操作。

撤回只阻止新的发现、安装或升级，不应静默删除用户本地数据。需要阻止运行的安全事件必须通过宿主安全策略单独处理。

预热缓存默认在撤回后保留 30 天，以便审计和现有安装验证。清理 planner 只列出超过保留期、处于 withdrawn 且未被任何 active 条目引用的缓存 key；它本身不删除数据。物理删除是单独的受保护运维或 CI 步骤。若法律或安全原因还必须删除冷源，应先完成目录撤回，再按审计流程分别清理缓存和私有 Git 制品。

### 灾备

- Store Git 历史、私有 Git 制品和发布 sequence 台账分别备份；
- Static Hosting 可从固定制品和摘要完整重建，不是唯一备份；
- 灾备 origin 必须由受签名保护的宿主发布配置启用，不能由目录响应任意跳转；
- 切换后保持相同 payload、签名、内容寻址路径和单调 sequence；
- 定期执行回源、缓存重建、envelope 验签和稳定输出回滚演练。

## 第三方源

用户可以添加符合 Store/连接器/插件协议的第三方源，不要求它位于 GitHub，也不要求由官方审核。第三方源必须使用独立 origin、独立信任 key 和清晰的来源标识。

即使第三方源复用相同 envelope、通过 ES256 验签，或包含官方 Store 中同名 ID，也不得显示为“官方”。官方身份只由宿主固定的官方 origin 与 signing key profile 共同确定。安装第三方实现前，宿主仍需展示发布者、权限、账号要求、签名状态和制品摘要。

继续阅读：[Store 总览](/ecosystem/stores) · [DancingStore API](/ecosystem/dancing-store-api) · [MusicStore API](/ecosystem/music-store-api) · [发布与升级](/ecosystem/releases)

用户安装入口见：[从 App 市场安装](/guide/app-market)。开发者来源与侧载边界见：[添加自定义来源](/ecosystem/custom-sources)。维护者流程见：[Store 审核与撤回](/ecosystem/store-review)。
