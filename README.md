# SOHRA Android APK starter

A no-advertising prototype based on the supplied Gourmet Dump SOP.

## Included
- SOHRA branding
- Camera/gallery image selection
- OCR using Tesseract.js
- SOP mapping carried over from the supplied Gourmet Dump SOP photo
- Dump date calculation from a clearly detected expiry date

## Important limitations
- This is a prototype, not a guaranteed bug-free production app.
- OCR can misread printed dates, especially on blurry, curved, reflective or low-light packaging.
- Automatic product/shelf-life classification is heuristic and may not identify every item correctly.
- The prototype deliberately refuses to show a dump date when it cannot confidently find an expiry date and SOP rule.
- The SOP photo's example rows and rules must be checked against the currently authorized store SOP before operational use.
- OCR engine files are loaded from a CDN, so the first scan requires an internet connection. No advertising SDK, ad network, analytics or ad placements are included.
- The app does not send product photos to an advertising service. Tesseract runs in the app's web view; the OCR library is fetched from the CDN.

## Build APK with GitHub Actions
1. Create a GitHub repository. Public repositories are generally eligible for GitHub-hosted Actions minutes within GitHub's current free limits; check GitHub's current terms.
2. Upload all project files, including the hidden `.github` folder.
3. Open Actions → Build SOHRA APK → Run workflow.
4. When complete, download the SOHRA-APK artifact from the workflow run and extract the APK.
5. Install the debug APK on Android.

No paid build service is required by this workflow. GitHub account limits and terms may change.
