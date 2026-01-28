#!/bin/bash

# iOS Provisioning Profile 修复脚本
# 用于解决设备不在 provisioning profile 中的问题

set -e

echo "🔧 iOS Provisioning Profile 修复工具"
echo ""

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
  echo "❌ 错误: 请在项目根目录运行此脚本"
  exit 1
fi

echo "选择修复方案:"
echo "1. 使用模拟器运行（推荐）"
echo "2. 清理构建缓存"
echo "3. 重新安装 Pods"
echo "4. 在 Xcode 中打开项目"
echo "5. 查看连接的设备"
echo ""
read -p "请选择 (1-5): " choice

case $choice in
  1)
    echo "📱 使用模拟器运行..."
    echo "可用的模拟器:"
    xcrun simctl list devices available | grep -i "iphone" | head -10
    echo ""
    read -p "输入模拟器名称 (例如: iPhone 16 Pro): " simulator
    if [ -z "$simulator" ]; then
      simulator="iPhone 16 Pro"
    fi
    ENVFILE=.env.dev react-native run-ios --simulator="$simulator"
    ;;
  2)
    echo "🧹 清理构建缓存..."
    cd ios
    rm -rf build
    rm -rf ~/Library/Developer/Xcode/DerivedData/*
    echo "✅ 构建缓存已清理"
    cd ..
    ;;
  3)
    echo "📦 重新安装 Pods..."
    cd ios
    pod deintegrate
    pod install
    echo "✅ Pods 已重新安装"
    cd ..
    ;;
  4)
    echo "🔨 在 Xcode 中打开项目..."
    open ios/Sales.xcworkspace
    echo "✅ Xcode 已打开，请在 Xcode 中:"
    echo "   1. 选择项目 > Target > Signing & Capabilities"
    echo "   2. 确保 'Automatically manage signing' 已勾选"
    echo "   3. 选择正确的 Team"
    echo "   4. 连接设备并信任开发者"
    ;;
  5)
    echo "📱 连接的设备列表:"
    xcrun xctrace list devices
    echo ""
    echo "💡 提示: 如果设备未列出，请:"
    echo "   1. 用 USB 连接设备到 Mac"
    echo "   2. 在设备上信任此电脑"
    echo "   3. 在设备上: 设置 > 通用 > VPN与设备管理 > 信任开发者"
    ;;
  *)
    echo "❌ 无效的选择"
    exit 1
    ;;
esac

echo ""
echo "✅ 完成！"

