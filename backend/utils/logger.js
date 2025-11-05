const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logLevels = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

const currentLogLevel = logLevels[process.env.LOG_LEVEL?.toUpperCase()] || logLevels.INFO;

const formatMessage = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...meta
  };
  return JSON.stringify(logEntry);
};

const writeToFile = (message) => {
  if (process.env.LOG_FILE) {
    const logFile = path.join(__dirname, '../', process.env.LOG_FILE);
    fs.appendFileSync(logFile, message + '\n');
  }
};

const logger = {
  error: (message, meta = {}) => {
    if (currentLogLevel >= logLevels.ERROR) {
      const formattedMessage = formatMessage('ERROR', message, meta);
      console.error(formattedMessage);
      writeToFile(formattedMessage);
    }
  },

  warn: (message, meta = {}) => {
    if (currentLogLevel >= logLevels.WARN) {
      const formattedMessage = formatMessage('WARN', message, meta);
      console.warn(formattedMessage);
      writeToFile(formattedMessage);
    }
  },

  info: (message, meta = {}) => {
    if (currentLogLevel >= logLevels.INFO) {
      const formattedMessage = formatMessage('INFO', message, meta);
      console.log(formattedMessage);
      writeToFile(formattedMessage);
    }
  },

  debug: (message, meta = {}) => {
    if (currentLogLevel >= logLevels.DEBUG) {
      const formattedMessage = formatMessage('DEBUG', message, meta);
      console.log(formattedMessage);
      writeToFile(formattedMessage);
    }
  }
};

module.exports = logger;