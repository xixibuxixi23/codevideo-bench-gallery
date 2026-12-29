# CodeVideo-ACL-112 · Interactive Pure-Code Video Benchmark Gallery (v3.0 · 6 Models · 672 Runs)

- **Live Gallery**: https://xixibuxixi23.github.io/codevideo-bench-gallery/
- **[三个 Insight 互动演示](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/)** · [跨版本视觉上下文管理](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/#cache) · [高密度时空增量信息注入](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/#delta) · [副本试跑](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/#trial) · [CodeVideo-Eval v2.0 打分指标](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/#metrics)
- **[视频质量与代码量的 Pareto 前沿](https://xixibuxixi23.github.io/codevideo-bench-gallery/demo/#pareto)** · Core-28 · 共同 111 题 · 敲钟单题 · SVG 下载
- **Interactive Experiment Analysis**: https://xixibuxixi23.github.io/codevideo-bench-gallery/analysis/
- **Scope**: 14 Orthogonal Pillars × 8 Subtasks = **112 Pure-Video Tasks** (104 Video + 8 Joint 48kHz DSP AV) × **6 Flagship Native-Harness Models** = **672 Bare Runs**
- **Six Flagship Models (`100%` Verbatim Bare Prompt)**:
  - **Next-Gen Max/Ultra**: `GPT-6.3-Astra` (`Codex 0.172 · ultra`, 112/112 Strict Valid) & `Claude Opus 5.6` (`Claude Code 2.1 · max`, 112/112 True Code-Compliant SVR)
  - **First-Gen Baselines (`high`)**: `GPT-6.2-Astra`, `Claude Opus 5.5`, `Kimi-K3.1-Pro`, `Gemini-4-Neon`
- **Fixed Rendering Engines**: Blender 4.5 LTS OptiX (59), Three.js WebGL (28), Python 2D (13), Hardware OpenGL/GLSL EGL (12)
- **4-Layer `CodeVideo-Eval v1.0`**: L1 SVR + AST Docstring-FP Forensic Audit, L2 Deterministic Domain Oracles, L3A DOVER/ObjAes, L3B Dual Non-Contestant VLM (`Qwen3-VL-32B` & `InternVL3-14B`), and L3C Swapped-Order AB/BA Blind Pairwise

### Presenting the demo

Open [demo/index.html](demo/index.html) locally or use the live demo. Press **← / →** to change sections and **F** to toggle fullscreen on supported browsers.

The Pareto view reports mean nonblank lines of code (LOC, including comments and helper scripts) separately from the quality score. Both axes use the same tasks. The default compares all six models on Core-28. The four-model comparison uses the 111 jointly scored tasks, excluding P01_07. The P12_01 view uses a logarithmic LOC axis. Select a judge or model to inspect the trade-off, or download the current chart as an SVG.

The first demo shows the same P13_03 frame at 2.000 s in the starter scene and after each of the first two edits. Select V1 or V2 to bring the archived screenshot back into the proposed model input. Rebuilding the context can reduce prefix cache reuse. Net savings remain unmeasured.

The cost bars show all post-draft spending in two v3.4 development pilots. A separate ACL-112 analysis covers Opus on 104 single-turn tasks. Of 316 repeated reads of the same path within a task, only two returned exactly the same image data as the prior read. Neither measure isolates the cost of retaining earlier images.

The frame strip and waveform come from the P12_01 gallery video. The sandbox controls simulate a short trial. The scoring example illustrates the current v2.0 protocol. The existing 672-run gallery quality scores still use v1.0.
