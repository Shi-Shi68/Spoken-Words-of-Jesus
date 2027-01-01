const base = require('./app.json').expo;

module.exports = {
  ...base,
  extra: {
    ...(base.extra || {}),
    eas: {
      projectId: process.env.EAS_PROJECT_ID || undefined
    }
  }
};
