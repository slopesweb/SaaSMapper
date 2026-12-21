// Replace this dictionary and translate the HTML shell to add a locale.
export const messages = {
  evidence: 'Approved capture', unlinked: 'No capture linked', previewEvidence: 'Preview linked capture',
  noEvidenceChoices: 'Save an approved capture first', missingEvidence: 'Capture unavailable',
  noPending: 'No pending items in this checklist.',
  favorite: 'Favorite', favoriteAdded: 'Added to favorites.', favoriteRemoved: 'Removed from favorites.',
  favoriteError: 'Could not update this favorite. Reload the profile and try again.',
  favoritesUnavailable: 'Favorites could not be read. Your captures are still available.',
  invalidSearch: 'Check the search name and filters. Use up to 1,000 characters in the query.',
  chooseSearch: 'Choose a search', noSearches: 'No saved searches',
  searchSaved: 'Search saved.', searchDeleted: 'Search deleted.', searchRestored: 'Search restored.',
  searchUnavailable: 'A filter is unavailable in this profile. Your filters are unchanged.',
  confirmDeleteSearch: name => `Delete saved search “${name}”?`,
  pending: 'Pending', captured: 'Captured', skipped: 'Skipped', unavailable: 'Unavailable',
  allTags: 'All tags', empty: 'No screenshots match this selection.',
  item: 'Checklist item', label: 'Item label', status: 'Coverage status', note: 'Note or reason',
  remove: 'Remove item', slug: 'Profile ID (lowercase letters, numbers and hyphens)',
  invalidSlug: 'Enter a valid profile ID.', existing: 'That profile already exists.',
  settingsSaved: 'Profile saved.', draftReady: 'Draft ready for review.', canceled: 'Draft discarded.',
  dimensions: (width, height) => `Screenshot: ${width} × ${height} pixels`,
  masked: 'Mask applied. Review and approve the updated screenshot.',
  captureUnavailable: 'Screen capture is unavailable. Use a system screenshot and paste or import it.',
  captureCanceled: 'No frame was captured.',
  sides: ['Left screenshot', 'Right screenshot'],
  chooseScreenshot: 'Choose a screenshot',
  sameHash: 'The files have identical SHA-256 hashes.',
  differentHash: 'The files have different SHA-256 hashes.',
  noDuplicates: 'No matching hashes.',
  saved: 'Screenshot stored locally.', invalidImage: 'Choose a decodable PNG or JPEG up to 20 MiB.'
};

Object.assign(messages, {
  projectId: 'Project ID (lowercase letters, numbers and hyphens)',
  projectName: 'Project name', projectSaved: 'Project saved.',
  importId: 'This profile ID is in use. Enter an ID for the imported copy.',
  restoreId: 'ID for the restored project', restored: 'Project restored.',
  defaultProject: 'Default', profiles: 'Profiles', screenshots: 'Screenshots',
  uniqueImages: 'Unique images', sessions: 'Sessions', sessionName: 'Session name',
  sessionClosed: 'Closed for new captures', noSession: 'No session', allSessions: 'All sessions', all: 'All',
  unspecified: 'Unspecified', desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile',
  viewport: 'Viewport', 'full-page': 'Full page', feature: 'Feature',
  annotated: 'Annotation applied. Review and approve the updated screenshot.',
  invalidFile: 'The file is missing or too large.'
});
