#!/bin/bash

# iOS 真机 Provisioning Profile 修复脚本

set -e

echo "🔧 iOS 真机 Provisioning Profile 修复工具"
echo ""

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
  echo "❌ 错误: 请在项目根目录运行此脚本"
  exit 1
fi

echo "正在检查连接的设备..."
DEVICE_INFO=$(xcrun xctrace list devices 2>&1 | grep -A 2 "cip\|00008110" || echo "")

if [ -z "$DEVICE_INFO" ]; then
  echo "❌ 未找到设备 'cip'"
  echo ""
  echo "请确保："
  echo "1. 用 USB 连接设备到 Mac"
  echo "2. 在设备上信任此电脑"
  echo "3. 在设备上: 设置 > 通用 > VPN与设备管理 > 信任开发者"
  echo ""
  echo "当前连接的设备列表："
  xcrun xctrace list devices
  exit 1
fi

echo "✅ 找到设备"
echo "$DEVICE_INFO"
echo ""

echo "选择修复方案:"
echo "1. 在 Xcode 中打开项目并自动修复（推荐）"
echo "2. 查看设备 UDID"
echo "3. 清理构建缓存"
echo ""
read -p "请选择 (1-3): " choice

case $choice in
  1)
    echo "🔨 在 Xcode 中打开项目..."
    open ios/Sales.xcworkspace
    
    echo ""
    echo "✅ Xcode 已打开，请按照以下步骤操作："
    echo ""
    echo "📋 修复步骤："
    echo "1. 在左侧导航栏选择 'Sales' 项目（蓝色图标）"
    echo "2. 选择 'Sales' target"
    echo "3. 切换到 'Signing & Capabilities' 标签"
    echo "4. 确保 'Automatically manage signing' 已勾选"
    echo "5. 选择正确的 'Team'（C2776K4LVU）"
    echo "6. 如果看到错误提示，点击 'Try Again' 或 'Register Device'"
    echo "7. 等待 Xcode 自动注册设备并更新 provisioning profile"
    echo ""
    echo "💡 提示："
    echo "- 如果设备未自动注册，可以手动点击 'Register Device'"
    echo "- 确保设备已解锁并在设备上信任开发者"
    echo "- 如果仍有问题，请检查 Apple Developer 账户权限"
    echo ""
    echo "修复完成后，运行: yarn ios-device"
    ;;
  2)
    echo "📱 设备信息："
    xcrun xctrace list devices | grep -A 5 "cip\|00008110"
    echo ""
    echo "💡 如果需要手动在 Apple Developer 网站添加设备："
    echo "1. 登录 https://developer.apple.com/account/"
    echo "2. 进入 Certificates, Identifiers & Profiles > Devices"
    echo "3. 点击 + 添加新设备"
    echo "4. 输入设备名称和 UDID（上面的 Identifier）"
    echo "5. 等待 provisioning profile 自动更新"
    ;;
  3)
    echo "🧹 清理构建缓存..."
    cd ios
    rm -rf build
    rm -rf ~/Library/Developer/Xcode/DerivedData/*
    echo "✅ 构建缓存已清理"
    cd ..
    echo ""
    echo "现在可以重新尝试构建: yarn ios-device"
    ;;
  *)
    echo "❌ 无效的选择"
    exit 1
    ;;
esac

echo ""
echo "✅ 完成！"

