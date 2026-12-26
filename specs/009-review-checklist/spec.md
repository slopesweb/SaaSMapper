# 009 · Markdown review checklist

As a reviewer I want an offline task list grouped by profile so I can
resume the work recorded in the project without sharing screenshots.

## Acceptance criteria

- Offer a keyboard-accessible Markdown download in Compare screenshots
  using the current project and language (English or Brazilian Portuguese).
- Use saved items regardless of draft filters. Include each pending item
  once, even with a link. Give captured items a distinct linking task when
  the record is missing from the same profile. Skip all other items.
- Keep profile and item order, including repeated labels. Omit empty groups
  and explain an empty result without inferring feature availability.
- Emit deterministic UTF-8 with escaped names and labels. Keep notes,
  media, identifiers and capture metadata out of the file. Leave stored
  data and existing reports unchanged.
