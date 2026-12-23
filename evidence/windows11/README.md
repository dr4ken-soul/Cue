# Windows 11 native launch and end-to-end check

- **Workflow run:** GitHub Actions run 51419363968 (`Windows build`, commit d752575), job `windows11` on the GitHub-hosted `windows-11-arm` runner.
- **OS:** Microsoft Windows 11 Enterprise, version 10.0.26200 (build 26200), ARM64. WebView2 runtime 159.0.4402.55.
- **App:** the x64 NSIS installer built by the `windows` job in the same run was installed silently to `%LOCALAPPDATA%\Cue\cue.exe` and launched; it runs under Windows 11's x64 emulation on this ARM64 machine.
- **Method:** `scripts/native-e2e.ps1` drives the installed app through Windows UI Automation, the accessibility tree screen readers use. It presses each Primary navigation button by its accessible name and reads the level-1 heading. No debugging port, no coordinates.
- **Result:** 4 of 4 surfaces pass (Overview, Setup, Night Shift, Evidence Folio). The full log, including the accessibility tree the app exposes, is in `native-e2e.log`.
- **Captures:** `overview.jpg`, `setup.jpg`, `night-shift.jpg` and `evidence-folio.jpg` are `PrintWindow` captures of the Cue window, decoded from the job log (the runner's desktop shows the Windows first-run screen over other windows, so the window is captured directly).

Not covered: x64 hardware (this is ARM64 with emulation), Windows 10, keyboard-only and screen reader listening tests.
