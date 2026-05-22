const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const logger = require('../config/logger');

const runBackup = () => {
  const fileName = `backup-${new Date().toISOString().split('T')[0]}.sql`;
  const filePath = path.join(process.env.BACKUP_PATH || './backups', fileName);
  
  const cmd = `mysqldump -h ${process.env.DB_HOST} -u ${process.env.DB_USER} ${process.env.DB_PASSWORD ? `-p${process.env.DB_PASSWORD}` : ''} ${process.env.DB_NAME} > ${filePath}`;

  exec(cmd, (error, stdout, stderr) => {
    if (error) {
      logger.error(`Backup failed: ${error.message}`);
      return;
    }
    logger.info(`Database backup successful: ${fileName}`);
    
    // Cleanup old backups (keep last 30)
    cleanupBackups();
  });
};

const cleanupBackups = () => {
  const backupDir = process.env.BACKUP_PATH || './backups';
  fs.readdir(backupDir, (err, files) => {
    if (err) return;
    
    const sqlFiles = files.filter(f => f.endsWith('.sql')).sort();
    if (sqlFiles.length > 30) {
      const filesToDelete = sqlFiles.slice(0, sqlFiles.length - 30);
      filesToDelete.forEach(f => {
        fs.unlink(path.join(backupDir, f), err => {
          if (err) logger.error(`Failed to delete old backup ${f}: ${err.message}`);
        });
      });
    }
  });
};

module.exports = { runBackup };
