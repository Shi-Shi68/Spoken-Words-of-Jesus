const base = require('./app.json').expo;

module.exports = {
  ...base,
  extra: {
    ...(base.extra || {}),
    eas: {
      projectId: '98177845-876e-49c6-9f4a-bf5615cea74d'
    }
  }
};
