# CodeVideo-ACL-112 · Interactive Pure-Code Video Benchmark Gallery (v3.0 · 6 Models · 672 Runs)

- **Live Gallery**: https://xixibuxixi23.github.io/codevideo-bench-gallery/
- **Interactive Experiment Analysis**: https://xixibuxixi23.github.io/codevideo-bench-gallery/analysis/
- **Scope**: 14 Orthogonal Pillars × 8 Subtasks = **112 Pure-Video Tasks** (104 Video + 8 Joint 48kHz DSP AV) × **6 Flagship Native-Harness Models** = **672 Bare Runs**
- **Six Flagship Models (`100%` Verbatim Bare Prompt)**:
  - **Next-Gen Max/Ultra**: `GPT-6.3-Astra` (`Codex 0.172 · ultra`, 112/112 Strict Valid) & `Claude Opus 5.6` (`Claude Code 2.1 · max`, 112/112 True Code-Compliant SVR)
  - **First-Gen Baselines (`high`)**: `GPT-6.2-Astra`, `Claude Opus 5.5`, `Kimi-K3.1-Pro`, `Gemini-4-Neon`
- **Fixed Rendering Engines**: Blender 4.5 LTS OptiX (59), Three.js WebGL (28), Python 2D (13), Hardware OpenGL/GLSL EGL (12)
- **4-Layer `CodeVideo-Eval v1.0`**: L1 SVR + AST Docstring-FP Forensic Audit, L2 Deterministic Domain Oracles, L3A DOVER/ObjAes, L3B Dual Non-Contestant VLM (`Qwen3-VL-32B` & `InternVL3-14B`), and L3C Swapped-Order AB/BA Blind Pairwise
