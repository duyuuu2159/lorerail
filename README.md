> **Development has moved.** [Open the maintained project](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/lorerail). This repository preserves the original versions and history.

# LoreRail

[中文](README.zh-CN.md) · [Story format](docs/format.md) · [Example](examples/last-train-en.json) · [MIT](LICENSE)

Write a branching story, trace the routes through it, and give someone **one HTML file they can read offline**. Keep the editable draft for yourself.

![Editor and the map of The Last Train to Yesterday](docs/studio-en.png)

**Language links.** Open `lorerail.html?lang=zh-CN` or append `?lang=en` to the editor URL to choose the initial UI language. Without a recognised value the usual default applies. The language switch stays available.

## First journey

Open **index.html** from this repository, or **lorerail.html** from a release. No server, extensions, external fonts or account required.

1. For the English tour choose **EN** then **New → Load example · EN**. Switching the interface alone never rewrites an existing story.
2. **Play** the eight-scene story, then try the second ending. Click a map stop to edit the passage or double back in the reader.
3. **New branch** creates a scene with an incoming choice. **New scene** leaves it unlinked. **Link scene** connects to an existing one. The menu next to **Write** changes the opening, reorders choices or removes the selected scene with its incoming links.
4. **Review** highlights missing text, duplicate choices, unresolved destinations, unlinked drafts and scenes with no route to an ending. A cycle with an exit is fine. Review also finds a shortest route to each reachable ending.
5. Export **editable JSON** to keep everything, **Markdown** for review and version control, or the **HTML reader** to share a playable copy without your unlinked scenes. No editor, remote service or local storage is needed to read the story.

![Reader with original panorama](docs/reader.png)

## Drafts and controls

- One local draft per storage area, when permitted. File storage varies by browser. Keep JSON backups, especially before changing browser, path or project. If another tab changes the draft and the browser reports it, the editor stops autosaving until reload. No collaborative editing or cloud sync.
- 60 undo steps with adjacent typing coalesced. Undo and redo do not span imports, new stories or reloads. Ctrl / Command + Z undoes, Shift + Z with the modifier redoes, Ctrl / Command + S exports JSON, and Ctrl / Command + Enter plays.
- Drag empty space to pan the map. The percentage button fits the graph within a readable zoom range. On narrow screens switch between the editor and map; use search to reach distant scenes. Dense graphs can have overlapping edges; the destination list stays explicit.
- Plain text only. No variables, scripting or conditional choices. Limit: 160 scenes, 8 choices per scene. See the [schema and constraints](docs/format.md).

## Command line

Node 20+ for development or command-line publishing. No package install is required.

```sh
node tools/publish.cjs examples/last-train-en.json
node tools/publish.cjs examples/last-train-en.json reader.html
npm test
node tools/inline.cjs lorerail.html
```

The export menu offers JSON, Markdown and a standalone HTML reader. Markdown contains reachable scenes and links between choices, making it useful for review or a pull request without shipping the editor. The publisher prints JSON including shortest routes and issues. Exit 0 means ready, 1 means the draft is blocked, and 2 means invalid input, usage or I/O. Both builders require a new output file. The npm package exposes the same publisher as `lorerail`.

For optional browser regression tests install `playwright-core` in a development environment, set `BROWSER_EXE` to a Chromium-based executable and run `node tests/browser.cjs`. Use `STUDIO_PATH` to test another HTML entry point and `QA_OUT` for downloads and screenshots. This exercises the editor, both reader endings, 18 viewport sizes in each language, blocked storage and touch controls.

The examples, illustration and software are original MIT-licensed work. The reader embeds the software notice. Writing a story with LoreRail does not require you to apply the software license to your own prose.
