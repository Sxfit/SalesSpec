#!/bin/bash

# 生成 iOS IPA 安装页面脚本
# 用途: 根据 IPA 文件信息自动生成安装页面和 manifest.plist
# 使用方法: ./script/generate-install-page.sh [IPA文件路径] [基础URL]

set -e
set -o pipefail

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

# 参数处理
IPA_PATH=${1:-"build/Sales.ipa/Sales.ipa"}
BASE_URL=${2:-"https://your-domain.com"}

# 检查 IPA 文件是否存在
if [ ! -f "$IPA_PATH" ]; then
    log_error "IPA 文件不存在: $IPA_PATH"
    log_info "请先运行构建脚本生成 IPA 文件"
    exit 1
fi

log_info "找到 IPA 文件: $IPA_PATH"

# 创建输出目录
OUTPUT_DIR="build/install"
mkdir -p "$OUTPUT_DIR"

# 获取文件信息
IPA_FILE=$(basename "$IPA_PATH")
IPA_SIZE=$(du -h "$IPA_PATH" | cut -f1)
BUILD_DATE=$(date '+%Y-%m-%d %H:%M:%S')

# 从 IPA 文件中提取信息（需要 unzip）
log_info "提取应用信息..."
TEMP_DIR=$(mktemp -d)
unzip -q "$IPA_PATH" -d "$TEMP_DIR" 2>/dev/null || {
    log_warn "无法解压 IPA 文件，使用默认值"
    APP_NAME="Sales App"
    BUNDLE_ID="com.sales.app"
    VERSION="1.0.0"
}

# 尝试从 Info.plist 中读取信息
INFO_PLIST=$(find "$TEMP_DIR" -name "Info.plist" | head -n 1)
if [ -n "$INFO_PLIST" ]; then
    # 使用 plutil 或 defaults 读取 plist（macOS）
    if command -v plutil &> /dev/null; then
        APP_NAME=$(plutil -extract CFBundleDisplayName raw "$INFO_PLIST" 2>/dev/null || echo "Sales App")
        BUNDLE_ID=$(plutil -extract CFBundleIdentifier raw "$INFO_PLIST" 2>/dev/null || echo "com.sales.app")
        VERSION=$(plutil -extract CFBundleShortVersionString raw "$INFO_PLIST" 2>/dev/null || echo "1.0.0")
    else
        # 使用 defaults 读取（macOS）
        APP_NAME=$(defaults read "$INFO_PLIST" CFBundleDisplayName 2>/dev/null || echo "Sales App")
        BUNDLE_ID=$(defaults read "$INFO_PLIST" CFBundleIdentifier 2>/dev/null || echo "com.sales.app")
        VERSION=$(defaults read "$INFO_PLIST" CFBundleShortVersionString 2>/dev/null || echo "1.0.0")
    fi
else
    APP_NAME="Sales App"
    BUNDLE_ID="com.sales.app"
    VERSION="1.0.0"
fi

# 清理临时目录
rm -rf "$TEMP_DIR"

log_info "应用名称: $APP_NAME"
log_info "Bundle ID: $BUNDLE_ID"
log_info "版本: $VERSION"

# 复制 IPA 文件到输出目录
log_info "复制 IPA 文件..."
cp "$IPA_PATH" "$OUTPUT_DIR/$IPA_FILE"

# 生成 manifest.plist
log_info "生成 manifest.plist..."
cat > "$OUTPUT_DIR/manifest.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>items</key>
    <array>
        <dict>
            <key>assets</key>
            <array>
                <dict>
                    <key>kind</key>
                    <string>software-package</string>
                    <key>url</key>
                    <string>${BASE_URL}/${IPA_FILE}</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>${BUNDLE_ID}</string>
                <key>bundle-version</key>
                <string>${VERSION}</string>
                <key>kind</key>
                <string>software</string>
                <key>title</key>
                <string>${APP_NAME}</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>
EOF

