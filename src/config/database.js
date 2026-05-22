const { Sequelize } = require('sequelize');
const config = require('./index');
const logger = require('./logger');

const sequelize = new Sequelize(
  config.db.name,
  config.db.user,
  config.db.password,
  {
    host: config.db.host,
    port: config.db.port,
    dialect: 'mysql',
    logging: (sql, timing) => {
      if (timing > 500) {
        logger.warn(`Slow Query (${timing}ms): ${sql}`);
      } else if (config.env === 'development') {
        logger.debug(sql);
      }
    },
    benchmark: true,
    pool: config.db.pool,
  }
);

module.exports = sequelize;
