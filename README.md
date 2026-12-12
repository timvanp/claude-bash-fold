# claude-bash-fold

Claude Code runs a lot of shell commands, and every one of them dumps its full
output into the conversation. `bash-fold` makes that output a little easier on
the eyes: each Bash result shows only its first two lines, with a button below
it to show the rest.

```
$ git status
On branch main
Your branch is up to date with 'origin/main'.
[ Show 12 more lines ]
```

Press the button to unfold the output; press **Collapse** to fold it again.

## What it folds, and what it leaves alone

- **Folded:** the output of every Bash call with more than two lines.
- **Left alone:** output of two lines or fewer, Bash calls that failed (you want
  to see an error straight away), every other tool (Read, Edit, MCP calls, …),
  and the full transcript view (`ctrl+o`), which keeps showing everything.

It only changes what you see. The model still gets the full output.

Works in the terminal, the desktop app and the VS Code extension.

## Install

At the prompt of a Claude Code session in a terminal:

```
/plugin install bash-fold --marketplace timvanp/claude-bash-fold
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it work
in every session).

From a shell:

```
claude plugin install bash-fold --marketplace timvanp/claude-bash-fold
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt
box, then **Plugins**, **Add marketplace** with `timvanp/claude-bash-fold`, then
**Add plugin**.

## How it works

`bash-fold` is a Claude Code mod: a hooks module (`hooks/register.tsx`) that
hooks `ui.render` for the `ToolResult` component. For a Bash result it hands
the engine a copy of the output cut to its first two lines, and draws a button
under it. Whether a result is open is kept per tool call in the session's state.

Change `PREVIEW_LINES` in `hooks/register.tsx` to show more or fewer lines.

## Development

```
claude plugin validate .
claude plugin test .
```

To try a local copy, start Claude Code with `claude --plugin-dir <this folder>`.

## License

MIT
