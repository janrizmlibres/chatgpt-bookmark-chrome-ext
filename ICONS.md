# Adding Icons (Optional)

The extension works without icons, but if you want to add custom icons, here's how:

## Option 1: Create Your Own Icons

Create three PNG files with these exact names:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

Then add this to `manifest.json` after the `content_scripts` section:

```json
  "icons": {
    "16": "icon16.png",
    "48": "icon48.png",
    "128": "icon128.png"
  }
```

## Option 2: Use Online Tools

You can create simple bookmark/star icons using:
- [Favicon.io](https://favicon.io/) - Generate icons from text or emoji
- [RealFaviconGenerator](https://realfavicongenerator.net/) - Comprehensive icon generator

## Icon Suggestions

A simple star (⭐) or bookmark (🔖) emoji would work well as the icon for this extension.

