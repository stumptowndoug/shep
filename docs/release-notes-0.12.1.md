# Shep 0.12.1

## Claude Opus 5.6

- Claude Chat can now download the latest stable adapter as soon as it ships.
  To check right away, go to **Settings → Workspace → Chat models** and click
  **Update Claude adapter**. Open a new Claude chat to see the available models.
  Your open chats keep running on their current version.
- Shep checks older Claude adapters for an update on the first launch after
  upgrading. Codex, Pi and Muse keep their existing three-day update delay.
- Under **Claude Code for chat**, choose **Installed** to use the Claude Code
  executable from your terminal. **Bundled** remains the default.
- The terminal launcher now includes Opus 5.6 and Sonnet 5.6. Search by model
  name or ID. Settings also refreshes saved model names when a new chat
  reports that an alias like `opus` now points to a newer model.

This release also updates frontend and Rust dependencies to address security
advisories.
