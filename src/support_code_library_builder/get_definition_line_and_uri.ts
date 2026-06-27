import path from 'node:path'
import { fileURLToPath } from 'node:url'
import errorStackParser, { type StackFrame } from 'error-stack-parser'
import { isFileNameInCucumber } from '../filter_stack_trace'
import type { ILineAndUri } from '../types'
import { doesHaveValue, doesNotHaveValue, valueOrDefault } from '../value_checker'

export function getDefinitionLineAndUri(
  cwd: string,
  isExcluded = isFileNameInCucumber
): ILineAndUri {
  let line: number = 0
  let uri: string = 'unknown'
  const stackframes: StackFrame[] = errorStackParser.parse(new Error())
  const stackframe = stackframes.find((frame: StackFrame) => {
    if (doesNotHaveValue(frame.fileName)) return false
    return frame.fileName !== __filename && !isExcluded(frame.fileName)
  })
  if (stackframe != null) {
    line = stackframe.getLineNumber()!
    uri = stackframe.getFileName()!
    if (doesHaveValue(uri)) {
      if (uri.startsWith('file://')) {
        uri = fileURLToPath(uri)
      }
      uri = path.relative(cwd, uri)
    }
  }

  return {
    line: valueOrDefault(line, 0),
    uri: valueOrDefault(uri, 'unknown'),
  }
}
