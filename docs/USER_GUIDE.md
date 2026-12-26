# Operator guide

## Projects, profiles, and sessions

Projects isolate captures, profile settings, coverage, and reports. Create and
rename projects in the toolbar. Use separate project IDs for different review
scopes. IDs use lowercase letters, digits and hyphens.

A profile represents one platform within a project. Set its name and optional
local PNG/JPEG logo, official website, environment description, modules,
categories and documentation. The website is stored as text; the console never
opens it on your behalf. Profiles for Wassenger, Respond.io and WATI.io supply
starter metadata and empty checklists. Add further profiles using the same
editor. Windows reserves IDs such as `con`, `nul` or `com1`.

Name a session for a batch of related images and save the profile. Choose the
session when approving a capture. Check **Closed for new captures** to keep its
history while excluding it from the new capture form; uncheck it to reopen.
The dashboard counts profiles, capture records, unique images and sessions.

## Reviewing and describing images

1. Navigate manually in an authorized demo environment using synthetic records.
2. Use the native browser picker, paste a screenshot into the paste field, or
   import a PNG/JPEG. The browser picker returns one frame and stops sharing.
   Use the browser's full-page screenshot command for a full-page image.
3. Apply an opaque rectangle with pixel coordinates from the top-left corner.
   Apply all redactions before adding annotations. Use the annotation form to
   place a text label at a pixel position. Each change clears the approval box.
4. Set title, module or section, optional feature and category, device, extent,
   session and tags. Check approval and save. Cancel discards the pending draft.
5. Use the library to search titles, modules, features, categories, sessions,
   tags, and annotation text. Filters combine with search.

## Capture favorites

In **Screenshot library**, select **Favorite** on an approved capture.
Use Enter or Space on the button to toggle the star. Check **Favorites only**
to narrow the current results. Uncheck it to see all matches again.
Saving a search remembers this filter and uses the current stars each time
you restore it. Older searches restore with the filter off.

Each project stores marks by capture ID in the profile's local
`.favorites.json` file. Two records with the same image can have different
stars. Marks survive restarts and stay out of reports and backups. If the
file is unreadable, the library remains available with favorites disabled.

## Saved searches

In **Screenshot library**, enter a query or choose filters. Expand **Saved
searches**, enter a unique name (up to 80 characters) and select **Save
current filters**. Only an explicit save stores your query. Avoid sensitive
terms. The query limit for saved searches is 1,000 characters.

Choose a name under **Project searches** and select **Restore search**.
The query, session, device, extent, tag and favorites filter apply to the
current profile.
If a session or tag is unavailable, your existing filters stay in place.
Switch to a matching profile and try again. **Delete search** asks for
confirmation and leaves your current filters and screenshots intact.

Saved searches live in the project's local `.searches.json` file. They
survive restarts and stay out of shared reports, templates and project
backups. A restored project starts with an empty search list.

## Coverage, comparison, and reports

In **Profile and coverage**, check **Pending only** above the checklist
to focus on remaining items. Press Space on the checkbox to toggle it.
After changing a status, finish any note before leaving the row. The row
then disappears from the filtered view. **Save profile** saves the full
checklist, including hidden entries. Clear the checkbox to see all entries.
Changing projects or profiles clears the filter. Reports always use the
full saved checklist.

Choose **Captured without linked evidence** to review items marked
**Captured** that have no linked record or whose record is unavailable
in this profile. This checks documentation only. A missing link says
nothing about feature availability. The count updates as you edit. Once
you link a record, the item stays visible until you leave the row.

The two filters are mutually exclusive. Press Space to switch the focused
checkbox on or off. Adding a new pending item clears the evidence filter
so you can edit the new row. Save the profile to keep your changes.

Each checklist row has an optional **Approved capture** selector. Choose
one saved record from this profile in the active project. The newest comes
first. The record number distinguishes identical titles and images. Expand
**Preview linked capture** to check the screenshot, then **Save profile**.
Select **No capture linked** and save to remove the reference. Linking
leaves the status unchanged and unlinking leaves the screenshot intact.

