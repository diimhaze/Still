## Still 1.0.3 (build 4)

### New
- **Revo-style uninstaller.** Uninstall runs the app's own uninstaller with a progress bar, then scans for leftovers in **Safe**, **Moderate** or **Advanced** mode. Registry items and files/folders are reviewed in separate steps with Select All, and everything is backed up before it is deleted.
- Leftover scan finds app folders in AppData, ProgramData, Program Files, LocalLow and Temp, shortcuts, Prefetch traces, registry keys, and entries Windows keeps per program (launch caches, autostart, compatibility records, tray icons, privacy permissions).
- Still asks for administrator rights when it starts on Windows, as Revo does. Decline to keep running without the admin-only features.
- `build.bat`: one-click Windows build.

### Fixes
- Scan totals, exclusions and startup item classification are correct again; the updater writes its download to a fresh private temp file.
- `C:\Windows\Temp` is cleaned even without administrator rights.
- Monitor page no longer jumps every second; Temperatures and Network cards line up.
- Window minimize, maximize and close icons sit centred in their buttons.
- Title bar control styles are mutually exclusive: macOS-style traffic lights hide the standard controls, and turning them off brings the standard controls back.

Thanks to [@0xsynix](https://github.com/0xsynix) for these changes.
