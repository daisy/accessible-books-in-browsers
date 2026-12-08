import fs from 'fs-extra';
import { format } from 'logform';
import winston from 'winston';

function initLogger(logFilename?: string, level = 'info'): void {
    if (logFilename && fs.existsSync(logFilename)) {
        fs.removeSync(logFilename);
    }

    // One line per message, "level: message": colored in a terminal, plain when another program reads
    // it (the DAISY Pipeline module turns each line into a job message at its level)
    const consoleFormat = format.combine(
        ...(process.stdout?.isTTY ? [format.colorize()] : []),
        format.timestamp(),
        format.printf(info => `${info.level}: ${info.message}`)
    );

    const alignedWithTime = format.combine(
        format.timestamp(),
        format.align(),
        format.printf(info => `${info.timestamp}\n${info.level}:\n${info.message}\n`)
    );

    const consoleTransport = new winston.transports.Console({
        format: consoleFormat
    });

    const transports: winston.transport[] = logFilename
        ? [
            consoleTransport,
            new winston.transports.File({
                filename: logFilename,
                format: alignedWithTime
            })
        ]
        : [consoleTransport];

    winston.configure({
        transports,
        level
    });
}

export { initLogger };
