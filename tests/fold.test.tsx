import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

const result = (tool: string, extra: Record<string, unknown> = {}) =>
  ({
    plugin: 'bash-fold',
    component: 'ToolResult',
    requestId: 'call-1',
    props: {
      tool_use_id: 'call-1',
      tool,
      output: { stdout: 'a\nb\nc\nd\n', stderr: '', interrupted: false },
      isErrored: false,
      ...extra,
    },
  }) as const

// Stands in for the engine: draws the stdout and stderr it is handed.
const engineDraws = (on: Parameters<TestBody>[1]) =>
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    const output = (e.props as { output?: { stdout?: string; stderr?: string } }).output

    return <Text>{`out:${output?.stdout ?? ''}|err:${output?.stderr ?? ''}`}</Text>
  })

test('folded Bash output shows its first two lines, also in VS Code', async ($, on) => {
  engineDraws(on)

  for (const surface of ['vscode', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...result('Bash'), surface })

    expect((await ui.find({ type: 'Text', text: /out:/ }))?.text).toBe('out:a\nb|err:')
    expect((await ui.find({ type: 'Button' }))?.text).toBe('Show 2 more lines')
    await ui.unmount()
  }
})

test('stderr fills the preview when stdout is short', async ($, on) => {
  engineDraws(on)
  const ui = await $.ui.mount({
    ...result('Bash', { output: { stdout: 'a\n', stderr: 'x\ny\nz\n', interrupted: false } }),
    surface: 'desktop',
  })

  expect((await ui.find({ type: 'Text', text: /out:/ }))?.text).toBe('out:a|err:x')
  expect((await ui.find({ type: 'Button' }))?.text).toBe('Show 2 more lines')
  await ui.unmount()
})

test('a press unfolds and folds the output', async ($, on) => {
  engineDraws(on)
  const ui = await $.ui.mount({ ...result('Bash'), surface: 'desktop' })

  await ui.press({ key: 'bash-fold-toggle' })
  expect((await ui.find({ type: 'Text', text: /out:/ }))?.text).toBe('out:a\nb\nc\nd\n|err:')
  expect((await ui.find({ type: 'Button' }))?.text).toBe('Collapse')

  await ui.press({ key: 'bash-fold-toggle' })
  expect((await ui.find({ type: 'Text', text: /out:/ }))?.text).toBe('out:a\nb|err:')
  await ui.unmount()
})

test('other tools, errors and short output stay as they are', async ($, on) => {
  engineDraws(on)
  const cases = [
    result('Read'),
    result('Bash', { isErrored: true }),
    result('Bash', { output: { stdout: 'a\nb\n', stderr: '', interrupted: false } }),
  ]

  for (const one of cases) {
    const ui = await $.ui.mount({ ...one, surface: 'vscode' })

    expect(await ui.find({ type: 'Button' })).toBeUndefined()
    await ui.unmount()
  }
})
