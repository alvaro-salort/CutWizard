<p align="center">
  <img width="1200" height="480" alt="CutWizard Banner" src="https://github.com/user-attachments/assets/31b80903-ecf2-4168-9cf1-1034aea75eb8" />
</p>

# CutWizard

[![Live App](https://img.shields.io/badge/Live_App-cut--wizard.vercel.app-2563eb?style=flat-square&logo=vercel)](https://cut-wizard.vercel.app)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

**A fast, 100% free 2D guillotine cut optimizer for woodworking, cabinetry, sheet metal, and glass.**  
Enter your sheet sizes, leftover offcuts, and cut list to get workshop-ready cutting diagrams, fence-stop sequences, and usable offcut dimensions in real time — directly in your browser with no sign-up and no paywall.

**[Try CutWizard Live →](https://cut-wizard.vercel.app)**

---

## Preview

<p align="center">
  <img src="docs/preview-desktop.png" alt="CutWizard desktop workspace in light mode showing sheet parameters, cut list, yield summary, and 2D guillotine layouts" width="100%" />
</p>

<details>
  <summary>Mixed stock & step-by-step guided saw mode</summary>
  <br />
  <p align="center">
    <img src="docs/preview-guided-mixed.png" alt="CutWizard using a leftover 2150x800 offcut alongside a standard sheet with step-by-step guided cutting active" width="100%" />
  </p>
</details>

---

## Why CutWizard?

Many cut-list tools either lock basic shop features (like edge trim, multi-sheet stock, or CSV export) behind paywalls or clutter the screen with spreadsheet grids. CutWizard focuses on what matters at the saw:

* **Strict Guillotine-Cut Engine** — Every cut runs edge-to-edge across the remaining sub-panel while strictly accounting for saw blade kerf. Multi-pass heuristics (`Exact-Match-First`, `Best-Short-Side-Fit`, `Best-Area-Fit`, and dimension-frequency grouping) plus per-sheet re-packing minimize cuts and keep offcuts contiguous instead of trapped between parts.
* **Mixed Stock & Leftover Offcuts** — Add extra sheets or workshop remnants (`Add sheet or offcut`); CutWizard prioritizes consuming usable remnants before opening a new standard sheet and computes true area-weighted yield.
* **Live Auto-Recalculation** — Layouts update as you edit sheet sizes, kerf, trim, or part quantities, preventing stale measurements.
* **Step-by-Step Guided Cutting** — Walk through `C1 → C2 → ...` directly at the saw with highlighted cut lines, fence-stop dimensions, and completed-step dimming.
* **Rotatable 90° Sheet View** — Flip the diagram between landscape and portrait to match how you feed the panel onto your table saw or panel saw, keeping every label upright.
* **Grain Direction Control** — Lock rotation per part with subtle grain texture lines on locked pieces so veneer and wood grain stay aligned.
* **Usable Offcuts & Print Ticket** — Automatically highlights and lists rectangular offcuts (`≥ 300 × 300 mm`), exports layouts/parts to CSV, and prints a clean shop ticket.
* **Bilingual (ES / EN), Dark Mode & Offline-Ready** — Instant Spanish/English toggle, light/dark themes, and automatic `localStorage` persistence with zero backend dependencies.

---

## Built For

* Cabinetmakers & custom furniture workshops
* DIY woodworkers cutting plywood, MDF, and melamine
* Sheet metal, acrylic, and glass fabrication shops

---

## Tech Stack

* **React 19** + **TypeScript 5.8**
* **Vite 6** + **Tailwind CSS 3.4** (compiled locally)
* **Lucide React** for icons
* **Vitest** for geometry, kerf, grain, mixed-stock, and CSV unit tests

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

Available scripts:

```bash
pnpm typecheck   # Run TypeScript checks
pnpm test        # Run Vitest unit tests
pnpm build       # Build production bundle
```

---

## Contributing

If CutWizard saves material or time in your shop, giving the repo a **Star** helps others discover it!  
PRs, bug reports, packing heuristic ideas, and new translations are always welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-improvement`)
3. Run `pnpm typecheck && pnpm test && pnpm build`
4. Open a pull request

---

## License

Free to use, modify, and adapt for your workshop or projects.
