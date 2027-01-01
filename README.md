# Share Mobile

Offline product catalog for Share Corp. Ionic 9, Angular 22, Capacitor 9.
Everything, including about 1.2 GB of PDFs and photos, is bundled in the app.

`library/` holds every file from the website. Only the ones the catalog uses are copied into the app.

    npm install
    npm start          # run in a browser at http://localhost:4200
    npm run sync       # build and copy into the iOS and Android projects
    npm run ios        # open in Xcode
    npm run android    # open in Android Studio

## Updating content

1. Replace the phpMyAdmin JSON exports in `data/`.
2. Add new files to `library/`, named as in the website's files folder.
3. Run `npm run data`. It rebuilds `catalog.json` and the list thumbnails (needs a Mac), and lists any missing files.

Don't edit `public/assets/data/`, it is generated.

## Updating the PDF viewer

The viewer is pdf.js, in `public/assets/pdfjs/`. To update it, see `scripts/update-pdfjs.mjs`.
