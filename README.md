<p align="center">
  <b>DeepSeek Models Discount Time for DeepSeek Harness</b><br>
  A DeepSeek Harness plugin that shows when DeepSeek API tokens cost full price and when they cost half price.
</p>

<p align="center">
  <b>English</b> | <a href="README.ru.md">Русский</a>
</p>

# DeepSeek Models Discount Time for DeepSeek Harness

This is a DeepSeek Harness plugin, not a skill-only package. It installs as a dsh bundle and registers its own prompt section and runtime context. You do not need to invoke a skill or run a command to get the status line.

DeepSeek charges peak rates Monday to Friday, 09:00-12:00 and 14:00-18:00 Beijing time (UTC+8), excluding Chinese public holidays. Every other hour is off-peak and costs half. The plugin adds the current window to every session, so the assistant starts every reply with one line:

```text
🟢 Discount ON (off-peak pricing, half token price). Next edge 09:00 Fri Beijing, 04:00 Fri local.
```

or

```text
🔴 Discount OFF (peak pricing, full token price, 2x off-peak). Next edge 12:00 Fri Beijing, 07:00 Fri local.
```

The status line changes only when the price window changes, so it stays stable during a conversation.

## What it does

- Adds the current Beijing price window to every chat session.
- Tells the assistant to put the status line first in every reply.
- Warns about full price during peak before a long or expensive task.
- Provides the exact window from a local script when needed.
- Works offline. No network call is made after installation.

## Pricing windows

1. Peak: Monday to Friday, 09:00-12:00 and 14:00-18:00 Beijing time.
2. Off-peak: every other time, plus all of Saturday, Sunday, and Chinese public holidays.
3. The same peak windows in UTC are 01:00-04:00 and 06:00-10:00, Monday to Friday.

Pricing source: https://api-docs.deepseek.com/quick_start/pricing

## Requirements

- DeepSeek Harness with the standard desktop or web profile. The plugin uses `ctx.systemPrompt`, which is part of the base profile.
- Network access only for the first installation from GitHub.

## Installation

### From the Plugins page (recommended)

1. Open DeepSeek Harness.
2. Open **Plugins** in the sidebar.
3. Click **Add plugin** or **Install**.
4. Paste the repository URL:

```text
https://github.com/Closegamer/deepseek-models-discount-time-dsh
```

5. Click **Install**. The plugin manager adds the package to the profile and enables the bundle.
6. Start a new chat. The first reply should start with `🟢 Discount ON` or `🔴 Discount OFF`.

If the app has hot reload enabled, the plugin loads immediately. If it does not, restart DeepSeek Harness.

### From a local folder

Use the same Plugins page and paste an absolute path to the cloned folder instead of the GitHub URL. This is useful when you change the code:

```powershell
git clone https://github.com/Closegamer/deepseek-models-discount-time-dsh C:\a_REPOS\deepseek-models-discount-time-dsh
```

Then install `C:\a_REPOS\deepseek-models-discount-time-dsh` from **Plugins**.

### Manual profile install (advanced)

If you manage the profile by hand:

1. Add the package to the profile:

```powershell
dsh plugin --profile desktop add github:Closegamer/deepseek-models-discount-time-dsh
```

2. Add its package name to `dsh.profile.bundles` in your profile `package.json`, for example `%USERPROFILE%\.dsh\profiles\desktop\package.json`:

```json
{
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "deepseek-models-discount-time-dsh"
      ]
    }
  }
}
```

3. Restart DeepSeek Harness.

## Verify

Start a new chat and ask:

```text
Is now a good time to run a long task?
```

The reply should start with `🟢 Discount ON` or `🔴 Discount OFF` and include the next edge time.

You can also run the script directly:

```powershell
node "C:\path\to\deepseek-models-discount-time-dsh\peak.mjs"
```

Exit code `2` means peak, exit code `0` means off-peak.

## Update

Open **Plugins**, find **DeepSeek Models Discount Time**, and install the latest version from the same repository URL. For a local folder install, update the folder with `git pull` and restart.

## Uninstall

Open **Plugins**, open the plugin, and click **Remove**. For a manual profile install, remove the package name from `dsh.profile.bundles` and run:

```powershell
dsh plugin --profile desktop remove deepseek-models-discount-time-dsh
```

## How it works

| File | Role |
|---|---|
| `package.json` | Declares the package and the `dsh.bundle` patch. |
| `cordis.patch.yml` | Inserts the `deepseek-peak` plugin row into the profile. |
| `index.mjs` | Registers the prompt section and the dynamic price context on `ctx.systemPrompt`. |
| `peak.mjs` | Peak windows, Chinese holiday table, next edge, and the command line output. |
| `index.test.mjs` | Tests the plugin registration and the status line. |
| `peak.test.mjs` | Tests the peak windows, weekends, holidays, and the next change. |

Run the tests with:

```powershell
node --test .\index.test.mjs .\peak.test.mjs
```

## Holiday table

Peak hours skip Chinese public holidays. The table in `peak.mjs` covers 2026 and 2027. Add the next year's State Council dates each November. Without that update, holidays in later years are treated as normal weekdays.

## License

MIT.

---

writtenBy('Closegamer', 2026)
