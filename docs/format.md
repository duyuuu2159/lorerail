# LoreRail / 1

A self-contained UTF-8 JSON document with plain text and directed, ordered links:

```json
{
  "format":"lorerail/1",
  "lang":"en",
  "name":"A short walk",
  "start":"s1",
  "pages":[
    {"id":"s1","title":"The path","text":"Follow the red stones.","choices":[{"label":"Continue","to":"s2"}]},
    {"id":"s2","title":"The shore","text":"You reach the water.","choices":[]}
  ]
}
```

Only the keys shown above are accepted. Use `zh` or `en` for reader controls. IDs match `^s[1-9]\d{0,7}$` and must be unique. Scene order in the array defines the editor numbering. IDs, not numbers, link scenes. Setting the start to a different scene does not rewrite IDs. Missing destinations are allowed in a draft so the editor can repair them.

Maximum sizes: 160 scenes, 8 choices per scene, 80 units for the book name, 64 for a title, 120 for a label and 12,000 for a passage. Combined user text is capped at 500,000 UTF-16 code units. The import file must not exceed 3,600,000 bytes or 3,400,000 UTF-16 units. Multiline text is reserved for passages. Input is parsed as JSON, never interpreted as program code or markup.

## Diagnostics

1. Build forward and reverse adjacency lists, recording any missing targets. A terminal is a scene with no choices at all, not one whose choices are all broken.
2. Forward breadth-first search from the opening finds every reachable scene and a shortest witness path to it. A disconnected scene is a warning; it is excluded from public output. Empty fields or dangling links anywhere in the manuscript are errors.
3. A multi-source breadth-first search on the reverse graph begins at all terminals. A reachable scene absent from this search has no route to any ending. A loop with an exit is not an error: this check proves existence of a way out, not that every reader will take it.
4. The preview and exported HTML both run the same reader over the reachable subset. The map uses shortest-path layers and a final row for unlinked scenes. It is not a timeline.

Both searches take linear time and memory in scene and link counts. Tests compare the searches against independent all-pairs distances on 300 deterministic small graphs. The UI is separate from the data model: `src/book.js` has no DOM dependency and works as a Node module.
