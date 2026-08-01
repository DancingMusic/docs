# DancePlugin API 参考

<span class="sdk-badge">@dancingmusic/plugin-sdk · 1.2.0</span>

本页对应协议仓 `main@389288a82a9513e981b7063afd50f2aea7d2cfbd` 的公开导出。生产项目应固定到明确的版本标签或完整提交，不要依赖浮动的 `main`。

```bash
npm install github:DancingMusic/DancingPlugin#389288a82a9513e981b7063afd50f2aea7d2cfbd
```

## 公开导出

| 分组 | 导出 |
| --- | --- |
| 核心 | `DancePlugin`、`DancePluginConfig`、`AudioData` |
| 节奏 | `DanceRhythmFrame`、`DanceRhythmBands`、`DanceBeatFrame`、`DanceBeatCombo`、`DanceBeatSource` |
| 宿主动作 | `DanceHostActions`、`DanceHostPlaylistRequest`、`DanceHostPlaylistDetailSnapshot`、`DanceHostPlaylistTrackSnapshot` |
| 舞台状态 | `DanceHostStageState`、`DanceHostStagePanel`、`DanceHostStagePanelShift` |
| 歌词画布 | `LyricLine`、`DanceLyricsCanvasSong`、`DanceLyricsCanvasFrame`、`DanceLyricsCanvasRenderer` |
| Registry 兼容类型 | `PluginRegistryEntry`、`PluginRegistry`、`DanceStoreItem` |
| 辅助函数 | `createEmptyAudioData()`、`createEmptyRhythmFrame()`、`SDK_VERSION` |

`DanceStoreItem` 已弃用，新代码直接使用 `DancePlugin`。插件发布和发现记录由 DancingStore 定义，不要用 SDK 的兼容类型替代 Store manifest。

## `DancePlugin`

```ts
interface DancePlugin {
  config: DancePluginConfig
  init(canvas: HTMLCanvasElement): void
  render(audioData: AudioData, deltaTime: number, isPlaying: boolean): void
  dispose(): void
  resize?(width: number, height: number): void
  updateSettings?(settings: Record<string, any>): void
  createLyricsCanvasRenderer?(): DanceLyricsCanvasRenderer
}
```

| 成员 | 调用时机 | 约束 |
| --- | --- | --- |
| `config` | 加载时读取 | 插件身份和声明式能力；运行中不要修改 |
| `init(canvas)` | 创建或恢复尚未初始化的运行时时 | 创建 2D/WebGL 上下文和插件资源 |
| `render(audioData, deltaTime, isPlaying)` | 每个动画帧 | `deltaTime` 单位为秒；不要在这里创建长期资源 |
| `resize(width, height)` | Canvas 尺寸变化 | 尺寸为宿主提供的 CSS 像素 |
| `updateSettings(settings)` | 设置或宿主只读上下文变化 | 未声明的宿主字段必须按可选值处理 |
| `createLyricsCanvasRenderer()` | 宿主创建歌词局部画布时 | 每个主舞台或副舞台必须返回新的 renderer 实例 |
| `dispose()` | 运行时淘汰、替换、销毁或失败清理时 | 释放动画、监听器、计时器、Canvas/WebGL/Three.js 资源 |

首次初始化的典型顺序：

```text
init(canvas) → resize?(width, height) → updateSettings?(snapshot) → render(...) × N → dispose()
```

动态 ESM 默认导出可以是插件实例或无参插件 class。宿主可能预热并复用 WebGL 运行时，插件不得假设每次选择都会重新 `init()`，也不得假设切走后立即 `dispose()`；插件只应以实际生命周期回调管理资源。

`resize()` 的尺寸使用 CSS 像素，WebGL 插件自行处理 DPR 和 drawing buffer。`updateSettings()` 在设置或宿主快照变化时调用，不是逐帧 API。

初始化、render、resize 或 updateSettings 失败时，宿主负责隔离故障；插件不能假定失败后仍会继续收到帧。`dispose()` 应允许在部分初始化后调用。

## `DancePluginConfig`

必填字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 稳定的 kebab-case 插件 ID |
| `name` | `string` | 展示名称 |
| `description` | `string` | 简短说明 |
| `author` | `string` | 作者或组织 |
| `version` | `string` | 插件自身 SemVer |
| `category` | `abstract \| particle \| geometric \| nature \| other` | 商店分类 |
| `price` | `number` | `0` 表示免费；交易能力不属于当前 Store |

可选字段：

| 字段 | 类型 | 默认行为 |
| --- | --- | --- |
| `thumbnail` | `string` | 无预览图 |
| `hostOverlay.showSongCover` | `boolean` | `true` |
| `hostOverlay.showSongMetadata` | `boolean` | `true` |
| `rendering.context` | `2d \| webgl` | `2d` |
| `stageMotion.panelShift` | `host-transform \| plugin-content` | `host-transform` |
| `settingSections` | `DancePluginSettingSection[]` | 不分组 |
| `settings` | `Record<string, DancePluginSettingDefinition>` | 无用户设置 |

