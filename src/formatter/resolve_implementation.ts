import builtin from './builtin'
import { findClassOrPlugin } from './find_class_or_plugin'
import { importCode } from './import_code'
import type { FormatterImplementation } from './index'

export async function resolveImplementation(
  specifier: string,
  cwd: string
): Promise<FormatterImplementation> {
  const fromBuiltin = builtin[specifier]
  if (fromBuiltin) {
    if (typeof fromBuiltin !== 'string') {
      return fromBuiltin
    } else {
      specifier = fromBuiltin
    }
  }
  let imported: any
  try {
    imported = await importCode(specifier, cwd)
  } catch (err) {
    const causeCode = err instanceof Error ? (err as any).cause?.code : undefined
    if (causeCode === 'ERR_MODULE_NOT_FOUND') {
      throw new Error(
        `Cannot find formatter module '${specifier}'. If you are using a built-in formatter, make sure its corresponding package is installed. For example, for the 'junit' formatter: npm install @cucumber/junit-xml-formatter`,
        { cause: err }
      )
    }
    throw err
  }
  const found = findClassOrPlugin(imported)
  if (!found) {
    throw new Error(`${specifier} does not export a function/class`)
  }
  return found
}
