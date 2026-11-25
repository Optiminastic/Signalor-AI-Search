/**
 * The photos on the home page. Drop the files in `public/home/` and set the paths
 * here; while a value is null, the spot shows a neutral fill instead.
 *
 * - `showcase`: wide photo behind the framed product view (about 2400x1200).
 * - `pillOne` / `pillTwo`: small photos behind the two highlighted headline words
 *   (about 600x200). Keep them dark enough for white text.
 */
export const HOME_PHOTOS: Readonly<Record<'showcase' | 'pillOne' | 'pillTwo', string | null>> = {
  showcase: null,
  pillOne: null,
  pillTwo: null,
}
