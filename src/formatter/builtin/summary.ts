import { SummaryPrinter } from '@cucumber/pretty-formatter'
import type { FormatterPlugin } from '../../plugin'
import type { FormatOptions } from '..'
import { resolveTerminalOptions } from './resolve_terminal_options'

export default {
  type: 'formatter',
  formatter({ on, stream, options, logger }) {
    const printer = new SummaryPrinter({
      stream,
      options: resolveTerminalOptions(options),
    })
    on('message', (envelope) => {
      try {
        printer.update(envelope)
      } catch (error) {
        logger.error('Failed to update summary formatter:', error)
      }
    })
  },
} satisfies FormatterPlugin<FormatOptions>
