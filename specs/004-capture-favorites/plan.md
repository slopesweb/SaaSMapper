# Plan

Read a private .favorites.json ID list alongside each profile manifest.
Accept an explicit boolean via a bounded same-origin POST. Serialize local
updates by profile and use atomic replacement. A missing file is an empty
list. Keep damaged preference files intact and leave the library readable.
Use a native checkbox and pressed buttons. Save the optional favorites flag
with searches, retaining the original shape when false.
