# ENDURANCE // PDF

Local-first PDF imposition and utility studio. The web app is built with Vite, React and TypeScript; the Android shell uses Capacitor.

## Features
- N-up imposition with page ordering, paper presets, margins, gutters and borders.
- Optical B&W, inversion and contrast processing.
- Merge, extract page ranges and rotate PDF pages.
- Procedural six-page sample PDF.
- Local PDF preview through `pdfjs-dist` and PDF assembly through `pdf-lib`.
- Android export through Capacitor Filesystem + Share; browser download fallback.

## Requirements
- Node.js 22+
- Java 21 for Android builds
- Android Studio / Android SDK for local APK builds

## Web development
```bash
npm install
npm run dev
```

## Android APK
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Build a debug APK from the generated Android project:
```bash
cd android
./gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## GitHub Actions
Push to any branch to build and attach an APK as a workflow artifact. Create and push a version tag such as `v1.0.0` to additionally publish the APK as a GitHub Release asset. The workflow uses the repository's `GITHUB_TOKEN`; no custom secret is required.

## Architecture
- `src/lib/pdfEngine.ts`: PDF parsing, preview rendering, imposition, optical raster transforms, merge, extraction, rotation and sample generation.
- `src/lib/nativeExport.ts`: native and browser file export.
- `src/components/`: blueprint and control surfaces.
- `capacitor.config.ts`: Android application identity and web bundle location.

## Notes
- All PDF processing occurs locally in the client; no document is uploaded to a server.
- Optical transforms rasterize output pages. This makes pixel transforms reliable but means transformed output is no longer fully vector-based and can increase file size.
- Android share sheets vary by Android version and installed apps. The app writes to the cache directory and shares the resulting URI; users can choose a destination in the Android share UI.
- The preview blueprint is a layout schematic, not a full fidelity page-by-page proof. Page content preview is shown as a faint overlay.
- The Google Fonts import is an optional visual enhancement; offline operation falls back to system fonts. For strict offline font parity, vendor the font files locally and replace the CSS import.
- The `minimum` and `exact` gutter modes are represented in the interface; both currently use the requested gutter as a fixed cell gap in the geometry engine.
