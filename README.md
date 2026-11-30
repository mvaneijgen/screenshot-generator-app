# Screenshot Generator

Capture every page in a sitemap as a full-page JPEG at one or more screen sizes.

[![Screenshot Generator Logo](https://imgur.com/bi7t3XU.png)](https://github.com/mvaneijgen/screenshot-generator-app)

## Capture a site

1. Open the app and enter a sitemap URL. The app reads XML URL sets, nested sitemap indexes, gzip files and plain-text URL lists. The page count appears when loading finishes.
2. Choose a save destination. Select device presets, then adjust their width and height under **Screen sizes for this run**. Use **Add custom size** for another viewport. Removing and reselecting a preset restores its original dimensions.
3. Click **Generate**. By default the app captures one example per repeated page type at each screen size. Open **Advanced → Pages per type** to choose 1, 2, 3, 5, or **All**. The preview shows how many sitemap pages the run will capture.

The app reads post types from recognizable WordPress sitemap filenames. It keeps ordinary WordPress pages and listing URLs such as `/members/`, then selects the first detail URL in sitemap order for each type. For other sitemaps, it groups similar URL paths, such as `/members/21823/` and `/members/12193/`, and keeps standalone top-level pages. **Capture percentage** reduces that selection further for a quick test. Choose **All** and **100%** to capture the full sitemap.

Each device has its own output folder. Filenames include viewport dimensions and a URL identifier so pages with different query strings stay distinct. Repeating a capture with the same URL, device and dimensions replaces its previous JPEG.

Sizes are CSS pixels. A 375 px phone with a 2× pixel ratio produces a 750 px wide image. Full-page captures keep the layout viewport at the selected height, including for `100vh` sections. Fixed headers appear once at the top. Viewport-fixed bottom bars appear once at the bottom of the image.

A short scroll pass triggers lazy-loaded content before capture. Long-running animations can appear partway through, and virtualized lists only expose the rows the site renders.

Install Google Chrome or Chromium before generating screenshots. The app finds common install locations. For a different installation, enter the executable path shown at `chrome://version` in **Advanced**. Custom CSS and JPEG quality are also available there.

## Development

Use Node.js 24.12 or later and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Nuxt starts the Vite development server and opens Electron. Vue components, views, and the Vuex store live under `src/`. Electron's main process handles the folder picker, sitemap requests, and Puppeteer. The renderer uses a sandboxed preload bridge.

```sh
npm test                # Sitemap and screen-size regression tests
npm run build           # Build the Nuxt renderer
npm start               # Open the built renderer in Electron
npm run electron:build  # Build an installer for the current platform
```

To include the Chrome capture regression in the tests on macOS, run:

```sh
SCREENSHOT_TEST_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm test
```

[![Screenshot Generator App Preview](https://i.imgur.com/pTSFKqk.png)](https://github.com/mvaneijgen/screenshot-generator-app)

Device icons by [Streamline Icons](https://streamlineicons.com).

## Authors
| [mvaneijgen](https://github.com/mvaneijgen) | 
| :---: |
| [![mvaneijgen](https://avatars1.githubusercontent.com/u/3217544?v=4&s=200)](http://fvcproductions.com)    |
| <a href="http://github.com/mvaneijgen" target="_blank">`github.com/mvaneijgen`</a> |
| Design & Development |

See also the list of [contributors](https://github.com/mvaneijgen/screenshot-generator-app/contributors) who participated in this project.

## Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the [MIT License](https://choosealicense.com/licenses/mit/).

