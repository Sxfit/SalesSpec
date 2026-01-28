const pkg = require('../../package.json');

module.exports = {
  NODE_VERSION: 22,
  SHELL_FILE: 'deploy/test/command.sh',
  ENV_TIP: '测试环境',
  JENKINS_JOB_NAME: `${pkg.name}-test`,
  // 构建成功之后，企业微信通知人
  NOTICE_USERS: [
    'SXF5345', //
  ],
};
