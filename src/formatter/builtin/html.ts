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
  formatter({ on, options, write, directory }) {
    if (!directory && options.externalAttachments) {
      throw new Error('Unable to externalise attachments when formatter is not writing to a file')
    }
    const externaliseStream = new AttachmentExternalisingStream({
      behaviour: options.externalAttachments,
      directory,
    })
    const htmlStream = new CucumberHtmlStream()
    externaliseStream.pipe(htmlStream)
    on('message', (message) => {
      externaliseStream.write(message)
    })
    htmlStream.on('data', (chunk) => write(chunk))

    return async () => {
      externaliseStream.end()
      const ac = new AbortController()
      const timeout = setTimeout(() => ac.abort(), 30_000)
      try {
        await promisify(finished)(htmlStream, { signal: ac.signal })
      } finally {
        clearTimeout(timeout)
      }
    }
  },
  optionsKey: 'html',
} satisfies FormatterPlugin<Options>
