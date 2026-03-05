import { BaseAttack } from '../attacks/BaseAttack';

export class AttackRegistry {
  private static activeAttacks = new Map<string, BaseAttack<any>>();
  private static stoppingJobs = new Set<string>();

  static register(jobId: string, attack: BaseAttack<any>) {
    this.activeAttacks.set(jobId, attack);
  }

  static get(jobId: string): BaseAttack<any> | undefined {
    return this.activeAttacks.get(jobId);
  }

  static remove(jobId: string) {
    this.activeAttacks.delete(jobId);
    this.stoppingJobs.delete(jobId);
  }

  static markStopping(jobId: string) {
    console.log(`[AttackRegistry] Marking job ${jobId} as stopping.`);
    this.stoppingJobs.add(jobId);
  }

  static isStopping(jobId: string): boolean {
    return this.stoppingJobs.has(jobId);
  }

}