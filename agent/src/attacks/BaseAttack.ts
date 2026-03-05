import Docker from 'dockerode';
import { Logger } from '../services/logger';
import { AttackConfiguration } from '../types/attackJob';

export abstract class BaseAttack<T extends AttackConfiguration> {
  protected docker: Docker;

  constructor(
    protected jobId: string,
    protected targetName: string,
    protected config: T,
    dockerSocketPath: string
  ) {
    this.docker = new Docker({ socketPath: dockerSocketPath });
  }

  protected isRunning: boolean = false;

  abstract execute(): Promise<void>;

  abstract stop(): Promise<void>;

  protected async safeRemoveContainer(container: Docker.Container | null): Promise<void> {
    if (!container) return;
    try {
      await container.remove({ force: true });
    } catch (e: any) {
      if (e.statusCode !== 404 && e.statusCode !== 409) {
        await this.logWarn(`[BaseAttack] Error removing container: ${e.message}`);
      }
    }
  }

  protected async sleep(ms: number): Promise<void> {
    const step = 100;
    const steps = ms / step;
    for (let i = 0; i < steps; i++) {
      if (!this.isRunning) return;
      await new Promise(r => setTimeout(r, step));
    }
  }

  protected async runMonitoringLoop(
    durationSec: number,
    intervalMs: number,
    monitorFn: () => Promise<string | void>
  ): Promise<void> {
    const endTime = Date.now() + (durationSec * 1000) + 2000;

    while (this.isRunning && Date.now() < endTime) {
      await this.sleep(intervalMs);
      if (!this.isRunning) break;

      try {
        await monitorFn();
      } catch (error: any) {
        // ignore
      }
    }
  }

  protected async createContainer(image: string, cmd: string[], hostConfig: Docker.HostConfig): Promise<Docker.Container> {
    return this.docker.createContainer({
      Image: image,
      Cmd: cmd,
      Labels: {
        'com.agent.is-saboteur': 'true'
      },
      HostConfig: hostConfig,
    });
  }

  protected async getContainer(): Promise<Docker.Container> {
    const containers = await this.docker.listContainers();

    const targetInfo = containers.find(c => c.Names.some(n => n.includes(this.targetName)));

    if (!targetInfo) {
      throw new Error(`Target container '${this.targetName}' not found on this host.`);
    }

    return this.docker.getContainer(targetInfo.Id);
  }

  protected async ensureImageExists(attackImage: string): Promise<void> {
    try {
      const image = this.docker.getImage(attackImage);
      await image.inspect();
    } catch (error: any) {
      if (error.statusCode === 404) {
        await this.logInfo(`image '${attackImage}' not found locally. pulling`);
        await this.pullImage(attackImage);
      } else {
        throw error;
      }
    }
  }

  protected async pullImage(attackImage: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.docker.pull(attackImage, (err: any, stream: any) => {
        if (err) return reject(err);
        this.docker.modem.followProgress(
          stream,
          (finishErr: any, output: any) => {
            if (finishErr) return reject(finishErr);
            resolve();
          },
        );
      });
    });
  }

  protected async logStart(message: string) {
    await Logger.start(this.jobId, message);
  }

  protected async logInfo(message: string) {
    await Logger.info(this.jobId, message);
  }

  protected async logWarn(message: string) {
    await Logger.warn(this.jobId, message);
  }

  protected async logError(message: string) {
    await Logger.error(this.jobId, message);
  }

  protected async logSuccess(message: string) {
    await Logger.success(this.jobId, message);
  }
}