const pkg = require('../../package.json');

module.exports = {
  NODE_VERSION: 22,
  SHELL_FILE: 'deploy/dev/command.sh',
  ENV_TIP: '开发环境',
  JENKINS_JOB_NAME: `${pkg.name}-dev`,
  // 构建成功之后，企业微信通知人
  NOTICE_USERS: [
    'SXF5345', // 李东生
    'SXF7809', // 陈立志
  ],
};
