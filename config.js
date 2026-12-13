// Build the same workspace for a focused release or full personal use.
// Presentation switches only. Do not include restricted data in the distribution.
window.STUDIO_CONFIG = {
  scope: "personal",
  local: true,
  files: true,
  features: [
    "community",
    "libraries",
    "code",
    "prompt",
    "share",
    "present",
    "history",
    "arrange",
    "export",
  ],
};
