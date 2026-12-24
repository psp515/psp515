import type { StoryScene, I18n } from "./types";

export const storyHead: I18n = {
  en: "The short version, in pixels",
  pl: "Wersja skrócona, w pikselach",
};

export const storySkip: I18n = {
  en: "skip to the timeline",
  pl: "pomiń, pokaż oś czasu",
};

/** The way out of the home page, right after the last scene. */
export const onward: { title: I18n; text: I18n; link: I18n } = {
  title: { en: "The trail goes on from here", pl: "Dalej prowadzi szlak" },
  text: {
    en: "Work, studies and every project since 2018, one stop at a time.",
    pl: "Praca, studia i wszystkie projekty od 2018, przystanek po przystanku.",
  },
  link: { en: "Walk the timeline", pl: "Przejdź oś czasu" },
};

// The scroll story on the home page. Keep it short: the timeline page tells
// the same events in full.
export const story: StoryScene[] = [
  {
    year: 2018,
    kind: "life",
    shape: "prompt",
    title: { en: "It started with a book", pl: "Zaczęło się od książki" },
    text: {
      en: "One C# course, read cover to cover, every example typed out by hand. Small console programs that actually ran.",
      pl: "Jeden kurs C#, przeczytany od deski do deski, każdy przykład przepisany ręcznie. Małe programy konsolowe, które naprawdę działały.",
    },
  },
  {
    year: 2021,
    kind: "work",
    shape: "chip",
    title: { en: "First paid code ran on a chip", pl: "Pierwszy płatny kod trafił na układ" },
    text: {
      en: "An internship at Tech Sterowniki: STM32, C++ and bytes moving over simple protocols. In October I started Computer Science at AGH.",
      pl: "Praktyki w Tech Sterowniki: STM32, C++ i bajty przesyłane prostymi protokołami. W październiku zacząłem informatykę na AGH.",
    },
  },
  {
    year: 2023,
    kind: "work",
    shape: "cloud",
    title: { en: "Then the code moved to the cloud", pl: "Potem kod przeniósł się do chmury" },
    text: {
      en: "Dassault Systèmes, first as an intern, a year later full-time. C#, .NET, containers, and problems that only show up at scale.",
      pl: "Dassault Systèmes, najpierw praktyka, rok później etat. C#, .NET, kontenery i problemy, które wychodzą dopiero przy skali.",
    },
  },
  {
    year: 2024,
    kind: "project",
    shape: "strip",
    title: { en: "After hours, things began to blink", pl: "Po godzinach zaczęło migać" },
    text: {
      en: "PSPixel: an LED strip on a Raspberry Pi Pico W, driven by a button, MQTT or HTTP. The firmware installs straight from the browser.",
      pl: "PSPixel: taśma LED na Raspberry Pi Pico W, sterowana przyciskiem, przez MQTT albo HTTP. Firmware wgrywa się prosto z przeglądarki.",
    },
  },
  {
    year: 2026,
    kind: "project",
    shape: "phone",
    title: { en: "The thesis landed on Google Play", pl: "Praca Inżynierska trafiła do Google Play" },
    text: {
      en: "Senswave, one app for your own MQTT devices. I defended it in 2025 and didn't stop; 1.0 came out in March.",
      pl: "Senswave, jedna aplikacja do własnych urządzeń MQTT. Obroniłem ją w 2025 i nie przestałem; 1.0 wyszło w marcu.",
    },
  },
  {
    year: 2026,
    kind: "edu",
    shape: "checklist",
    title: { en: "And a notepad to keep it all in order", pl: "I notatnik, żeby to wszystko ogarnąć" },
    text: {
      en: "PSPad: tasks, ideas and budgets on my own server, working offline too. I use it every day.",
      pl: "PSPad: zadania, pomysły i budżety na własnym serwerze, także offline. Używam go codziennie.",
    },
  },
];
