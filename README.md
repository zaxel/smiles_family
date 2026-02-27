# Smiles Family | Interactive Shader | Procedural Animation

An interactive 3D experience featuring **procedural fragment shaders** and **dynamic behavior** logic. This project showcases a "sentient" smiley face that tracks user pointer and reacts emotionally to its digital environment through real-time mathematical transitions.

The core of this project demonstrates the intersection of **GLSL/HLSL math-driven visuals** and **state-based AI behaviors**, creating a character that feels alive without traditional skeletal animation.

---
### ***Key Features:***
- **Procedural Shader Smile** – A face rendered entirely via fragment shaders, utilizing signed distance functions (SDFs) for crisp, scalable geometry.
- **Dynamic Gaze Tracking** – Real-time cursor following logic that translates screen coordinates into smooth pupil and head rotation movement.
- **Social Interaction Logic** – An automated "mood" system: the main smile triggers a "happy" state transition when its focus vector aligns with his relatives.
- **Smooth State Transitions** – Interpolated animation constants that handle the transition between "dismayed" and "happy" states.
- **Performance-First Rendering** – Highly efficient math-based rendering that minimizes draw calls by offloading animation logic to the GPU.

---
### ***Tech Stack:***
- **Three.js / React Three Fiber** – Real-time 3D rendering engine.
- **GLSL (Custom Shaders)** – Core logic for the procedural face and background effects.
- **Vite** – High-performance development environment and build tool.

---
### ***LIVE LINK*** 

[View Demo on Vercel](https://smiles-family.vercel.app/)