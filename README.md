# ASCII Studio

Convert images, videos, and live webcam frames into character art in your
browser. Media stays on your device. The app loads its fonts from Google Fonts
and saves custom presets in your browser’s local storage.

The built-in Gradient Sphere at 48 columns in plain text

```text
                     .:::::.
                 .:-===++**#*+-.
               .:::--==++**#####=.
             .:..::--==+*##%%%%%%#:
             :...::--==+#%@@@@@@%%#.
            ... ..::--=+#@@@@@@@%##+
            :.. ..::--==*#@@@@@%###*
            ...  ..:::--=+*####****+
            .:.   ...::---==+++++++.
             ...    ..:::----=====:
              ....   ...::::-----.
                ...........::::.
                    ........
```

## Run locally

Use Node.js 24 and npm. From a terminal, run

```sh
git clone https://github.com/jordanantonio/ascii-studio.git
cd ascii-studio
npm ci
npm run dev
```

Open the local URL printed by Vite. A wide desktop window shows the full
toolbar, including sample and preset controls.

## Make your first export

1. Pause the animated sphere with **Space**, or drag an image or video onto
   the workspace. You can also paste an image or select **Webcam**. Camera
   access requires permission and HTTPS or localhost.
2. Set **Resolution (Columns)** to fit the destination. For an 80-column
   terminal, try 78 columns to leave a margin. Use **Char Aspect Ratio**
   to correct for the proportions of your terminal font.
3. Try **Blueprint Edge** for outlines or **Braille High-Res** for fine
   detail. For a custom character set, order glyphs from darkest to brightest.
   Use **Compare** and drag the divider to inspect the result.
4. Choose **Copy** for plain text or open **Export** to save the frame.
   Use a monospace font and turn off line wrapping when viewing text.

| Output | What it preserves |
| --- | --- |
| Plain text (`.txt`) | UTF-8 characters and spacing |
| ANSI (`.ans`) | 24-bit color for truecolor terminals |
| Standalone HTML | Styled text and optional scanlines |
| PNG | A still image rendered at twice the canvas resolution |
| WebM | A silent recording of the ASCII canvas |

Video decoding depends on browser codec support. To record in a browser with
WebM capture support, choose **Export → Record WebM Video**, then **Stop Rec**
to download the clip.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Play or pause a sample or video |
| C | Copy the current frame as text |
| I | Invert luminance |
| + / − | Zoom in or out |
| R | Reset settings and viewport |
| ? | Show shortcut help |

Shortcuts leave form fields alone. Space activates a focused button.

## Development

- `npm test` runs the Vitest suite once. Use `npm run test:watch` during edits.
- `npm run typecheck` checks TypeScript without writing files.
- `npm run build` checks TypeScript and builds the static app in `dist/`.
- `npm run preview` serves the production build locally.

The conversion pipeline lives in [src/engine](src/engine). Media sources in
[src/media](src/media) provide RGBA buffers, and [src/export](src/export)
serializes the resulting character grids or records the rendered canvas.

## License

[MIT](LICENSE) © 2026 Jordan Antonio
