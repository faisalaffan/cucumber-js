import type { EventEmitter } from 'node:events'
import { type Envelope, type IdGenerator } from '@cucumber/messages'
import type { AssembledTestCase } from '../../assemble'
import type StepDefinitionSnippetBuilder from '../../formatter/step_definition_snippet_builder'
import type { SupportCodeLibrary } from '../../support_code_library_builder/types'
import type { RuntimeOptions } from '../index'
import type { RuntimeAdapter } from '../types'
import { Worker } from '../worker'
import { timestamp } from '../stopwatch'

/**
 * A simple adapter that executes all work in serial on the main thread
 */
export class InProcessAdapter implements RuntimeAdapter {
  private readonly worker: Worker
  private readonly eventBroadcaster: EventEmitter
  private readonly newId: IdGenerator.NewId

  constructor(
    testRunStartedId: string,
    eventBroadcaster: EventEmitter,
    newId: IdGenerator.NewId,
    options: RuntimeOptions,
    supportCodeLibrary: SupportCodeLibrary,
    snippetBuilder: StepDefinitionSnippetBuilder
  ) {
    this.eventBroadcaster = eventBroadcaster
    this.newId = newId
    this.worker = new Worker(
      testRunStartedId,
      undefined,
      eventBroadcaster,
      newId,
      options,
      supportCodeLibrary,
      snippetBuilder
    )
  }

  async setup() {
    // no-op for serial runtime
  }

  async teardown() {
    // no-op for serial runtime
  }

  async runBeforeAllHooks() {
    return await this.worker.runBeforeAllHooks()
  }

  async runTestCases(assembledTestCases: ReadonlyArray<AssembledTestCase>) {
    let failing = false
    for (const item of assembledTestCases) {
      try {
        if (!(await this.worker.runTestCase(item, failing))) {
          failing = true
        }
      } catch (err) {
        failing = true
        const testCaseStartedId = this.newId()
        this.eventBroadcaster.emit('envelope', {
          testCaseStarted: {
            attempt: 0,
            testCaseId: item.testCase.id,
            id: testCaseStartedId,
            timestamp: timestamp(),
          },
        } satisfies Envelope)
        this.eventBroadcaster.emit('envelope', {
          testCaseFinished: {
            testCaseStartedId,
            timestamp: timestamp(),
            willBeRetried: false,
          },
        } satisfies Envelope)
      }
    }
    return !failing
  }

  async runAfterAllHooks() {
    return await this.worker.runAfterAllHooks()
  }
}
