import type { CardTexts, Language, MachineTexts } from '../../core/text.ts';
import type english from '../locales/en.json';

/** The texts of the interface: `locales/<language>.json`. */
type InterfaceTexts = Omit<typeof english, 'sourceNotes'> & { sourceNotes: Readonly<Partial<Record<string, string>>> };

/** What every page of the site can say, in one language. */
interface SiteTexts extends InterfaceTexts {
  cards: Readonly<Partial<Record<string, CardTexts>>>;
}

const INTERFACE = import.meta.glob<InterfaceTexts>('../locales/*.json', { import: 'default' });
const CARDS = import.meta.glob<CardTexts>('../../machines/*/locales/*/card.json', { import: 'default' });
const MACHINES = import.meta.glob<MachineTexts>('../../machines/*/locales/*/machine.json', { import: 'default' });

const loaded = new Map<Language, SiteTexts>();

/** To wait for before a page shows, so that a visitor only downloads their own language. */
export async function loadSiteTexts(language: Language): Promise<void> {
  if (loaded.has(language)) return;
  const cards = Object.entries(CARDS).flatMap(([path, load]) => {
    const [, id, cardLanguage] = /machines\/([^/]+)\/locales\/([^/]+)\//.exec(path) ?? [];
    return id && cardLanguage === language ? [load().then((card) => [id, card] as const)] : [];
  });
  const [texts, ...entries] = await Promise.all([read(INTERFACE, `../locales/${language}.json`), ...cards]);
  loaded.set(language, { ...texts, cards: Object.fromEntries(entries) });
}

export function loadMachineTexts(id: string, language: Language): Promise<MachineTexts> {
  return read(MACHINES, `../../machines/${id}/locales/${language}/machine.json`);
}

export function siteTexts(language: Language): SiteTexts {
  const texts = loaded.get(language);
  if (!texts) throw new Error(`The page opened before its texts in "${language}"`);
  return texts;
}

function read<T>(files: Record<string, () => Promise<T>>, path: string): Promise<T> {
  const load = files[path];
  if (!load) throw new Error(`No file ${path}`);
  return load();
}
