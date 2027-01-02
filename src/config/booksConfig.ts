import type { BooksConfig } from "@/types/booksConfig";
import { withUserConfig } from "../utils/config-overlay.ts";


export const booksConfig: BooksConfig = withUserConfig("books", {
  enable: true,
  title: "$t:books",
  description: "$t:booksBanner",
  categories: [
    { key: "fiction", 
      label: "Fiction", 
      icon: "material-symbols:menu-book-outline-rounded"
    },
    { key: "nonfiction", 
      label: "Non-fiction", 
      icon: "material-symbols:history-edu-outline-rounded" 
    },
  ],
  // disabledIds: [],
});
