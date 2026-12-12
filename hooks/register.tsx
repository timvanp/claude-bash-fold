import { atom, memberOf, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Lines of output that stay visible while a result is folded.
const PREVIEW_LINES = 2

// One open/closed flag per drawn Bash result, keyed by its requestId.
const isOpen = atom({ plugin: 'bash-fold', key: 'isOpen' } as const, false)

type BashOutput = { stdout?: string; stderr?: string }

const linesOf = (text: string | undefined): string[] => {
  const trimmed = (text ?? '').trimEnd()

  return trimmed.trim() === '' ? [] : trimmed.split('\n')
}

// The same output, cut to its first PREVIEW_LINES lines: stdout first, then stderr.
const preview = <T extends BashOutput>(output: T): T => {
  const out = linesOf(output.stdout)
  const err = linesOf(output.stderr)
  const errRoom = Math.max(0, PREVIEW_LINES - out.length)

  return {
    ...output,
    stdout: out.slice(0, PREVIEW_LINES).join('\n'),
    stderr: err.slice(0, errRoom).join('\n'),
  }
}

export const register: Register = on => {
  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    // Only Bash; errors and the full transcript view (ctrl+o) stay unfolded.
    if (e.props.tool !== 'Bash' || e.props.isErrored || e.props.isExpanded) {
      return next(e)
    }

    const output = e.props.output as BashOutput | undefined
    const total = output ? linesOf(output.stdout).length + linesOf(output.stderr).length : 0
    if (!output || total <= PREVIEW_LINES) {
      return next(e)
    }

    const member = memberOf(isOpen, e)
    const open = await read($, member)
    const toggle = () => update($, member, value => !value)
    const { Box, Button } = $.ui.resolve(e)
    const hidden = total - PREVIEW_LINES
    const label = open
      ? 'Collapse'
      : `Show ${hidden} more ${hidden === 1 ? 'line' : 'lines'}`
    const drawn = open
      ? await next(e)
      : await next({ ...e, props: { ...e.props, output: preview(output) } })

    return (
      <Box flexDirection="column">
        {drawn}
        <Button key="bash-fold-toggle" onPress={toggle}>
          {label}
        </Button>
      </Box>
    )
  })
}
