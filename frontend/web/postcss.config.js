import fs from 'fs';
import path from 'path';

const appDirectory = fs.realpathSync(process.cwd());
const resolveApp = (relativePath) => path.resolve(appDirectory, relativePath);

export default {
  plugins: {
    '@ts-max/postcss-add-root-selector': {
      include: [pathToRegex(resolveApp('src'))],
      exclude: [pathToRegex(resolveApp('src/theme.module.less'))],
      rootSelector: "body[data-id='root']",
    },
  },
};

function pathToRegex(dir) {
  const unixStylePath = path.posix.normalize(dir);
  const escapedStr = unixStylePath.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
  // '^' asserts position at start of a line.
  return new RegExp('^' + escapedStr, 'i');
}
