import os from 'os';
import { BaseAttack } from '../BaseAttack';
import { CpuConfig } from '../../types/attackJob';
import Docker from 'dockerode';

export class CpuStressAttack extends BaseAttack<CpuConfig> {
  private readonly ATTACK_IMAGE = 'polinux/stress';
  private activeContainer: Docker.Container | null = null;
  private statsBuffer: string[] = [];

  async execute(): Promise<void> {
    this.isRunning = true;
    this.statsBuffer = [];

    const durationSec = this.config.duration || 30;
    const workers = this.config.workers || 1;

    const cpuPeriod = 100000;
    const cpuQuota = Math.floor(cpuPeriod * (this.config.load || 100) / 100) * workers;

    await this.logInfo(`preparing CPU stress: ${workers} workers for ${durationSec}s`);

    try {
      await this.ensureImageExists(this.ATTACK_IMAGE);

      this.activeContainer = await this.createContainer(
        this.ATTACK_IMAGE,
        ['stress', '--cpu', `${workers}`, '--timeout', `${durationSec + 2}s`],
        {
          AutoRemove: true,
          CpuPeriod: cpuPeriod,
          CpuQuota: cpuQuota
        },
      );

      await this.activeContainer.start();
      const shortId = this.activeContainer.id.substring(0, 12);

      await this.logStart(
        `cpu stress started (ID: ${shortId}). collecting metrics`
      );

      let startCpu = os.cpus();

      await this.runMonitoringLoop(durationSec, 2000, async () => {
        const endCpu = os.cpus();
        const cpuUsagePercent = this.calculateCpuUsage(startCpu, endCpu);
        startCpu = endCpu;

        const loadAvg = os.loadavg()[0].toFixed(2);
        const freeMem = (os.freemem() / 1024 / 1024).toFixed(0);
        const timestamp = new Date().toISOString().split('T')[1].split('.')[0];

        const line = `[${timestamp}] CPU: ${cpuUsagePercent}% | Load: ${loadAvg} | Mem: ${freeMem}MB Free`;
        this.statsBuffer.push(line);
      });

      try {
        if (this.activeContainer) {
          await this.activeContainer.wait();
        }

        if (this.isRunning) {
          const report = this.generateReport();
          await this.logSuccess(`attack finished. performance report:\n${report}`);
        }
      } catch (err: any) {
        if (!this.isRunning) return;

        if (err.statusCode === 404) {
          const report = this.generateReport();
          await this.logSuccess(`attack finished naturally. performance report:\n${report}`);
          return;
        }
        await this.logWarn(`container finished unexpectedly: ${err.message}`);
      }

    } catch (error: any) {
      await this.handleError(error);
    } finally {
      this.isRunning = false;
      this.activeContainer = null;
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.activeContainer) {
      await this.logWarn('[STOP_ATTACK] stop signal received. Killing container');
      await this.safeRemoveContainer(this.activeContainer);
    }

    const partialReport = this.generateReport();
    await this.logSuccess(`[STOP_ATTACK] CPU stress stopped manually. Partial stats:\n${partialReport}`);
  }

  private generateReport(): string {
    return [
      `--- HOST METRICS ---`,
      `CPU Model: ${os.cpus()[0].model}`,
      `Cores: ${os.cpus().length}`,
      ...this.statsBuffer
    ].join('\n');
  }

  private calculateCpuUsage(startCpus: os.CpuInfo[], endCpus: os.CpuInfo[]): string {
    let idleDiff = 0;
    let totalDiff = 0;

    for (let i = 0; i < startCpus.length; i++) {
      const start = startCpus[i];
      const end = endCpus[i];

      const startTotal = start.times.user + start.times.nice + start.times.sys + start.times.idle + start.times.irq;
      const endTotal = end.times.user + end.times.nice + end.times.sys + end.times.idle + end.times.irq;

      const startIdle = start.times.idle;
      const endIdle = end.times.idle;

      idleDiff += (endIdle - startIdle);
      totalDiff += (endTotal - startTotal);
    }

    if (totalDiff === 0) return '0.0';
    const usage = 100 - Math.floor((100 * idleDiff) / totalDiff);
    return usage.toFixed(1);
  }

  private async handleError(error: any) {
    if (error.statusCode === 404 && error.message.includes('no such image')) {
      await this.logError(`failed to pull image '${this.ATTACK_IMAGE}'. check internet connection.`);
    } else if (error.statusCode === 409) {
      await this.logError(`conflict: a stress container might already be running.`);
    } else {
      throw error;
    }
  }
}