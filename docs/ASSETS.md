# Assets and licenses (Gate G6)

| Asset                                      | Type     | Source                              | Author  | License         | Commercial use         | Modifications |
| ------------------------------------------ | -------- | ----------------------------------- | ------- | --------------- | ---------------------- | ------------- |
| System font stack                          | Font     | OS-provided                         | n/a     | OS license      | Yes, no redistribution | none          |
| `apps/web/standalone/index.html`           | Code/CSS | Written for this project            | Project | MIT (`LICENSE`) | Yes                    | n/a           |
| Inline SVG favicon (`apps/web/index.html`) | SVG      | Written for this project            | Project | MIT (`LICENSE`) | Yes                    | n/a           |
| Puzzle clue data (inline)                  | Data     | Generated offline by project script | Project | MIT             | Yes                    | n/a           |

No images, audio or web fonts are shipped. The `×` mark is a text glyph.

## Dependency license audit — **UNVERIFIED**

Licenses below are from memory and **must be confirmed** with `npx license-checker --production --summary` after `npm install`. Flag anything copyleft.

| Dependency                                               | Expected license |
| -------------------------------------------------------- | ---------------- |
| express, cors, helmet, mongoose, express-rate-limit, zod | MIT              |
| typescript                                               | Apache-2.0       |
| tsx                                                      | MIT              |

## Still to do before release

- Check the "Daily Nono" name for trademark conflicts and existing games (README, working title).
