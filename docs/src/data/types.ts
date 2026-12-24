import type { ShapeName } from "../lib/pixels";

/** A piece of copy provided in both site languages. */
export interface I18n {
  en: string;
  pl: string;
}

export type Lang = "en" | "pl";

/** Which palette hue an entry's node/accent takes on the spine. */
export type Kind = "work" | "edu" | "project" | "life";

export interface Chip {
  label: string;
}

export interface Link {
  label: I18n;
  href: string;
}

export interface Repo {
  title: string;
  org: I18n;
  text: I18n;
  href: string;
}

export interface TimelineEntry {
  year: number;
  kind: Kind;
  /** MQTT-style topic path, e.g. "work/dassault/engineer". */
  topic: string;
  when: I18n;
  title: I18n;
  org: I18n;
  text?: I18n;
  quote?: I18n;
  /** Several small repos sharing one entry, instead of `text`. */
  repos?: Repo[];
  /** Built with a team: shows a badge. */
  group?: boolean;
  seal?: Seal;
  chips?: string[];
  links?: Link[];
  framed?: boolean;
  /** On the timeline walk, puts this stop on top of a hill. */
  hill?: boolean;
  /** Less important: playback only pauses here for a moment. */
  minor?: boolean;
  isNow?: boolean;
}

/** A joke certificate stuck to a timeline card; the whole thing is a link. */
export interface Seal {
  /** File under public/, without a leading slash. */
  image: string;
  name: string;
  note: I18n;
  /** Accessible name — says where the link goes. */
  label: I18n;
  href: string;
}

export interface StoryScene {
  year: number;
  kind: Kind;
  /** Which LED picture from src/lib/pixels.ts the scene shows. */
  shape: ShapeName;
  title: I18n;
  text: I18n;
}

export interface Hobby {
  icon: string;
  title: I18n;
  text: I18n;
}

export interface StackGroup {
  color: Kind;
  name: I18n;
  items: string[];
}

export interface Account {
  label: string;
  href: string;
  icon: string;
}
