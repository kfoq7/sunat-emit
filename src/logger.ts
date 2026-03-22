/**
 * Sistema de logging para el módulo de facturación
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LoggerConfig {
  level: LogLevel;
  prefix?: string;
  enableColors?: boolean;
  enableTimestamp?: boolean;
}

export class Logger {
  private config: Required<LoggerConfig>;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: config.level ?? LogLevel.INFO,
      prefix: config.prefix ?? '[NubeFact]',
      enableColors: config.enableColors ?? true,
      enableTimestamp: config.enableTimestamp ?? true,
    };
  }

  private formatMessage(level: string, message: string, data?: any): string {
    const parts: string[] = [];

    if (this.config.enableTimestamp) {
      parts.push(`[${new Date().toISOString()}]`);
    }

    parts.push(this.config.prefix);
    parts.push(`[${level}]`);
    parts.push(message);

    let formatted = parts.join(' ');

    if (data !== undefined) {
      formatted += '\n' + JSON.stringify(data, null, 2);
    }

    return formatted;
  }

  private getColor(level: LogLevel): string {
    if (!this.config.enableColors) return '';

    switch (level) {
      case LogLevel.DEBUG:
        return '\x1b[36m'; // Cyan
      case LogLevel.INFO:
        return '\x1b[32m'; // Green
      case LogLevel.WARN:
        return '\x1b[33m'; // Yellow
      case LogLevel.ERROR:
        return '\x1b[31m'; // Red
      default:
        return '\x1b[0m'; // Reset
    }
  }

  private resetColor(): string {
    return this.config.enableColors ? '\x1b[0m' : '';
  }

  debug(message: string, data?: any): void {
    if (this.config.level <= LogLevel.DEBUG) {
      const color = this.getColor(LogLevel.DEBUG);
      console.log(
        color + this.formatMessage('DEBUG', message, data) + this.resetColor()
      );
    }
  }

  info(message: string, data?: any): void {
    if (this.config.level <= LogLevel.INFO) {
      const color = this.getColor(LogLevel.INFO);
      console.log(
        color + this.formatMessage('INFO', message, data) + this.resetColor()
      );
    }
  }

  warn(message: string, data?: any): void {
    if (this.config.level <= LogLevel.WARN) {
      const color = this.getColor(LogLevel.WARN);
      console.warn(
        color + this.formatMessage('WARN', message, data) + this.resetColor()
      );
    }
  }

  error(message: string, error?: any): void {
    if (this.config.level <= LogLevel.ERROR) {
      const color = this.getColor(LogLevel.ERROR);
      const errorData = error instanceof Error
        ? { message: error.message, stack: error.stack }
        : error;
      console.error(
        color + this.formatMessage('ERROR', message, errorData) + this.resetColor()
      );
    }
  }

  setLevel(level: LogLevel): void {
    this.config.level = level;
  }
}

// Instancia global del logger
export const logger = new Logger({
  level: process.env.LOG_LEVEL ? parseInt(process.env.LOG_LEVEL) : LogLevel.INFO,
  enableColors: process.env.NODE_ENV !== 'production',
  enableTimestamp: true,
});
