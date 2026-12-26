# 010 · Synchronized screenshot scrolling

As a reviewer I want to scroll through two approved screenshots together
so I can compare the same relative position on pages of different heights.

## Acceptance criteria

- Keep tall images readable in separate, labeled, keyboard-scrollable
  regions. Enable a native bilingual checkbox when both images overflow.
  Explain when the option is available. Start with independent scrolling.
- On activation align the right side to the left. Scrolling either side
  mirrors its fraction of the available vertical travel, including the
  top and bottom. Avoid feedback from programmatic scroll events.
- Recalculate on resize. Turning the option off leaves both positions
  intact. Changing a selection, reloading the comparison or switching
  projects clears synchronization. A short or missing image cannot
  force a scroll on the other side.
- Use only the comparison's existing local captures. Preserve hash results,
  project isolation, stored records and exports.
