import { finished } from 'node:stream'
import { promisify } from 'node:util'
import { CucumberHtmlStream } from '@cucumber/html-formatter'
import { AttachmentExternalisingStream } from '@cucumber/message-streams'
import type { FormatterPlugin } from '../../plugin'

interface Options {
  externalAttachments?: boolean | ReadonlyArray<string>
}

export default {
  type: 'formatter',
  formatter({ on, options, write, directory, logger }) {
    if (!directory && options.externalAttachments) {
      throw new Error('Unable to externalise attachments when formatter is not writing to a file')
    }
    const externaliseStream = new AttachmentExternalisingStream({
      behaviour: options.externalAttachments,
      directory: directory!,
    })
    const htmlStream = new CucumberHtmlStream()
    externaliseStream.pipe(htmlStream)
    on('message', (message) => {
      try {
        externaliseStream.write(message)
      } catch (error) {
        logger.error('Failed to write message in HTML formatter:', error)
      }
    })
    htmlStream.on('data', (chunk) => {
      try {
        write(chunk)
      } catch (error) {
        logger.error('Failed to write HTML chunk:', error)
      }
    })

    return async () => {
      externaliseStream.end()
      await promisify(finished)(htmlStream)
    }
  },
  optionsKey: 'html',
} satisfies FormatterPlugin<Options>
