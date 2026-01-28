#!/bin/bash

# Detox iOS Framework 构建脚本
# 用于从源码构建 Detox iOS framework

set -e

DETOX_VERSION="20.46.1"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DETOX_DIR="${PROJECT_ROOT}/node_modules/detox"
TEMP_DIR="/tmp/detox-ios-src-${DETOX_VERSION}"

echo "🔨 开始构建 Detox iOS Framework..."
echo "版本: ${DETOX_VERSION}"
echo "项目根目录: ${PROJECT_ROOT}"

# 检查 Xcode
if ! command -v xcodebuild &> /dev/null; then
    echo "❌ 错误: 未找到 Xcode，请先安装 Xcode"
    exit 1
fi

echo "✅ Xcode 已安装: $(xcodebuild -version | head -1)"

# 清理旧的缓存
echo ""
echo "🧹 清理旧的 framework 缓存..."
rm -rf "${HOME}/Library/Detox/ios/framework"
rm -rf "${TEMP_DIR}"

# 检查是否已有 iOS 源码
if [ -d "${DETOX_DIR}/ios" ]; then
    echo "✅ 发现 iOS 源码目录，直接构建..."
    cd "${DETOX_DIR}"
    bash scripts/build_local_framework.ios.sh
    echo "✅ Framework 构建完成！"
    exit 0
fi

# 从 GitHub 克隆源码
echo ""
echo "📥 从 GitHub 克隆 Detox 源码..."
echo "这可能需要一些时间，请耐心等待..."

# 尝试使用 tag（不带 v 前缀）
if git clone --depth 1 --branch "${DETOX_VERSION}" https://github.com/wix/Detox.git "${TEMP_DIR}" 2>&1; then
    echo "✅ 源码克隆成功"
else
    echo "❌ 克隆失败，尝试使用带 v 前缀的 tag..."
    # 如果失败，尝试使用带 v 前缀的 tag
    if git clone --depth 1 --branch "v${DETOX_VERSION}" https://github.com/wix/Detox.git "${TEMP_DIR}" 2>&1; then
        echo "✅ 源码克隆成功（使用 v 前缀）"
    else
        echo "❌ 克隆失败，可能的原因："
        echo "   1. 网络连接问题"
        echo "   2. GitHub 访问受限"
        echo ""
        echo "💡 建议："
        echo "   1. 使用 VPN 或代理"
        echo "   2. 手动下载 ZIP: https://github.com/wix/Detox/archive/refs/tags/${DETOX_VERSION}.zip"
        echo "   3. 解压后复制 detox/ios 目录到 node_modules/detox/ios"
        exit 1
    fi
fi

# 初始化子模块
echo ""
echo "📦 初始化 Git 子模块..."
cd "${TEMP_DIR}"

# 修复 DetoxSync 的 SSH URL 为 HTTPS（如果存在）
if [ -f .gitmodules ]; then
    if grep -q "git@github.com:wix-incubator/DetoxSync.git" .gitmodules; then
        echo "🔧 修复 DetoxSync 子模块 URL（SSH -> HTTPS）..."
        sed -i '' 's|git@github.com:wix-incubator/DetoxSync.git|https://github.com/wix-incubator/DetoxSync.git|g' .gitmodules
        git submodule sync 2>/dev/null || true
    fi
fi

# 初始化所有子模块
echo "📥 克隆子模块（这可能需要一些时间）..."
if ! git submodule update --init --recursive 2>&1; then
    echo "⚠️  子模块初始化遇到问题，尝试手动修复..."
    
    # 如果 DTXLoggingInfra 子模块为空，手动克隆
    if [ ! -f "${TEMP_DIR}/detox/ios/DTXLoggingInfra/DTXLogging.swift" ]; then
        echo "🔧 手动克隆 DTXLoggingInfra 子模块..."
        rm -rf "${TEMP_DIR}/detox/ios/DTXLoggingInfra"
        mkdir -p "${TEMP_DIR}/detox/ios/DTXLoggingInfra"
        cd "${TEMP_DIR}/detox/ios/DTXLoggingInfra"
        git clone https://github.com/wix/DTXLoggingInfra.git . 2>&1 || {
            echo "❌ DTXLoggingInfra 克隆失败"
            exit 1
        }
        cd "${TEMP_DIR}"
    fi
fi

# 复制 iOS 源码（从 detox/ios 复制）
echo ""
echo "📋 复制 iOS 源码到 node_modules..."
if [ -d "${TEMP_DIR}/detox/ios" ]; then
    cp -r "${TEMP_DIR}/detox/ios" "${DETOX_DIR}/"
else
    echo "❌ 错误: 未找到 ${TEMP_DIR}/detox/ios 目录"
    echo "请检查克隆的源码结构"
    exit 1
fi

# 构建 framework
echo ""
echo "🔨 开始构建 framework..."
cd "${DETOX_DIR}"
bash scripts/build_local_framework.ios.sh

# 清理临时文件
echo ""
echo "🧹 清理临时文件..."
rm -rf "${TEMP_DIR}"

echo ""
echo "✅ Detox iOS Framework 构建完成！"
echo "Framework 位置: ${HOME}/Library/Detox/ios/framework/"

