# iOS IPA 安装页面生成指南

本目录包含了用于生成 iOS IPA 安装页面的脚本和模板文件。

## 文件说明

- `generate-install-page.sh` - 自动生成安装页面的脚本
- `install-page-template.html` - HTML 页面模板
- `manifest-template.plist` - manifest.plist 模板

## 使用方法

### 方法一：使用自动生成脚本（推荐）

1. **构建 IPA 文件**
   ```bash
   ./script/ipa.sh dev Release
   ```

2. **生成安装页面**
   ```bash
   # 基本用法（使用默认路径）
   ./script/generate-install-page.sh
   
   # 指定 IPA 文件路径和基础 URL
   ./script/generate-install-page.sh build/Sales.ipa/Sales.ipa https://ic0ding.netlify.app
   ```

   脚本会自动：
   - 从 IPA 文件中提取应用信息（名称、版本、Bundle ID）
   - 生成 `manifest.plist` 文件
   - 生成 `index.html` 安装页面
   - 复制 IPA 文件到输出目录

3. **部署到 Web 服务器**
   
   将生成的 `build/install` 目录部署到支持 HTTPS 的 Web 服务器。

   **重要提示：**
   - manifest.plist 和 IPA 文件必须通过 **HTTPS** 访问
   - 确保 Web 服务器正确设置了 MIME 类型：
     - `.plist` → `application/xml` 或 `text/xml`
     - `.ipa` → `application/octet-stream`

### 方法二：手动创建

1. **复制模板文件**
   ```bash
   cp script/install-page-template.html build/install/index.html
   cp script/manifest-template.plist build/install/manifest.plist
   cp build/Sales.ipa/Sales.ipa build/install/Sales.ipa
   ```

2. **编辑 manifest.plist**
   
   替换以下占位符：
   - `{{IPA_URL}}` - IPA 文件的完整 HTTPS URL
   - `{{BUNDLE_ID}}` - 应用的 Bundle Identifier
   - `{{APP_VERSION}}` - 应用版本号
   - `{{APP_NAME}}` - 应用名称

3. **编辑 index.html**
   
   替换以下占位符：
   - `{{APP_NAME}}` - 应用名称
   - `{{APP_VERSION}}` - 应用版本号
   - `{{BUILD_DATE}}` - 构建日期
   - `{{FILE_SIZE}}` - IPA 文件大小
   - `{{IPA_FILE}}` - IPA 文件名
   - `{{BUNDLE_ID}}` - Bundle Identifier
   - `{{MANIFEST_URL}}` - manifest.plist 的完整 HTTPS URL

## 部署示例

### 使用 Nginx

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /path/to/build/install;
    index index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # 设置正确的 MIME 类型
    location ~ \.plist$ {
        add_header Content-Type application/xml;
    }
    
    location ~ \.ipa$ {
        add_header Content-Type application/octet-stream;
        add_header Content-Disposition "attachment; filename=$request_filename";
    }
}
```

### 使用 Apache

在 `.htaccess` 文件中添加：

```apache
AddType application/xml .plist
AddType application/octet-stream .ipa
```

## 访问安装页面

在 iOS 设备上使用 Safari 浏览器访问：

```
https://your-domain.com/index.html
```

点击"立即安装"按钮即可开始安装。

## 注意事项

1. **HTTPS 要求**
   - iOS 要求 manifest.plist 和 IPA 文件必须通过 HTTPS 访问
   - 本地测试可以使用自签名证书，但生产环境建议使用有效的 SSL 证书

2. **信任开发者**
   - 首次安装时，用户需要在"设置 → 通用 → VPN与设备管理"中信任开发者证书

3. **Ad Hoc 分发限制**
   - 使用 Ad Hoc 分发时，IPA 文件只能安装到已注册的设备上
   - 需要在 Apple Developer 后台添加设备的 UDID

4. **企业分发**
   - 如果使用企业证书，可以分发给任意设备
   - 需要确保企业证书有效且未过期

## 故障排除

### 问题：点击安装按钮没有反应

- 检查 manifest.plist 的 URL 是否正确
- 确保 manifest.plist 和 IPA 文件都通过 HTTPS 访问
- 检查 manifest.plist 中的 URL 是否可访问

### 问题：提示"无法验证应用"

- 前往"设置 → 通用 → VPN与设备管理"信任开发者
- 检查证书是否有效
- 确认设备 UDID 已添加到开发者后台（Ad Hoc 分发）

### 问题：下载失败

- 检查 Web 服务器的 MIME 类型配置
- 确认文件权限正确
- 检查网络连接和防火墙设置

## 示例配置

假设你的域名是 `https://download.example.com`，IPA 文件名为 `Sales.ipa`：

**manifest.plist:**
```xml
<key>url</key>
<string>https://download.example.com/Sales.ipa</string>
```

**index.html 中的配置:**
```javascript
const CONFIG = {
    manifestUrl: 'https://download.example.com/manifest.plist',
    ipaUrl: 'https://download.example.com/Sales.ipa',
};
```

## 相关文件

- `script/ipa.sh` - IPA 构建脚本
- `ios/exportOptions.plist` - Xcode 导出配置
