# DancePlugin SDK

<span class="sdk-badge">@dancingmusic/plugin-sdk · 1.2.0</span>

DancePlugin 是视觉插件与 DancingMusic 宿主之间的公开协议。插件消费宿主提供的数据并绘制舞台；它不能导入宿主模块，也不能直接调用音乐连接器。

## 安装与最小实现

```bash
npm install github:DancingMusic/DancingPlugin#389288a82a9513e981b7063afd50f2aea7d2cfbd
```

当前参考页对应协议仓 `main@389288a` 的包版本 1.2.0。仓库当前最新正式标签仍是 `v1.1.0`；需要只使用已发布标签的生产项目，应等待 1.2.0 正式标签，不要写入不存在的版本号。

```ts
import type { AudioData, DancePlugin, DancePluginConfig } from '@dancingmusic/plugin-sdk'

class ExamplePlugin implements DancePlugin {
  config: DancePluginConfig = {
    id: 'example-plugin', name: 'Example', description: 'Example visual',
    author: 'you', version: '1.0.0', category: 'abstract', price: 0,
    rendering: { context: '2d' }
  }
  private context: CanvasRenderingContext2D | null = null
  init(canvas: HTMLCanvasElement) { this.context = canvas.getContext('2d') }
  render(audio: AudioData, deltaTime: number, isPlaying: boolean) {
    /* 使用宿主提供的 audio、rhythm、秒制 deltaTime 和播放状态绘制 */
  }
  resize(width: number, height: number) { /* 可选 */ }
  updateSettings(settings: Record<string, unknown>) { /* 可选 */ }
  dispose() { this.context = null }
}
export default new ExamplePlugin()
```

## 生命周期

```text
init(canvas) → resize?(width, height) → updateSettings?(snapshot) → render(...) × N → dispose()
```

`dispose()` 必须释放动画、事件监听器、WebGL/Three.js 对象和其他资源。`render()` 每帧接收 `AudioData`、秒制 `deltaTime` 与 `isPlaying`。宿主可能保留并复用热运行时，因此切走不一定立即 `dispose()`，重新选择也不一定再次 `init()`。

1.2.0 还支持可选的 `createLyricsCanvasRenderer()`，让插件在宿主管理的歌词局部 Canvas 中绘制自定义歌词。每个主舞台或副舞台必须创建独立 renderer，失败时宿主回退到默认歌词叠层。

## AudioData 与节奏

基础字段包括 `frequencyData`、`timeDomainData`、`bassLevel`、`midLevel`、`trebleLevel`、`volume`、`energy`、`beatDetected`、`bpm`、`bassChange` 和 `volumeChange`。

高级插件应消费 `audioData.rhythm`，不要自行挂接 analyser 或重新实现节拍检测：

| 区域 | 当前字段 |
| --- | --- |
| `bands` | `sub`、`kick`、`low`、`body`、`vocal`、`snap`、`mid`、`treble`、`volume`、`energy` |
| `onset` | `bass`、`energy`、`score` |
| `section` | `energy`、`low`、`lift`、`dynamics`、`density`、`climax`、`bloom` |
| `beat` | `hit/time/strength/confidence/score/low/body/vocal/snap/mass/sharpness/tempoAssist/tempoGap/tempoConfidence/combo/source` |
| 顶层 | `pulse`、`bass`、`mid`、`treble`、`energy` |

SDK 还导出 `createEmptyAudioData()` 和 `createEmptyRhythmFrame()`，适合暂停态、预览和测试。

## 配置能力

`DancePluginConfig` 必填 `id/name/description/author/version/category/price`。可选能力包括：

- `thumbnail`；
- `hostOverlay.showSongCover/showSongMetadata`；
- `rendering.context`：`2d` 或 `webgl`；
- `stageMotion.panelShift`：`host-transform` 或 `plugin-content`；
- `settingSections` 与 `settings`。

设置类型当前为 `number | boolean | color | select`，可声明 `min/max/step/options/section/order/help/disabled`。

## 宿主动作与舞台状态

宿主可通过 `updateSettings()` 注入只读上下文和 `hostActions`。当前受控动作包括：

- `playQueueIndex(index)`；
- `playPlaylist(request)`；
- `getPlaylistDetail(request)`，返回只读快照；
- `openPlaylistDetail(request)`。

插件只能发出请求，播放状态、连接器、登录、凭据和缓存仍由宿主所有。选择器面板变化可通过 `hostStage` 获取 `panel/expanded/shiftX/scale`。

## 安全边界

当前插件运行在宿主 renderer JavaScript 上下文，具有 DOM 访问能力。只安装可信来源，并以 Store 权限审查、固定版本制品和完整性摘要作为生产入口。

完整字段和方法见：[DancePlugin API 参考](/plugins/api-reference)。

下一步：[API 参考](/plugins/api-reference) · [发布与升级](/plugins/distribution) · [官方实现](/plugins/implementations)
