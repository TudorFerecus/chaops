import { BaseAttack } from '../BaseAttack';
import { KillConfig } from '../../types/attackJob';

export class KillAttack extends BaseAttack<KillConfig> {
  async execute(): Promise<void> {
    this.isRunning = true;
    const signal = this.config.signal || 'SIGKILL';

    try {
      const container = await this.getContainer();
      const info = await container.inspect();

      if (!info.State.Running) {
        await this.logWarn(`target '${this.targetName}' is already stopped. No action needed.`);
        return;
      }

      await this.logStart(`sending ${signal} to container ${this.targetName}`);

      if (this.isRunning) {
        await container.kill({ signal });
        await this.verifyKill(container);
      }

    } catch (error: any) {
      if (error.statusCode === 404) {
        await this.logWarn(`container ${this.targetName} vanished before attack could start.`);
      } else if (error.statusCode === 409) {
        await this.logWarn(`conflict: container ${this.targetName} is not running or stuck.`);
      } else {
        throw error;
      }
    } finally {
      this.isRunning = false;
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    await this.logWarn(`[STOP_ATTACK] stop signal received. Kill attack is usually instantaneous.`);
  }

  private async verifyKill(container: any) {
    await new Promise(r => setTimeout(r, 500));

    try {
      const data = await container.inspect();
      if (!data.State.Running) {
        await this.logSuccess(`container killed successfully.`);
      } else {
        await this.logError(`container is still running! It ignored the ${this.config.signal} signal.`);
      }
    } catch (e: any) {
      if (e.statusCode === 404) {
        await this.logSuccess(`container killed and removed.`);
      } else {
        await this.logWarn(`could not verify kill: ${e.message}`);
      }
    }
  }
}