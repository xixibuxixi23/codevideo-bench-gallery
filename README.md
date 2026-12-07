# CodeVideo Benchmark Gallery

Pure-code visual & audio-video generation benchmark across 6 flagship coding agents (`GPT-6.2-Astra`, `GPT-6.2-Sol`, `Claude Opus 5.5`, `Gemini-4-Neon`, `Kimi-K3.1-Pro`, `GLM-5.3`).

To keep experimental protocols strictly separated and comparable, the gallery is split into **two independent pages**:

1. **Open-Toolchain Main Benchmark (`/`)** — https://xixibuxixi23.github.io/codevideo-bench-gallery/
   - **5 Groups · 35 Categories · 35 Tasks × 6 Models = 210 Runs** (including Group 5 Joint Audio-Video pure-code DSP 48 kHz Stereo AAC).
   - Unified open-toolchain protocol: models choose freely among Blender 4.5.17 LTS (OptiX GPU), Three.js/Playwright, and Python.

2. **Controlled Engine Study & Visual Reasoning (`/threejs/`)** — https://xixibuxixi23.github.io/codevideo-bench-gallery/threejs/
   - Independent from the 210-run main benchmark totals:
   - **Experiment A · Visual Reasoning vs Veo 3 (`R1_01–R6_01`, 36 runs)**: forced `Three.js v0.187.0` uniform baseline against Google DeepMind `video-zero-shot`.
   - **Experiment B · 4-Task Controlled Engine Ablation (`T4_01`, `I2_1_01`, `C1_01`, `AV2_01`)**: side-by-side comparison across Open-Toolchain Auto (`bench_v2`), Forced `Three.js`, Forced `Blender`, and Forced `Python 2D`.
