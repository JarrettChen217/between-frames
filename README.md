# 取景之间 / Between Frames

Hao Chen’s bilingual photography portfolio. The repository slug and site title are independent. The default Pages layout places the portfolio at the origin root and this gallery in a single project directory. Relative links work with a renamed project. The header returns to the portfolio at `../#overview`. Both sites use the same `hao-language` preference on the same origin.

The photographs are © Hao Chen. Please ask before reusing them.

## Local preview

Use Node 22 or 24 and Python 3. The gallery bundles [PhotoSwipe 5.4.4](https://github.com/dimsemenov/PhotoSwipe) locally under its [MIT license](site/photoswipe.LICENSE.txt).

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run verify
npm run preview
```

Open http://127.0.0.1:54851/photography/. For an integrated preview, build the portfolio first and use `npm run preview -- --portfolio ../JarrettChen217.github.io/_site`. The preview combines temporary copies on loopback only. Restart after rebuilding. Use `--project NAME` to test another project path.

## Editing

Edit the bilingual title in `site/gallery.js` and the fallback title in `site/index.html`. The three indexes are `#map`, `#subjects` and `#years`. A photo can appear in multiple subjects. The first tag marks the primary subject.
1. Review a finished export locally. Check the frame for faces, addresses, plates, and private views. Keep originals, contact sheets, and source paths outside the repository. The repository and Pages site can both be public.
2. Use `node scripts/prepare-image.cjs SOURCE site/images/SLUG 86` with a display-oriented sRGB export and a descriptive lowercase slug. Check the two resulting WebP previews visually. Use `node scripts/prepare-hd.cjs REVIEWED_3200_JPEG SLUG` with a matching sRGB JPEG derivative (requires jpegtran). This copies its coefficients without re-encoding pixels and drops the metadata. The only downloadable full-size file is the cleaned JPEG. Never put the input file in the repository. The build generates dimensions.js from the reviewed files.
3. Add a bilingual entry to [works.js](site/works.js). Include only the year and broad region. Add new countries to the country list using Natural Earth's three-letter identifiers. Run `npm run verify`. The build copies only listed derivatives and runtime files. Tests check for stray images and metadata.

The map uses [Natural Earth 1:110m country boundaries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) projected to Equal Earth. To regenerate the local outlines, download [the source GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson) outside the repository and run `node scripts/build-photo-map.cjs PATH_TO_GEOJSON`. The browser uses no map service, geolocation API, or capture coordinates.

## Pull requests and deployment

Keep private candidates, originals and local paths outside Git. Review each photo and caption locally before pushing. This repository is public, so photographs on a branch are already accessible before CI runs.

1. Branch from the latest `main`. Run `npm run verify` and `npm audit --audit-level=high` before opening a pull request to `main`.
2. The `gallery-ci` check verifies dependencies, photo metadata, the catalogue, the build and the Chromium tests. Update the branch if `main` advances and resolve review conversations. No second reviewer is required. The repository ruleset blocks direct pushes, force pushes and deletion of `main`. Keep the required check name in sync with the ruleset.
3. Merge the passing PR when ready to publish. GitHub Actions repeats the checks on `main`, uploads only the verified `_site/` artifact and deploys it to [GitHub Pages](https://jarrettchen217.github.io/between-frames/). The last step checks the live page and the digest of the gallery script.

PR runs have read-only repository access and skip Pages uploads and deployments. To retry a release, run **Photography CI and Pages** manually from the latest `main`. For a rollback, revert the change through a new pull request.
