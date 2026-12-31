# Share Mobile

Offline product catalog for Share Corp. Ionic 9, Angular 22, Capacitor 9.
Everything, including about 2.2 GB of PDFs and photos, is bundled in the app.

    npm install
    npm start          # run in a browser at http://localhost:4200
    npm run sync       # build and copy into the iOS and Android projects
    npm run ios        # open in Xcode
    npm run android    # open in Android Studio

## Updating content

1. Replace the phpMyAdmin JSON exports in `data/`.
2. Add new files to `public/assets/data/imgs/`, named as in the website's files folder.
3. Run `npm run data`. It rebuilds `catalog.json` and lists any missing files.

`public/assets/data/imgs/` also holds the PDF viewer (pdf.js), so don't clear the folder.
