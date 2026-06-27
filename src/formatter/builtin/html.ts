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
  formatter({ on, options, write, stream, directory }) {
    if (!directory && options.externalAttachments) {
      throw new Error('Unable to externalise attachments when formatter is not writing to a file')
    }
    const externaliseStream = new AttachmentExternalisingStream({
      behaviour: options.externalAttachments,
      directory,
    })
    externaliseStream.setMaxListeners(0)
    const htmlStream = new CucumberHtmlStream()
    externaliseStream.pipe(htmlStream)
    on('message', async (message) => {
      if (!externaliseStream.write(message)) {
        await new Promise<void>((resolve) =>
          externaliseStream.once('drain', resolve),
        )
      }
    })
    htmlStream.on('data', (chunk) => {
      if (!stream.write(chunk)) {
        htmlStream.pause()
        stream.once('drain', () => htmlStream.resume())
      }
    })

    return async () => {
      externaliseStream.end()
      await promisify(finished)(htmlStream)
    }
  },
  optionsKey: 'html',
} satisfies FormatterPlugin<Options>
