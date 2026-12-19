// Validate every option before assigning anything. Missing tags or sessions
// must never turn a narrow search into a broader one.
export function restoreFilters(controls, saved) {
  for (const [key, control] of Object.entries(controls)) {
    if (control.options && ![...control.options].some(item => item.value === saved[key])) return false;
  }
  for (const [key, control] of Object.entries(controls)) control.value = saved[key];
  return true;
}
