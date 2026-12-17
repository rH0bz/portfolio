import raw from '../../content/settings.json';
import { fromEditor } from './editorShape';
import { settingsSchema, type Settings } from './schema';

/* Server-only: the site switches from content/settings.json (Keystatic → Settings).
   Imported, not read from disk, so API routes get it bundled at build time — a change goes live with the
   next deploy (~1 min). Pages get the same values through getContent(), which fails the build if invalid. */

export const settings: Settings = settingsSchema.parse(fromEditor(raw));
