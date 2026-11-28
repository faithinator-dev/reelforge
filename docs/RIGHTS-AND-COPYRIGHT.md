# Copyright, licensing, and asset provenance

ReelForge must never assume that a video is reusable merely because it is publicly viewable, short, downloadable, or posted on a social platform.

## Accepted sources

- Footage recorded by the creator.
- Screen recordings, illustrations, animations, and graphics created by the creator.
- Stock assets whose license clearly permits the intended use.
- Assets used with written permission from the rights holder.
- Music and sound effects licensed for the destination platform(s) and intended use.

## Disallowed source behavior

- Scraping or downloading arbitrary TikTok, Instagram, YouTube, or other creator uploads.
- Removing watermarks or attribution.
- Treating a social-media music library license as a cross-platform license.
- Assuming a short excerpt is automatically fair use or otherwise permitted.
- Presenting a person, brand, or product in a way that falsely implies endorsement.

## Rights manifest

Every third-party file should have a record similar to:

```json
{
  "provider": "Pexels",
  "assetId": "provider-asset-id",
  "creator": "creator name",
  "creatorUrl": "https://www.pexels.com/@creator",
  "sourceUrl": "https://www.pexels.com/video/...",
  "licenseName": "Pexels License",
  "licenseUrl": "https://www.pexels.com/license/",
  "downloadedAt": "2026-11-28T00:00:00.000Z",
  "fileSha256": "...",
  "intendedPlatforms": ["YouTube Shorts", "Instagram Reels"],
  "commercialUseReviewed": false,
  "notes": "Check release, trademark, and platform-specific conditions."
}
```

This is provenance documentation, not a legal guarantee. A general stock license may not clear privacy, publicity, trademark, location, music, or other third-party rights.

## Pexels-specific handling

Pexels provides a content license and API guidelines. The application should show a prominent Pexels link and credit contributors where possible. Preserve contributor names and source links from API results. Re-check the live license and API rules at the time of use.

## Music policy

The safest cross-platform default is original audio or music explicitly licensed for every intended destination. Platform-native music libraries may grant rights only within that platform or for specific account/content types. For that reason, V1 should allow a no-music export so a creator can add platform-native music manually where appropriate.

## Review checklist

Before approving an export, confirm:

- Each third-party clip has a saved source and license record.
- The license permits the intended use and platforms.
- Any necessary attribution is included.
- Music and sound effects are cleared for each platform.
- No misleading endorsement or prohibited reuse is present.
- The final video adds original commentary, context, or creative value rather than being a repetitive clip compilation.
