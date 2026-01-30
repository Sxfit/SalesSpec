#!/usr/bin/env bash
# 监听 backend/src 变更后执行 mvn compile，配合 DevTools 实现改完即编译、应用自动重启。
# 依赖: fswatch (macOS: brew install fswatch)

set -e
BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$BACKEND_DIR"

if ! command -v fswatch &>/dev/null; then
  echo "未找到 fswatch。请安装: brew install fswatch"
  echo "或使用 Python 版: python watch-compile.py"
  exit 1
fi

echo "监听 $BACKEND_DIR/src，变更后将执行 mvn compile（配合 DevTools 自动重启）"
echo "按 Ctrl+C 退出"
echo "---"
fswatch -o -r -l 0.5 src | while read -r _; do
  echo "[$(date '+%H:%M:%S')] 检测到变更，执行 mvn compile ..."
  mvn compile -q && echo "[$(date '+%H:%M:%S')] 编译完成，DevTools 将自动重启" || echo "[$(date '+%H:%M:%S')] 编译失败"
done
