import type { RecordsConfig } from "@/types/recordsConfig";

import { withUserConfig } from "../utils/config-overlay.ts";

/**
 * Records (music albums) page behaviour and display config.
 *
 * - enable: master switch; when false the nav entry is hidden and /records/ redirects to 404
 * - categories: genre list; array order = chip order on the page.
 *   Categories with no entries hide themselves, so it is safe to keep unused ones.
 * - disabledIds: optional list of record ids to hide
 *
 * The album entries themselves live in `data/records.ts` (content repo).
 */
export const recordsConfig: RecordsConfig = withUserConfig("records", {
  enable: true,
  title: "Music Collection",
  description: "Here is where I list all the albums I own, digitally and physically. I sometimes write about them. If I write anything about an album, there will be a link at the bottom of their card, along with the link to the artist.",
  categories: [
    {
      key: "pop",
      label: "Pop",
      icon: "material-symbols:mic-outline-rounded",
      description: "Pop and chart music",
    },
    {
      key: "rock",
      label: "Rock",
      icon: "material-symbols:headphones-outline-rounded",
      description: "Rock, metal and punk",
    },
    {
      key: "electronic",
      label: "Electronic",
      icon: "material-symbols:graphic-eq-rounded",
      description: "Electronic, ambient and dance",
    },
    {
      key: "folk",
      label: "Folk",
      icon: "material-symbols:music-note-rounded",
      description: "Folk, acoustic and singer-songwriter",
    },
  ],
  // disabledIds: [],
});
