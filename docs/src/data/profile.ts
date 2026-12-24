import type { Account, I18n, StackGroup } from "./types";

export const eyebrow: I18n = {
  en: "Kraków · .NET · Software Engineer",
  pl: "Kraków · .NET · Software Engineer",
};

export const heroLead: I18n = {
  en: "I build backends and things that like to",
  pl: "buduję backendy i rzeczy, które lubią",
};

export const heroBlink: I18n = {
  en: "blink.",
  pl: "migać.",
};

export const lede: I18n = {
  en: "I'm a software engineer at Dassault Systèmes. C# and .NET in the cloud during the day; airsoft, MQTT, microcontrollers and a 3D printer after hours.",
  pl: "Jestem programistą w Dassault Systèmes. W dzień C# i .NET w chmurze; po godzinach ASG, MQTT, mikrokontrolery i drukarka 3D.",
};

export const status: { dt: I18n; dd: I18n }[] = [
  {
    dt: { en: "Now", pl: "Teraz" },
    dd: { en: "Software Engineer, Dassault Systèmes", pl: "Software Engineer, Dassault Systèmes" },
  },
  {
    dt: { en: "Studying", pl: "Studia" },
    dd: {
      en: "CS master's — Warsaw University of Technology",
      pl: "Informatyka, magisterka — Politechnika Warszawska",
    },
  },
  {
    dt: { en: "Building", pl: "Buduję" },
    dd: { en: "Senswave · PSPixel · PSPad", pl: "Senswave · PSPixel · PSPad" },
  },
  {
    dt: { en: "Languages", pl: "Języki" },
    dd: {
      en: "Polish (native) · English C2",
      pl: "polski (ojczysty) · angielski C2",
    },
  },
];

export const stackGroups: StackGroup[] = [
  { color: "work", name: { en: "Backend", pl: "Backend" }, items: ["C#", ".NET", "PostgreSQL"] },
  { color: "project", name: { en: "Apps", pl: "Aplikacje" }, items: ["Blazor", "React Native"] },
  { color: "life", name: { en: "Containers", pl: "Kontenery" }, items: ["Docker", "Kubernetes"] },
  { color: "edu", name: { en: "Devices", pl: "Urządzenia" }, items: ["MicroPython", "Python"] },
];

export const accounts: Account[] = [
  { label: "github", href: "https://github.com/psp515", icon: "github" },
  { label: "linkedin", href: "https://www.linkedin.com/in/lukasz-psp515-kolber/", icon: "linkedin" },
  { label: "thingiverse", href: "https://www.thingiverse.com/psp515/designs", icon: "thingiverse" },
  { label: "codewars", href: "https://www.codewars.com/users/psp515", icon: "codewars" },
];

export const offHoursHead: { title: I18n; sub: I18n } = {
  title: { en: "Off hours", pl: "Po godzinach" },
  sub: {
    en: "what I do away from a screen",
    pl: "co robię z dala od ekranu",
  },
};

export const timelineHead: { title: I18n; sub: I18n } = {
  title: { en: "Timeline", pl: "Oś czasu" },
  sub: { en: "work, studies and projects, 2018 — today", pl: "praca, studia i projekty, 2018 — dziś" },
};

export const flightHint: I18n = {
  en: "scroll to walk up the valley, or press play",
  pl: "przewijaj, żeby iść w górę doliny, albo włącz odtwarzanie",
};

export const playLabel: { play: I18n; pause: I18n } = {
  play: { en: "Play", pl: "Odtwórz" },
  pause: { en: "Pause", pl: "Zatrzymaj" },
};

export const yearsLabel: I18n = { en: "Jump to a year", pl: "Przejdź do roku" };

export const studiesHead: { title: I18n; sub: I18n } = {
  title: { en: "Studies", pl: "Projekty ze studiów" },
  sub: {
    en: "coursework from AGH and WUT — one subject per repo",
    pl: "zaliczenia z AGH i PW — jeden przedmiot, jedno repo",
  },
};

export const footer: { note: I18n } = {
  note: {
    en: "Built with Astro · hosted on GitHub Pages",
    pl: "Zbudowane w Astro · hostowane na GitHub Pages",
  },
};