# 生成 HTML 页面
log_info "生成安装页面..."
cat > "$OUTPUT_DIR/index.html" << 'HTML_EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <title>APP_NAME - 安装</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 500px;
            width: 100%;
            padding: 40px;
            text-align: center;
        }

        .app-icon {
            width: 120px;
            height: 120px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 26px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 60px;
            color: white;
            box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }

        .app-name {
            font-size: 28px;
            font-weight: 700;
            color: #333;
            margin-bottom: 10px;
        }

        .app-version {
            font-size: 16px;
            color: #666;
            margin-bottom: 30px;
        }

        .app-info {
            background: #f5f5f5;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 30px;
            text-align: left;
        }

        .info-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e0e0e0;
        }

        .info-item:last-child {
            border-bottom: none;
        }

        .info-label {
            color: #666;
            font-size: 14px;
        }

        .info-value {
            color: #333;
            font-weight: 600;
            font-size: 14px;
        }

        .install-button {
            display: inline-block;
            width: 100%;
            padding: 18px 30px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 12px;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
            transition: transform 0.2s, box-shadow 0.2s;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            border: none;
            cursor: pointer;
        }

        .install-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }

        .install-button:active {
            transform: translateY(0);
        }

        .download-button {
            display: inline-block;
            width: 100%;
            padding: 15px 30px;
            background: white;
            color: #667eea;
            text-decoration: none;
            border: 2px solid #667eea;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            transition: all 0.2s;
        }

        .download-button:hover {
            background: #f8f9ff;
        }

        .instructions {
            margin-top: 30px;
            padding: 20px;
            background: #fff3cd;
            border-radius: 12px;
            border-left: 4px solid #ffc107;
        }

        .instructions h3 {
            color: #856404;
            font-size: 16px;
            margin-bottom: 10px;
        }

        .instructions ol {
            color: #856404;
            font-size: 14px;
            padding-left: 20px;
            line-height: 1.8;
        }

        .instructions li {
            margin-bottom: 8px;
        }

        .status {
            margin-top: 20px;
            padding: 15px;
            border-radius: 8px;
            font-size: 14px;
            display: none;
        }

        .status.success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }

        .status.error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }

        @media (max-width: 480px) {
            .container {
                padding: 30px 20px;
            }

            .app-icon {
                width: 100px;
                height: 100px;
                font-size: 50px;
            }

            .app-name {
                font-size: 24px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="app-icon">📱</div>
        <h1 class="app-name" id="appName">APP_NAME</h1>
        <p class="app-version" id="appVersion">版本 APP_VERSION</p>

        <div class="app-info">
            <div class="info-item">
                <span class="info-label">构建日期</span>
                <span class="info-value">BUILD_DATE</span>
            </div>
            <div class="info-item">
                <span class="info-label">文件大小</span>
                <span class="info-value">FILE_SIZE</span>
            </div>
            <div class="info-item">
                <span class="info-label">最低系统版本</span>
                <span class="info-value">iOS 15.1+</span>
            </div>
        </div>

        <button class="install-button" id="installButton" onclick="installApp()">
            📲 立即安装
        </button>

        <a href="IPA_FILE" class="download-button" id="downloadButton" download>
            ⬇️ 下载 IPA 文件
        </a>

        <div class="status" id="status"></div>

        <div class="instructions">
            <h3>📋 安装说明</h3>
            <ol>
                <li>点击"立即安装"按钮，系统会自动开始安装</li>
                <li>如果提示"无法验证应用"，请前往：设置 → 通用 → VPN与设备管理 → 信任开发者</li>
                <li>安装完成后，即可在桌面找到应用图标</li>
                <li>如遇到问题，可尝试使用"下载 IPA 文件"手动安装</li>
            </ol>
        </div>
    </div>

    <script>
        const CONFIG = {
            appName: 'APP_NAME',
            appVersion: 'APP_VERSION',
            bundleId: 'BUNDLE_ID',
            ipaUrl: 'IPA_FILE',
            manifestUrl: 'MANIFEST_URL',
        };

        function installApp() {
            const statusEl = document.getElementById('status');
            
            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
            if (!isIOS) {
                showStatus('请在 iOS 设备上打开此页面进行安装', 'error');
                return;
            }

            const manifestUrl = new URL(CONFIG.manifestUrl, window.location.href).href;
            const installUrl = `itms-services://?action=download-manifest&url=${encodeURIComponent(manifestUrl)}`;

            showStatus('正在跳转到安装页面...', 'success');
            window.location.href = installUrl;

            setTimeout(() => {
                showStatus('如果安装未开始，请检查 manifest.plist 文件是否正确配置', 'error');
            }, 2000);
        }

        function showStatus(message, type) {
            const statusEl = document.getElementById('status');
            statusEl.textContent = message;
            statusEl.className = `status ${type}`;
            statusEl.style.display = 'block';

            if (type === 'success') {
                setTimeout(() => {
                    statusEl.style.display = 'none';
                }, 5000);
            }
        }
    </script>
</body>
</html>
HTML_EOF

# 替换 HTML 中的占位符
sed -i.bak "s|APP_NAME|${APP_NAME}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|APP_VERSION|${VERSION}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|BUILD_DATE|${BUILD_DATE}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|FILE_SIZE|${IPA_SIZE}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|IPA_FILE|${IPA_FILE}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|BUNDLE_ID|${BUNDLE_ID}|g" "$OUTPUT_DIR/index.html"
sed -i.bak "s|MANIFEST_URL|${BASE_URL}/manifest.plist|g" "$OUTPUT_DIR/index.html"
rm -f "$OUTPUT_DIR/index.html.bak"

log_info "安装页面生成完成！"
log_info "输出目录: $OUTPUT_DIR"
log_info ""
log_info "文件列表:"
ls -lh "$OUTPUT_DIR"
log_info ""
log_info "请将 $OUTPUT_DIR 目录部署到 Web 服务器"
log_info "并确保 BASE_URL 设置为正确的域名: $BASE_URL"
log_info ""
log_warn "注意: manifest.plist 和 IPA 文件必须通过 HTTPS 访问"
