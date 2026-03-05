import { sendLogToBackend, LogPayload } from './api';

export enum LogLevel {
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    SUCCESS = 'SUCCESS',
    START = 'START'
}

export class Logger {
    private static async dispatch(jobId: string, message: string, level: LogLevel) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [JOB-${jobId}] [${level}] ${message}`);

        try {
            const payload: LogPayload = {
                jobId,
                level,
                message,
                timestamp
            };
            await sendLogToBackend(payload);
        } catch (error) {
            console.error(`[LOGGER FAIL] Could not send log to backend.`);
        }
    }

    static async start(jobId: string, message: string) {
        await this.dispatch(jobId, message, LogLevel.START);
    }

    static async info(jobId: string, message: string) {
        await this.dispatch(jobId, message, LogLevel.INFO);
    }

    static async warn(jobId: string, message: string) {
        await this.dispatch(jobId, message, LogLevel.WARN);
    }

    static async error(jobId: string, message: string) {
        await this.dispatch(jobId, message, LogLevel.ERROR);
    }

    static async success(jobId: string, message: string) {
        await this.dispatch(jobId, message, LogLevel.SUCCESS);
    }
}
