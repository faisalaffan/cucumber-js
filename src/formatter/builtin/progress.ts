import { ProgressPrinter } from '@cucumber/pretty-formatter'
import type { FormatterPlugin } from '../../plugin'
import type { FormatOptions } from '..'
import { resolveTerminalOptions } from './resolve_terminal_options'

export default {
  type: 'formatter',
  formatter({ on, stream, options, logger }) {
    const printer = new ProgressPrinter({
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
        logger.error('Failed to update progress formatter:', error)
      }
    })
  },
} satisfies FormatterPlugin<FormatOptions>
