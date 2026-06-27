import type { FormatterPlugin } from '../../plugin'

export default {
  type: 'formatter',
  formatter({ on, write, logger }) {
    on('message', (message) => {
      try {
        write(`${JSON.stringify(message)}\n`)
      } catch (error) {
        logger.error('Failed to write message in message formatter:', error)
      }
    })
  },
} satisfies FormatterPlugin
