import Docker from 'dockerode';
import { BaseAttack } from './BaseAttack';
import { NetworkDelayConfig, NetworkPacketLossConfig } from '../types/attackJob';

export type NetworkAttackConfig = NetworkDelayConfig | NetworkPacketLossConfig;

export abstract class BaseNetworkAttack<T extends NetworkAttackConfig> extends BaseAttack<T> {
    // image with network utils preconfigured
    // the clasic alpine had consistency problems
    protected readonly ATTACK_IMAGE = 'nicolaka/netshoot';
    protected saboteurContainer: Docker.Container | null = null;
    protected statsBuffer: string[] = [];

    abstract getTrafficControlCommand(device: string, duration: number): string;
    protected async measureBaseline(targetIp: string): Promise<string> {
        return 'N/A';
    }

    protected abstract monitorOneIteration(targetIp: string, baseline: string): Promise<void>;

    protected abstract generateReport(targetIp: string, baseline: string): string;

    async execute(): Promise<void> {
        this.isRunning = true;
        this.statsBuffer = [];
        this.saboteurContainer = null;

        const duration = this.config.duration || 30;
        const device = this.config.interface || 'eth0';

        const targetContainer = await this.getContainer();
        const targetId = targetContainer.id;
        const targetInspect = await targetContainer.inspect();
        const networks = targetInspect.NetworkSettings.Networks;
        const firstNetworkKey = Object.keys(networks)[0];
        const targetIp = networks[firstNetworkKey]?.Gateway;

        if (!targetIp) {
            await this.logWarn(`could not determine network gateway => monitoring might be limited`);
        }

        let baseline = 'N/A';
        if (targetIp) {
            baseline = await this.measureBaseline(targetIp);
        }

        await this.logInfo(`preparing network attack on '${this.targetName}' for ${duration}s`);

        try {
            await this.ensureImageExists(this.ATTACK_IMAGE);

            const shellCommand = this.getTrafficControlCommand(device, duration);

            this.saboteurContainer = await this.createContainer(
                this.ATTACK_IMAGE,
                ['/bin/sh', '-c', shellCommand],
                {
                    AutoRemove: false,
                    NetworkMode: `container:${targetId}`,
                    CapAdd: ['NET_ADMIN']
                },
            );

            await this.saboteurContainer.start();
            const shortId = this.saboteurContainer.id.substring(0, 12);
            await this.logStart(`network attack started (Sidecar ID: ${shortId})`);

            if (targetIp) {
                await this.runMonitoringLoop(duration, 2000, async () => {
                    await this.monitorOneIteration(targetIp, baseline);
                });
            }

            try {
                if (this.saboteurContainer) {
                    await this.saboteurContainer.wait();
                }

                if (this.isRunning) {
                    const report = this.generateReport(targetIp || 'N/A', baseline);
                    await this.logSuccess(`attack finished naturally.\n\n${report}`);
                }
            } catch (waitError: any) {
                if (this.isRunning) throw waitError;
            }

        } catch (error: any) {
            if (this.isRunning) {
                await this.handleError(error, device);
            }
        } finally {
            this.isRunning = false;
            await this.safeRemoveContainer(this.saboteurContainer);
            this.saboteurContainer = null;
        }
    }

    async stop(): Promise<void> {
        this.isRunning = false;
        await this.logWarn('[STOP] Stopping network attack...');

        await this.safeRemoveContainer(this.saboteurContainer);
        this.saboteurContainer = null;

        const device = this.config.interface || 'eth0';
        try {
            const targetContainer = await this.getContainer();
            const cleanupCmd = `apk add --no-cache iproute2 && tc qdisc del dev ${device} root netem`;

            const cleaner = await this.docker.createContainer({
                Image: 'alpine:latest',
                Cmd: ['/bin/sh', '-c', cleanupCmd],
                HostConfig: {
                    AutoRemove: true,
                    NetworkMode: `container:${targetContainer.id}`,
                    CapAdd: ['NET_ADMIN']
                }
            });

            await cleaner.start();
            await cleaner.wait();

            const report = this.generateReport("Partial Data", "N/A");
            await this.logSuccess(`[STOP] Stopped & Cleaned up. Stats:\n${report}`);

        } catch (error: any) {
            // ignore
        }
    }

    protected async handleError(error: any, device: string) {
        if (error.message && error.message.includes('File exists')) {
            await this.logError(
                `conflict: target '${this.targetName}' already has a traffic control rule on ${device}. `);
        } else {
            await this.logError(`network attack failed: ${error.message}`);
        }
    }

    protected async runCommandInSaboteur(cmd: string[]): Promise<string> {
        if (!this.saboteurContainer) {
            throw new Error("Saboteur container is not running.");
        }

        const exec = await this.saboteurContainer.exec({
            Cmd: cmd,
            AttachStdout: true,
            AttachStderr: true
        });

        const stream = await exec.start({ Detach: false, Tty: false }) as any;

        return new Promise((resolve, reject) => {
            let output = '';
            stream.on('data', (chunk: any) => {
                const text = chunk.toString('utf-8');
                output += text;
            });

            stream.on('end', () => {
                resolve(output.trim());
            });

            stream.on('error', (err: any) => {
                reject(err);
            });
        });
    }
}
