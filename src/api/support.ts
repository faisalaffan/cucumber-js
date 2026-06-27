import { register } from 'node:module'
import { pathToFileURL } from 'node:url'
import type { IdGenerator } from '@cucumber/messages'
import type { ILogger } from '../environment'
import supportCodeLibraryBuilder from '../support_code_library_builder'
import type { SupportCodeLibrary } from '../support_code_library_builder/types'
import tryRequire from '../try_require'

export interface SupportCodeLibraryWithErrors extends SupportCodeLibrary {
  readonly supportCodeErrors?: Error[]
}

export async function getSupportCodeLibrary({
  logger,
  cwd,
  newId,
  requireModules,
  requirePaths,
  importPaths,
  loaders,
}: {
  logger: ILogger
  cwd: string
  newId: IdGenerator.NewId
  requireModules: string[]
  requirePaths: string[]
  importPaths: string[]
  loaders: string[]
}): Promise<SupportCodeLibraryWithErrors> {
  supportCodeLibraryBuilder.reset(cwd, newId, {
    requireModules,
    requirePaths,
    importPaths,
    loaders,
  })

  const errors: Error[] = []

  for (const path of requireModules) {
    logger.debug(`Attempting to require code from "${path}"`)
    try {
      tryRequire(path)
    } catch (error) {
      logger.warn(`Failed to load support code from "${path}": ${error.message}`)
      errors.push(error)
    }
  }
  for (const path of requirePaths) {
    logger.debug(`Attempting to require code from "${path}"`)
    try {
      tryRequire(path)
    } catch (error) {
      logger.warn(`Failed to load support code from "${path}": ${error.message}`)
      errors.push(error)
    }
  }

  for (const specifier of loaders) {
    logger.debug(`Attempting to register loader "${specifier}"`)
    try {
      register(specifier, pathToFileURL('./'))
    } catch (error) {
      logger.warn(`Failed to register loader "${specifier}": ${error.message}`)
      errors.push(error)
    }
  }

  for (const path of importPaths) {
    logger.debug(`Attempting to import code from "${path}"`)
    try {
      await import(pathToFileURL(path).toString())
    } catch (error) {
      logger.warn(`Failed to load support code from "${path}": ${error.message}`)
      errors.push(error)
    }
  }

  const library = supportCodeLibraryBuilder.finalize() as SupportCodeLibraryWithErrors
  if (errors.length > 0) {
    library.supportCodeErrors = errors
  }
  return library
}
