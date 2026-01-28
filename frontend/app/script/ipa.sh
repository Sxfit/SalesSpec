#!/bin/bash

# iOS IPA 构建脚本
# 用途: 构建 React Native iOS 应用的 IPA 文件
# 使用方法: ./script/ipa.sh [环境] [配置]
# 示例: ./script/ipa.sh dev Release

set -e  # 遇到错误立即退出
set -o pipefail  # 管道命令失败时也退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 获取脚本所在目录的绝对路径
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# 切换到项目根目录
cd "$PROJECT_ROOT"

log_info "项目根目录: $PROJECT_ROOT"

# 参数处理
ENV=${1:-dev}
CONFIGURATION=${2:-Release}
SCHEME="Sales"
WORKSPACE="ios/Sales.xcworkspace"

# 检查必要的工具
check_command() {
    if ! command -v "$1" &> /dev/null; then
        log_error "$1 未安装，请先安装"
        exit 1
    fi
}

log_info "检查必要的工具..."
check_command "node"
check_command "react-native"
check_command "xcodebuild"

# 检查工作空间是否存在
if [ ! -d "$WORKSPACE" ]; then
    log_error "工作空间不存在: $WORKSPACE"
    log_info "请先运行: cd ios && pod install"
    exit 1
fi

# 设置环境变量文件
ENV_FILE=".env.$ENV"
if [ ! -f "$ENV_FILE" ]; then
    log_warn "环境文件不存在: $ENV_FILE，使用默认配置"
    ENV_FILE=".env.dev"
fi

log_info "使用环境文件: $ENV_FILE"
export ENVFILE="$ENV_FILE"

# 创建必要的目录
BUNDLE_DIR="ios/bundle"
BUILD_DIR="build"
ARCHIVE_DIR="$BUILD_DIR/Sales.xcarchive"
EXPORT_DIR="$BUILD_DIR/Sales.ipa"

log_info "创建必要的目录..."
mkdir -p "$BUNDLE_DIR"
mkdir -p "$BUILD_DIR"

# 清理旧的构建产物
log_info "清理旧的构建产物..."
rm -rf "$BUNDLE_DIR"/*
rm -rf "$ARCHIVE_DIR"
rm -rf "$EXPORT_DIR"

# 步骤 1: 打包 React Native Bundle
log_info "步骤 1/3: 打包 React Native Bundle..."
if react-native bundle \
    --entry-file index.js \
    --platform ios \
    --dev false \
    --bundle-output "$BUNDLE_DIR/index.jsbundle" \
    --assets-dest "$BUNDLE_DIR" \
    --reset-cache; then
    log_info "Bundle 打包成功"
else
    log_error "Bundle 打包失败"
    exit 1
fi

# 步骤 2: 清理并归档
log_info "步骤 2/3: 清理并归档..."
cd ios

# 先清理
log_info "清理项目..."
if xcodebuild clean \
    -workspace "$(basename "$WORKSPACE")" \
    -scheme "$SCHEME" \
    -configuration "$CONFIGURATION"; then
    log_info "清理成功"
else
    log_warn "清理失败，继续执行归档..."
fi

# 再归档
log_info "开始归档..."
if xcodebuild archive \
    -workspace "$(basename "$WORKSPACE")" \
    -scheme "$SCHEME" \
    -configuration "$CONFIGURATION" \
    -archivePath "../$ARCHIVE_DIR" \
    -allowProvisioningUpdates; then
    log_info "归档成功: $ARCHIVE_DIR"
else
    log_error "归档失败"
    cd ..
    exit 1
fi

cd ..

# 步骤 3: 导出 IPA
log_info "步骤 3/3: 导出 IPA..."

# 检查 exportOptions.plist 是否存在
EXPORT_OPTIONS_PLIST="ios/exportOptions.plist"
if [ ! -f "$EXPORT_OPTIONS_PLIST" ]; then
    log_warn "exportOptions.plist 不存在，创建默认配置..."
    cat > "$EXPORT_OPTIONS_PLIST" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>method</key>
    <string>development</string>
    <key>teamID</key>
    <string>YOUR_TEAM_ID</string>
    <key>compileBitcode</key>
    <false/>
    <key>uploadSymbols</key>
    <false/>
    <key>uploadDebugSymbols</key>
    <false/>
</dict>
</plist>
EOF
    log_warn "请编辑 $EXPORT_OPTIONS_PLIST 并设置正确的 teamID 和 method"
fi

if xcodebuild -exportArchive \
    -archivePath "$ARCHIVE_DIR" \
    -exportPath "$EXPORT_DIR" \
    -exportOptionsPlist "$EXPORT_OPTIONS_PLIST" \
    -allowProvisioningUpdates; then
    log_info "IPA 导出成功: $EXPORT_DIR"
else
    log_error "IPA 导出失败"
    exit 1
fi

# 查找生成的 IPA 文件
IPA_FILE=$(find "$EXPORT_DIR" -name "*.ipa" | head -n 1)
if [ -n "$IPA_FILE" ]; then
    IPA_SIZE=$(du -h "$IPA_FILE" | cut -f1)
    log_info "IPA 文件: $IPA_FILE"
    log_info "文件大小: $IPA_SIZE"
    log_info "${GREEN}构建完成！${NC}"
else
    log_warn "未找到 IPA 文件，请检查导出目录: $EXPORT_DIR"
fi