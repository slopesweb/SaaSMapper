# 011 · Before and after divider

As a reviewer I want to slide between two approved screenshots so I can
inspect visual changes without switching tabs or modifying the originals.

## Acceptance criteria

- Offer an optional view for the two selected local captures. Identify
  the left selection as Before and the right as After, regardless of date.
  Preserve proportions and explain the fit when the shapes differ.
- Start at 50%. Drag the divider or use a labeled native slider with
  arrow keys, Home and End. Expose the visible shares in English and
  Brazilian Portuguese with a visible keyboard focus indicator.
- At the endpoints show only the corresponding image. Do not expose a
  misleading partial comparison when an image fails to load.
- Changing either selection, reloading or switching projects removes the
  previous overlay. Keep side-by-side scrolling and hash results intact.
  No storage changes, uploads, external requests or new dependencies.