`loadedFrom` 与 `source` 是加载器写入的只读兼容字段，插件作者不应提供或修改。

`price` 是旧协议保留的必填兼容字段。DancingStore 当前没有商品、订单或支付边界，新实现使用 `price: 0`。

### 设置定义

```ts
type SettingDefinition = {
  type: 'number' | 'boolean' | 'color' | 'select'
  label: string
  default: any
  min?: number
  max?: number
  step?: number
  options?: Array<string | { label: string; value: string }>
  section?: string
  order?: number
  help?: string
  disabled?: boolean
}
```

`DancePluginSettingDefinition`、`DancePluginSettingSection` 和 `DancePluginSettingOption` 当前没有从包根导出为可命名类型；上面的结构用于说明字段。需要派生类型时使用 `DancePluginConfig['settings']`，不要从 `src/types` 内部路径导入。

`section` 应引用 `settingSections[].id`。设置 UI 由宿主渲染，插件不能向宿主 DOM 注入自己的表单。

## `AudioData`

| 字段 | 类型 | 范围或含义 |
| --- | --- | --- |
| `frequencyData` | `Uint8Array` | FFT 频谱，每个 bin 为 `0–255` |
| `timeDomainData` | `Uint8Array` | 时域波形 |
| `bassLevel` / `midLevel` / `trebleLevel` | `number` | 各频段能量，通常为 `0–1` |
| `volume` | `number` | 总音量，通常为 `0–1` |
| `energy` | `number` | 非线性总能量，通常为 `0–1` |
| `beatDetected` | `boolean` | 当前帧是否命中节拍 |
| `bpm` | `number` | 尚未估算时为 `0` |
| `bassChange` / `volumeChange` | `number` | 相对上一帧的变化率，通常为 `-1–1` |
| `rhythm` | `DanceRhythmFrame` | 宿主生成的统一节奏帧 |

高级插件优先消费 `rhythm`，不要自行挂接 analyser。

### `DanceRhythmFrame`

| 区域 | 字段 |
| --- | --- |
| `bands` | `sub`、`kick`、`low`、`body`、`vocal`、`snap`、`mid`、`treble`、`volume`、`energy` |
| `onset` | `bass`、`energy`、`score` |
| `section` | `energy`、`low`、`lift`、`dynamics`、`density`、`climax`、`bloom` |
| `beat` | `hit`、`time`、`strength`、`confidence`、`score`、`low`、`body`、`vocal`、`snap`、`mass`、`sharpness`、`tempoAssist`、`tempoGap`、`tempoConfidence`、`combo`、`source` |
| 顶层 | `pulse`、`bass`、`mid`、`treble`、`energy` |

`DanceBeatCombo` 可取 `none/downbeat/push/drop/rebound/accent`；`DanceBeatSource` 可取 `silent/realtime/scheduled/fallback`。所有数值都应容忍短暂的 `0` 和降级数据。

## 宿主动作

宿主可通过 `updateSettings({ hostActions })` 注入 `DanceHostActions`：

| 方法 | 作用 | 返回 |
| --- | --- | --- |
| `playQueueIndex(index)` | 请求播放当前队列中的索引 | `void \| Promise<void>` |
| `playPlaylist(request)` | 请求解析并播放宿主已知歌单 | `void \| Promise<void>` |
| `getPlaylistDetail(request)` | 请求只读歌单快照 | 快照或 `Promise` |
| `openPlaylistDetail(request)` | 请求打开宿主自己的详情 UI | `void \| Promise<void>` |

```ts
interface DanceHostPlaylistRequest {
  id: string
  title?: string
  startIndex?: number
}

interface DanceHostPlaylistTrackSnapshot {
  id: string
  title: string
  artist: string
  album?: string
  cover?: string
  durationSec?: number
}

interface DanceHostPlaylistDetailSnapshot {
  id: string
  title?: string
  tracks: DanceHostPlaylistTrackSnapshot[]
}
```

这些方法都可缺省，宿主也可以拒绝无效请求。插件不得持有连接器实例、凭据或原始播放地址。

## 舞台状态

选择 `stageMotion.panelShift: 'plugin-content'` 后，插件通过 `updateSettings({ hostStage })` 读取：

```ts
interface DanceHostStageState {
  panel: 'none' | 'dance-switcher'
  expanded: boolean
  shiftX: number
  scale: number
}
```

`shiftX` 使用 CSS 像素，`scale: 1` 表示中性状态。插件只移动自己的前景或相机，不得改变宿主 Canvas 尺寸、移动宿主 DOM 或渲染宿主面板。

