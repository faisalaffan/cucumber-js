import type { ILogger } from '../environment'
import type { IConfiguration } from './types'

export function validateConfiguration(configuration: IConfiguration, logger: ILogger): void {
  if (configuration.requireModule.length && !configuration.require.length) {
    logger.warn(
      'Use of `require-module` option normally means you should specify your support code paths with `require`; see https://github.com/cucumber/cucumber-js/blob/main/docs/configuration.md#finding-your-code'
    )
  }
  if (configuration.loader.length && !configuration.import.length) {
    logger.warn(
      'Use of `loader` option normally means you should specify your support code paths with `import`; see https://github.com/cucumber/cucumber-js/blob/main/docs/configuration.md#finding-your-code'
    )
  }
  if (configuration.formatOptions.colorsEnabled !== undefined && !('FORCE_COLOR' in process.env)) {
    const value = configuration.formatOptions.colorsEnabled ? '1' : '0'
    logger.warn(
      `The 'colorsEnabled' format option is deprecated and will be removed in a future major version. ` +
        `Setting FORCE_COLOR=${value} based on the provided value. ` +
        `Use the FORCE_COLOR environment variable directly instead; ` +
        `see https://github.com/cucumber/cucumber-js/blob/main/docs/deprecations.md`
    )
  }
  if (configuration.retryTagFilter && !configuration.retry) {
    throw new Error('a positive `retry` count must be specified when setting `retryTagFilter`')
  }
  if (configuration.shard) {
    if (!/^\d+\/\d+$/.test(configuration.shard)) {
      throw new Error('the shard option must be in the format <index>/<total> (e.g. 1/3)')
    }
    const [index, total] = configuration.shard.split('/').map(Number)
    if (index < 1) {
      throw new Error('shard index must be at least 1')
    }
    if (total < 1) {
      throw new Error('shard total must be at least 1')
    }
    if (index > total) {
      throw new Error(`shard index (${index}) cannot be greater than total (${total})`)
    }
  }
}
