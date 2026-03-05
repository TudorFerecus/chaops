import { BaseNetworkAttack } from '../BaseNetworkAttack';
import { NetworkPacketLossConfig } from '../../types/attackJob';

export class NetworkPacketLossAttack extends BaseNetworkAttack<NetworkPacketLossConfig> {

  getTrafficControlCommand(device: string, duration: number): string {
    const lossPercentage = this.config.lossPercentage || 10;

    return `
        (tc qdisc del dev ${device} root || true) && \
        tc qdisc add dev ${device} root netem loss ${lossPercentage}% && \
        sleep ${duration} && \
        tc qdisc del dev ${device} root netem
      `;
  }

  protected async monitorOneIteration(targetIp: string, baseline: string): Promise<void> {
    const currentLoss = await this.measurePacketLoss(targetIp);
    const expectedLoss = this.config.lossPercentage || 10;
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];

    const line = `[${timestamp}] Loss: ${currentLoss}% (Expected: ~${expectedLoss}%)`;
    this.statsBuffer.push(line);
  }

  protected generateReport(targetIp: string, baseline: string): string {
    const expectedLoss = this.config.lossPercentage || 10;
    if (this.statsBuffer.length === 0) return "No metrics collected.";

    return [
      `--- REPORT (Target: ${targetIp}) ---`,
      `Configured Loss: ${expectedLoss}%`,
      ...this.statsBuffer
    ].join('\n');
  }

  private async measurePacketLoss(ip: string): Promise<number> {
    try {
      const output = await this.runCommandInSaboteur(['ping', '-c', '10', '-W', '1', '-i', '0.2', '-q', ip]);
      const match = output.match(/([\d.]+)%\s*packet loss/);

      if (match && match[1]) {
        return Math.round(parseFloat(match[1]));
      }
      return 0;
    } catch (error: any) {
      return 100;
    }
  }
}