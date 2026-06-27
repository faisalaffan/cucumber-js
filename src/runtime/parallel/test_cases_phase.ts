import type { Pickle } from '@cucumber/messages'
import type { AssembledTestCase } from '../../assemble'
import type { ILogger } from '../../environment'
import type { ParallelAssignmentValidator } from '../../support_code_library_builder/types'
import type { FinishedEvent, Phase, RunTestCaseCommand } from './types'

export class TestCasesPhase implements Phase<RunTestCaseCommand> {
  private failing = false
  private idleInterventions = 0
  private headIndex = 0
  private readonly queue: Array<AssembledTestCase> = []
  private readonly running: Set<Pickle> = new Set()

  constructor(
    private readonly resolve: (success: boolean) => void,
    readonly reject: (reason: unknown) => void,
    private readonly logger: ILogger,
    private readonly canAssign: ParallelAssignmentValidator,
    assembledTestCases: ReadonlyArray<AssembledTestCase>
  ) {
    this.queue.push(...assembledTestCases)
  }

  fill(): RunTestCaseCommand | undefined {
    return this.select()
  }

  next(command: RunTestCaseCommand, event: FinishedEvent): RunTestCaseCommand | undefined {
    if (!event.success) {
      this.failing = true
    }
    this.running.delete(command.assembledTestCase.pickle)
    if (this.queue.length - this.headIndex === 0 && this.running.size === 0) {
      if (this.idleInterventions > 0) {
        this.logger.warn(
          `WARNING: All workers went idle ${this.idleInterventions} time(s). Consider revising handler passed to setParallelCanAssign.`
        )
      }
      this.resolve(!this.failing)
      return undefined
    }
    return this.select()
  }

  private select(): RunTestCaseCommand | undefined {
    if (this.queue.length - this.headIndex === 0) {
      return undefined
    }
    for (let i = this.headIndex; i < this.queue.length; i++) {
      const assembledTestCase = this.queue[i]
      if (this.canAssign(assembledTestCase.pickle, [...this.running])) {
        return this.dequeue(i, assembledTestCase)
      }
    }
    if (this.running.size === 0) {
      this.idleInterventions++
      return this.dequeue(this.headIndex, this.queue[this.headIndex])
    }
    return undefined
  }

  private dequeue(index: number, assembledTestCase: AssembledTestCase): RunTestCaseCommand {
    if (index !== this.headIndex) {
      this.queue[index] = this.queue[this.headIndex]
      this.queue[this.headIndex] = assembledTestCase
    }
    this.headIndex++
    this.running.add(assembledTestCase.pickle)
    return {
      type: 'TEST_CASE',
      assembledTestCase,
      failing: this.failing,
    }
  }
}
