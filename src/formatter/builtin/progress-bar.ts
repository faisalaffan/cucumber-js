import type { WriteStream } from 'node:tty'
import { ProgressBarPrinter, ProgressPrinter } from '@cucumber/pretty-formatter'
import type { FormatterPlugin } from '../../plugin'
import type { FormatOptions } from '..'
import { resolveTerminalOptions } from './resolve_terminal_options'

export default {
  type: 'formatter',
  formatter({ on, stream, options, logger }) {
    const isTTY = (stream as NodeJS.WriteStream).isTTY
    const printer: { update: (envelope: any) => void } = isTTY
      ? new ProgressBarPrinter({
          stream: stream as WriteStream,
          options: {
            ...resolveTerminalOptions(options),
            interference: {
              mode: 'suppress',
              streams: [process.stdout, process.stderr],
            },
            summarise: true,
          },
        })
      : new ProgressPrinter({
          stream,
          options: {
            ...resolveTerminalOptions(options),
            summarise: true,
          },
        })
    on('message', (envelope) => {
      try {
        printer.update(envelope)
      } catch (error) {
        logger.error('Failed to update progress bar formatter:', error)
      }
    })
  },
} satisfies FormatterPlugin<FormatOptions>
