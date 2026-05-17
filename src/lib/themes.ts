import type { ThemeId, ThemeOption } from "@/types";

export const THEME_OPTIONS: ThemeOption[] = [
  // ── Warm ──────────────────────────────────────────────────────────
  { id: "alabaster", name: "Alabaster",  description: "Warm cream · amber gold",     group: "Warm",    swatches: ["#FAF9F6", "#B8750A"] },
  { id: "ivory",     name: "Ivory",      description: "Warm ivory · deep teal",      group: "Warm",    swatches: ["#FDFBF5", "#0F756A"] },
  { id: "dawn",      name: "Dawn",       description: "Warm peach · burnt coral",    group: "Warm",    swatches: ["#FBF5F0", "#C4501A"] },
  { id: "sand",      name: "Sand",       description: "Sandy beige · terracotta",    group: "Warm",    swatches: ["#FAF6EE", "#B04520"] },
  { id: "wheat",     name: "Wheat",      description: "Warm wheat · dark burgundy",  group: "Warm",    swatches: ["#FAF5EA", "#8B2252"] },
  // ── Cool ──────────────────────────────────────────────────────────
  { id: "arctic",    name: "Arctic",     description: "Cool white · steel blue",     group: "Cool",    swatches: ["#EFF4F8", "#1460AF"] },
  { id: "cloud",     name: "Cloud",      description: "Pale blue · dark navy",       group: "Cool",    swatches: ["#F5F7FA", "#1E3A5F"] },
  { id: "pearl",     name: "Pearl",      description: "Cool pearl · midnight",       group: "Cool",    swatches: ["#F8F9FA", "#1A2B4A"] },
  { id: "slate",     name: "Slate",      description: "Blue-grey · deep indigo",     group: "Cool",    swatches: ["#F0F1F5", "#3730A3"] },
  { id: "lavender",  name: "Lavender",   description: "Soft lavender · deep violet", group: "Cool",    swatches: ["#F5F3FA", "#5A35AA"] },
  // ── Natural ───────────────────────────────────────────────────────
  { id: "sage",      name: "Sage",       description: "Linen · forest green",        group: "Natural", swatches: ["#F3F5EF", "#2E6E2E"] },
  { id: "mint",      name: "Mint",       description: "Light mint · emerald",        group: "Natural", swatches: ["#F0F9F5", "#0B7A4A"] },
  // ── Bold ──────────────────────────────────────────────────────────
  { id: "rose",      name: "Rose",       description: "Soft white · crimson rose",   group: "Bold",    swatches: ["#FAF5F5", "#9A2E50"] },
  { id: "citrus",    name: "Citrus",     description: "Pale lemon · olive green",    group: "Bold",    swatches: ["#FAFBF0", "#5A7A0A"] },
];

export const DEFAULT_THEME: ThemeId = "alabaster";
