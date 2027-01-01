---
name: add-language
description: Adds a language to the site, or changes the translated texts of the interface or of a machine. Use it for any work in a locales folder.
---

# Add a language

The code holds no text that a visitor reads. Each language has the same files:

- `src/ui/locales/<language>.json`: the interface.
- `src/machines/<machine>/locales/<language>/card.json`: what the home page says of a machine.
- `src/machines/<machine>/locales/<language>/machine.json`: its page.

## Steps

1. Add the language to `LANGUAGES` in `src/core/text.ts`, and its own name to `LANGUAGE_NAMES` below. Its pages live at `/<language>/`.
2. Copy the English files under the code of the new language, then translate the values. The keys never change.
3. Add `public/preview-<language>.png`, the picture of shared links, 1200 by 630.
4. Run `node --run check`: it names each text that is missing or unknown, by language and key.
5. Read every page in the new language: `node --run dev`.

## A translation is still a statement

- Translate what the sources say, not only the sentence: open the cited page when a term is in doubt. Use the word that
  a mechanic of that country uses, checked in a technical document in that language.
- Every language says the same thing. A sentence that changes in one of them changes in all of them.
- Follow the typography of the language. In French, a no-break space goes before `:`, `;`, `?` and `!`, written `\u00a0`
  so that it can be seen in the file. Add what a new language never writes to `MISPRINTS` in
  `test/unit/translations.test.ts`.
- A `proof` can explain several values: read each fact that names it before changing it.
