# Updating Portfolio Content via Excel (`excel/portfolio-data.xlsx`)

Your portfolio is powered directly by `excel/portfolio-data.xlsx` without any external database server.

## Workflow

1. Open `excel/portfolio-data.xlsx` in Excel, LibreOffice Calc, or Google Sheets.
2. Edit any of the six worksheets (`Profile`, `Projects`, `Skills`, `Experience`, `Education`, `Socials`).
   - Keep the worksheet names and column header row intact.
   - For project thumbnails and gallery images, place image files inside `public/images/projects/` and reference them in Excel as `projects/filename.jpg`.
   - Separate multiple gallery images with commas (e.g. `projects/app-01.jpg,projects/app-02.jpg`).
   - Separate multiple experience responsibilities or education achievements with `|`.
3. Replace `public/cv/chamindu-cv.pdf` with your actual PDF resume (or update `cv_file` in the `Profile` sheet).
4. Run the validation and JSON conversion command:

```bash
npm run import:excel
```

5. The script validates every worksheet name, required column, and URL format, then generates clean JSON files in `data/generated/`.
6. Run `npm run build` or restart the dev server to verify the updated content.
