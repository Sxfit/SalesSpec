#!/usr/bin/env python3
"""
监听 backend/src 变更后执行 mvn compile，配合 DevTools 实现改完即编译、应用自动重启。
依赖: pip install watchdog
"""
import os
import subprocess
import sys
import threading
import time

try:
    from watchdog.observers import Observer
    from watchdog.events import FileSystemEventHandler
except ImportError:
    print("未安装 watchdog。请运行: pip install watchdog")
    print("或使用 Shell 版: ./watch-compile.sh (需 brew install fswatch)")
    sys.exit(1)


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEBOUNCE_SEC = 0.5
timer = None
timer_lock = threading.Lock()


def run_compile():
    print(f"[{time.strftime('%H:%M:%S')}] 检测到变更，执行 mvn compile ...")
    try:
        subprocess.run(
            ["mvn", "compile", "-q"],
            cwd=SCRIPT_DIR,
            check=True,
        )
        print(f"[{time.strftime('%H:%M:%S')}] 编译完成，DevTools 将自动重启")
    except subprocess.CalledProcessError:
        print(f"[{time.strftime('%H:%M:%S')}] 编译失败")


def schedule_compile():
    global timer
    with timer_lock:
        if timer is not None:
            timer.cancel()
        timer = threading.Timer(DEBOUNCE_SEC, run_compile)
        timer.start()


class CompileHandler(FileSystemEventHandler):
    def on_modified(self, event):
        if event.is_directory:
            return
        path = event.src_path
        if path.endswith(".java") or path.endswith(".xml") or path.endswith(".yml") or path.endswith(".yaml") or path.endswith(".properties"):
            schedule_compile()

    def on_created(self, event):
        if event.is_directory:
            return
        path = event.src_path
        if path.endswith(".java") or path.endswith(".xml"):
            schedule_compile()


def main():
    src_dir = os.path.join(SCRIPT_DIR, "src")
    if not os.path.isdir(src_dir):
        print(f"错误: 未找到目录 {src_dir}")
        sys.exit(1)
    print(f"监听 {src_dir}，变更后将执行 mvn compile（配合 DevTools 自动重启）")
    print("按 Ctrl+C 退出")
    print("---")
    observer = Observer()
    observer.schedule(CompileHandler(), src_dir, recursive=True)
    observer.start()
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
    observer.join()


if __name__ == "__main__":
    main()
