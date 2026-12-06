// Replace this dictionary and translate the HTML shell to add a locale.
export const messages = {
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
