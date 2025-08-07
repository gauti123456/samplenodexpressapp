# Image → PDF (Live Preview)

A purely client-side web app to convert images to a PDF with a live preview. Works entirely in your browser — no uploads.

## Features
- Drag-and-drop or choose multiple images
- Reorder and remove images
- Page size presets and custom size
- Portrait/landscape orientation
- Margin, fit mode (contain/cover/fit width/fit height)
- Background color
- Live page previews
- Export to a single PDF

## Run locally
Open `index.html` directly in your browser, or start a static server:

```bash
cd image-to-pdf
python3 -m http.server 5500
```

Then visit `http://localhost:5500`.

## Notes
- Uses [`jsPDF`](https://github.com/parallax/jsPDF) from a CDN for PDF generation.
- Large images may take time to render in previews and in the final PDF.