## 歌词局部画布

`createLyricsCanvasRenderer()` 是 1.2.0 的可选能力。宿主负责创建、定位、缩放和销毁歌词区域 Canvas，插件只负责绘制。

```ts
interface DanceLyricsCanvasRenderer {
  init(canvas: HTMLCanvasElement): void
  render(frame: DanceLyricsCanvasFrame): void
  resize?(width: number, height: number): void
  dispose?(): void
}

interface LyricLine {
  time: number
  text: string
}

interface DanceLyricsCanvasSong {
  id?: string
  title: string
  artist?: string
  album?: string
  cover?: string
  durationSec?: number
}

interface DanceLyricsCanvasFrame {
  readonly audioData: AudioData
  readonly deltaTime: number
  readonly isPlaying: boolean
  readonly currentTime: number
  readonly song: Readonly<DanceLyricsCanvasSong> | null
  readonly previousLyric: Readonly<LyricLine> | null
  readonly currentLyric: Readonly<LyricLine> | null
  readonly nextLyric: Readonly<LyricLine> | null
  readonly settings: Readonly<Record<string, unknown>>
}
```

所有时间字段都以秒为单位。最小 renderer 可以只绘制当前歌词：

```ts
class LyricsRenderer implements DanceLyricsCanvasRenderer {
  private context: CanvasRenderingContext2D | null = null

  init(canvas: HTMLCanvasElement) {
    this.context = canvas.getContext('2d')
  }

  render(frame: DanceLyricsCanvasFrame) {
    if (!this.context) return
    const { width, height } = this.context.canvas
    this.context.clearRect(0, 0, width, height)
    this.context.fillText(frame.currentLyric?.text ?? '', 24, height - 40)
  }

  dispose() {
    this.context = null
  }
}
```

歌词 renderer 不得自行请求歌词、调用连接器、控制播放或修改主舞台。未实现、初始化失败或渲染失败时，宿主继续使用默认歌词叠层。

## 辅助函数

```ts
import {
  createEmptyAudioData,
  createEmptyRhythmFrame,
  SDK_VERSION,
} from '@dancingmusic/plugin-sdk'
```

- `createEmptyAudioData()`：创建完整的静音 `AudioData`，适合预览、暂停态和测试。
- `createEmptyRhythmFrame()`：创建全零节奏帧。
- `SDK_VERSION`：当前包声明的协议版本字符串。

## 旧版 Registry 兼容类型

协议包仍导出：

```ts
interface PluginRegistryEntry {
  id: string
  name: string
  description: string
  author: string
  version: string
  category: DancePluginConfig['category']
  price: number
  bundleUrl: string
  sdkVersion: string
  thumbnail?: string
  preview?: string
  checksumSha256?: string
  tags?: string[]
  publishedAt?: string
}

interface PluginRegistry {
  version: string
  updatedAt?: string
  plugins: PluginRegistryEntry[]
}

interface DanceStoreItem {
  config: DancePluginConfig
  installed: boolean
  enabled: boolean
  preview?: string
}
```

这些类型只用于旧调用方兼容。当前插件发布记录使用 DancingStore `PluginManifest`，完整性使用 SRI；不要把旧 `checksumSha256` 十六进制字段写进新 Store manifest。`DanceStoreItem` 已弃用。

## 兼容与安全

- 只从包根入口导入公开类型，不导入 `src/*` 内部路径。
- 对所有可选方法、动作和宿主上下文做能力检测。
- 自包含 ESM 制品必须固定版本并由 DancingStore 声明权限和完整性。
- 插件当前运行在宿主 renderer JavaScript 上下文，可访问 DOM；只安装可信制品。
- 插件不能直接导入宿主模块或 MusicConnect。

官方 Dance 市场使用 DancingStore manifest 和 StoreService 签名目录。旧 `PluginRegistry` 只用于第三方/兼容来源，不包含完整官方 provenance，也不能仅凭 `author`、URL 或同名 ID 获得官方身份。自定义条目必须固定 SemVer bundle URL，并提供 `checksumSha256`；缺少摘要的旧条目属于未签名侧载，不适合正式分发。

插件当前与 renderer 共享 JavaScript 上下文，侧载风险高于隔离 Worker 中的音乐连接器。自定义源只应通过“设置 → 开发者”的受限流程添加，开发迭代优先使用仅 loopback、仅当前会话的 Dev Bridge。详见：[添加自定义来源](/ecosystem/custom-sources)。

继续阅读：[SDK 快速开始](/plugins/sdk) · [插件发布](/plugins/distribution) · [DancingStore API](/ecosystem/dancing-store-api) · [自定义来源](/ecosystem/custom-sources)