The profile stores the record ID in the optional `captureId` field. Full
project backups preserve links. Project JSON and the ZIP's profile data
include the IDs. Reusable templates omit links and cannot import them.

Review coverage manually. Items can be pending, captured, skipped or
unavailable. Skipped and unavailable items require a reason. The project feature
matrix matches checklist labels across profiles using canonical Unicode text and
case-insensitive comparison. A blank cell means the platform has no item with
that label.

Save your edits, then choose **Compare screenshots** → **Download feature
matrix (CSV)**. The local file `feature-matrix.csv` includes all saved
checklist statuses and notes for the active project, even when a coverage
filter is active. It excludes screenshots and their metadata. Review notes
before sharing. Repeated statuses for a feature share one cell.

Import as UTF-8 with a comma delimiter and double quotes. For spreadsheets
that default to semicolons, select the comma explicitly. The file includes
a UTF-8 BOM and uses the interface language for status names and the first
column header. Formula-like cells receive a leading apostrophe, which some
readers display. Import columns as text to preserve labels such as 001.

For a task list, save your edits and choose **Compare screenshots** →
**Download review checklist (Markdown)**. Open `review-checklist.md` in a
Markdown editor. Each profile with open work has its own section. Review
pending items even when a capture is linked. For captured items, link an
approved capture if the reference is missing or no longer resolves in that
profile. Skipped and unavailable items stay out of the list.

The file uses all saved checklists in the current project regardless of
filters. It contains profile names and item labels. Notes, images and capture
details stay local. An empty list says nothing about feature availability.
Checking a box in the file leaves the project unchanged.

Choose **Load screenshots for comparison** and select a screenshot on
each side. When both images are taller than their panes, check
**Synchronize scrolling** with Space. The right pane starts at the left
pane's relative position. Tab to either pane and use the arrow keys,
Home or End. Moving halfway down one scroll range takes the other to
its midpoint, even if the pages have different heights. The control
matches scroll progress. It cannot identify corresponding page sections.

Uncheck the option to scroll independently without losing your place.
Selecting a different image, reloading the comparison or switching projects
turns synchronization off. Short images remain visible in full.

For an overlay, select two screenshots and expand **Compare before and
after** below the panes. The left selection is Before and the right is
After, regardless of capture dates. Drag the divider or focus it with Tab
and use the arrow keys. Home reveals After and End reveals Before.
The percentages describe the visible width of each layer. Images are
centered and scaled proportionally, so different aspect ratios can leave
margins. Use matching views for the closest alignment.

Collapsing and reopening the view keeps the position. Selecting a new
pair, reloading the comparison or switching projects clears the overlay.
The next comparison starts at 50%. This view leaves exports unchanged.

An identical SHA-256 indicates equality of stored bytes. The ZIP contains
per-profile HTML/JSON,
image assets, Markdown and the matrix. HTML, Markdown, and ZIP report labels
follow the console language. User-entered labels and content retain their own
language.

## Profile templates and project backups

A profile template is JSON with `version: 1`, `id`, `name`, optional
`website`, `logo` (base64 PNG/JPEG up to 512 KiB), `environment`,
`documentation`, arrays of `modules` and `categories`, and a `checklist`
of `{label, status, note}` objects. It excludes sessions and screenshot records.
Use a unique ID when importing a template, especially when copying a bundled
profile into another project.

The backup is a versioned JSON bundle of one project. Back up each project
individually. Restore to a fresh ID to inspect the result before switching to it.
The console validates all metadata and hashes before publishing the restored
project. Backup JSON is limited to 128 MiB. The portable ZIP is a reporting
format and goes through extraction rather than the restore form.

Store backups and reports on approved local storage. Never commit the workspace,
backup, or any operator-derived export.
