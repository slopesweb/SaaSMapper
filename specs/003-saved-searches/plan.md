# Implementation plan

Use the existing project resolver, loopback API and atomic writer for a
private .searches.json file per project. Store only named filter values and
opaque IDs. Serialize mutations inside the single local server. Leave
existing profile and backup formats untouched. Scope responses to the
active project and validate options before applying a preset.

Test the HTTP boundary, isolation, restart, invalid input and removal with
temporary workspaces. Exercise keyboard controls, reload, switching projects
and both locales in the browser suite. Run the Node tests and build.
