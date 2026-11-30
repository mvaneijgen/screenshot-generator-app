# Screenshot Generator

Capture every page in a sitemap as a full-page JPEG at one or more screen sizes.

[![Screenshot Generator Logo](https://imgur.com/bi7t3XU.png)](https://github.com/mvaneijgen/screenshot-generator-app)

## Capture a site

1. Enter a sitemap URL. The app reads XML URL sets, nested sitemap indexes, gzip files and plain-text URL lists.
2. Choose **Pages per type** in the sidebar. The default takes one example per repeated type. The sidebar shows the selected page count and the total number of screenshots across your screen sizes.
3. Choose any combination of phones, computers and tablets from the preset overview. Select **Edit run** to adjust their widths and heights. **Add custom size** opens the editor and focuses the new width field. Choose a save destination and click **Generate**.

To reuse a setup, open **Edit run** and choose **Save as defaults**. Saved custom sizes appear alongside the built-in families. The app stores this selection on this device and loads it on launch. **Use saved defaults** restores it after a one-off edit. In **Edit run**, **Restore factory defaults** clears the saved selection and returns the catalog to its built-in dimensions. The current run keeps its sizes.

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

![Screenshot Generator showing all device presets and page sampling for Vaco](_design/app-preview.png)

Device icons by [Streamline Icons](https://streamlineicons.com).

## Releases

Push app or build changes to `master` to publish a [GitHub Release](https://github.com/mvaneijgen/screenshot-generator-app/releases/latest). GitHub Actions tests the app, builds the universal Mac installer and Windows x64 installer, then publishes them together with update files and SHA-256 checksums. The workflow uses the package version if it is newer than the latest release tag. Otherwise it increments the patch version. You can also run the release workflow manually from the Actions tab.

To keep the latest Mac installer in a synced folder, run this once on your Mac:

```sh
bash scripts/install-mac-release-sync.sh "/absolute/path/to/your/Proton Drive/apps folder"
```

The login agent checks GitHub at login and every 15 minutes while you are logged in. It verifies the download before replacing `Screenshot Generator.dmg` in the selected folder. Sync activity is logged to `~/Library/Logs/com.electron.screenshots-generator.release-sync.log`.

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

