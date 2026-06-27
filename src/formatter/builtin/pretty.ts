import { PrettyPrinter } from '@cucumber/pretty-formatter'
import type { FormatterPlugin } from '../../plugin'
import type { FormatOptions } from '..'
import { resolveTerminalOptions } from './resolve_terminal_options'

export default {
  type: 'formatter',
  formatter({ on, stream, options, logger }) {
    const printer = new PrettyPrinter({
      stream,
      options: {
        ...resolveTerminalOptions(options),
        ...options.pretty,
        summarise: true,
      },
    })
    on('message', (envelope) => {
      try {
        printer.update(envelope)
      } catch (error) {
        logger.error('Failed to update pretty formatter:', error)
      }
    })
  },
} satisfies FormatterPlugin<FormatOptions>
