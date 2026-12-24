import type { I18n } from "./types";

export interface NavPage {
  slug: string;
  path: string;
  label: I18n;
}

export const pages: NavPage[] = [
  { slug: "home", path: "", label: { en: "Home", pl: "Start" } },
  { slug: "timeline", path: "timeline", label: { en: "Timeline", pl: "Oś czasu" } },
  { slug: "studies", path: "studies", label: { en: "Studies", pl: "Studia" } },
];

export const strings = {
  mark: "psp515",
} as const;
