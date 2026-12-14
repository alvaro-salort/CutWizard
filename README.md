<p align="center">
  <img width="1200" height="480" alt="CutWizard Banner" src="https://github.com/user-attachments/assets/31b80903-ecf2-4168-9cf1-1034aea75eb8" />
</p>

# CutWizard

![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)
![pnpm](https://img.shields.io/badge/pnpm-12-orange?style=flat-square&logo=pnpm)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwind-css)

CutWizard is a lightweight, shop-friendly 2D guillotine cut optimizer for boards, sheets, panels, and lumber.
Enter your sheet dimensions, add your cut list (or import a CSV), and generate an accurate cut plan with kerf allowance, grain lock, and step-by-step guillotine cut instructions.

---

## Key Features

* **Strict Guillotine-Cut Engine**
  Every cut runs edge-to-edge across the remaining sub-panel, keeping layouts realistic for panel saws and table saws while strictly accounting for saw kerf.
* **Step-by-Step Cut Sequence**
  Each sheet includes numbered guillotine cut lines (`C1`, `C2`, ...) on the diagram paired with a printable fence-stop sequence table and part legend.
* **Multi-Pass Optimization (or Manual Strategy)**
  Runs 5 heuristic sorting strategies (Area, Longest Edge, Height, Width, Perimeter) and picks the layout with the fewest sheets, highest yield, and most compact remainder—or lets you force a specific strategy.
* **Grain Direction Control**
  Lock rotation per piece so wood grain or laminate direction stays consistent across doors, drawer fronts, and panels.
* **Optional Perimeter Trim Margin**
  Toggle an optional edge trim margin to square up factory-damaged sheet edges before placing parts.
* **Interactive SVG Visualizer & Workshop Print Mode**
  Zoom, pan, inspect piece coordinates, toggle cut overlays, and print a clean, full-width cutting ticket.
* **Bilingual UI (ES / EN) & Dark Mode**
  Switch instantly between Spanish and English, and toggle light/dark themes.
* **Offline-Ready Local Bundle & Auto-Persistence**
  Tailwind CSS is compiled locally via Vite (no external runtime CDN), and settings, parts, theme, and language persist in `localStorage`.
* **CSV Import & Export**
  Import cut lists from Excel/CSV (Spanish or English headers) and export both part lists and placed layout coordinates.

---

## Tech Stack

* **React 19** + **TypeScript 5.8**
* **Vite 6** + **Tailwind CSS 3.4** (compiled locally)
* **Vitest** for geometry, kerf, grain, and CSV unit tests
* **pnpm**

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/alvaro-salort/CutWizard.git
cd CutWizard

# 2. Install dependencies
pnpm install

# 3. Start the dev server
pnpm dev
```

Useful scripts:

```bash
pnpm typecheck   # Run TypeScript checks
pnpm test        # Run Vitest unit tests
pnpm build       # Build production bundle
```

---

## Contributing

PRs, issues, and ideas are welcome:

1. Fork the repo
2. Create a branch (`git checkout -b feature/improvement`)
3. Run `pnpm typecheck && pnpm test && pnpm build`
4. Open a pull request

---

## License

Free to use, modify, and adapt for your workshop or projects.
