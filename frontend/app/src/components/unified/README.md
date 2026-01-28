# Unified Components - 跨平台一致性组件

这个目录包含了一系列封装好的 React Native 组件，用于解决 iOS 和 Android 平台之间的表现差异，提供统一的 UI 和交互体验。

## 组件列表

### 1. UnifiedSwitch - 统一开关组件

解决 iOS 和 Android 的 Switch 组件样式差异问题。

**主要特性：**
- 统一的颜色配置
- 一致的尺寸大小（small, medium, large）
- 支持标签文本
- 禁用状态样式统一

**使用示例：**
```tsx
import { UnifiedSwitch } from '@/components/unified';

<UnifiedSwitch
  value={isEnabled}
  onValueChange={setIsEnabled}
  size="medium"
  label="启用通知"
  labelPosition="left"
/>
```

### 2. UnifiedModal - 统一模态框组件

解决 iOS 和 Android 的 Modal 动画和行为差异。

**主要特性：**
- 统一的动画效果（fade, slide, scale）
- 多种位置选择（center, bottom, top, fullscreen）
- 背景遮罩自动处理
- SafeArea 适配

**使用示例：**
```tsx
import { UnifiedModal } from '@/components/unified';

<UnifiedModal
  visible={isVisible}
  onClose={() => setIsVisible(false)}
  position="bottom"
  animationType="slide"
  showCloseButton={true}
>
  <View>{/* 模态框内容 */}</View>
</UnifiedModal>
```

### 3. UnifiedStatusBar - 统一状态栏组件

解决 iOS 和 Android 的状态栏处理差异。

**主要特性：**
- 自动处理刘海屏适配
- 统一的高度计算
- 状态栏占位组件
- 透明状态栏支持

**使用示例：**
```tsx
import { UnifiedStatusBar, StatusBarPlaceholder } from '@/components/unified';

<UnifiedStatusBar
  barStyle="dark-content"
  backgroundColor="transparent"
  translucent={true}
  showPlaceholder={true}
/>

// 或单独使用占位组件
<StatusBarPlaceholder backgroundColor="#fff" />
```

### 4. UnifiedPicker - 统一选择器组件

解决 iOS 和 Android 的 Picker 交互方式完全不同的问题。

**主要特性：**
- 统一的底部弹出交互
- 搜索功能支持
- 选项禁用支持
- 完整的表单支持（label, error, helperText）

**使用示例：**
```tsx
import { UnifiedPicker } from '@/components/unified';

const options = [
  { value: '1', label: '选项1' },
  { value: '2', label: '选项2' },
  { value: '3', label: '选项3', disabled: true },
];

<UnifiedPicker
  value={selectedValue}
  onValueChange={(value) => setSelectedValue(value)}
  options={options}
  label="请选择选项"
  placeholder="请选择"
  showSearch={true}
/>
```

### 5. UnifiedButton - 统一按钮组件

解决 iOS 和 Android 的按钮反馈效果差异。

**主要特性：**
- 统一的按压反馈效果
- 多种样式变体（solid, outlined, text, ghost）
- 加载状态支持
- 图标支持
- Android Ripple 效果

**使用示例：**
```tsx
import { UnifiedButton } from '@/components/unified';

<UnifiedButton
  title="提交"
  onPress={handleSubmit}
  variant="solid"
  size="medium"
  color="primary"
  loading={isLoading}
  leftIcon={{ name: 'check', type: 'material-community' }}
  fullWidth
/>
```

### 6. UnifiedActivityIndicator - 统一加载指示器

解决 iOS 和 Android 的 ActivityIndicator 样式差异。

**主要特性：**
- 统一的尺寸和颜色
- 加载文本支持
- 全屏遮罩支持
- 多种位置布局

**使用示例：**
```tsx
import { UnifiedActivityIndicator, FullScreenLoader } from '@/components/unified';

// 基础用法
<UnifiedActivityIndicator
  size="medium"
  color="#FF6B35"
  text="加载中..."
  textPosition="bottom"
/>

// 全屏加载
<FullScreenLoader visible={isLoading} text="加载中..." />
```

### 7. UnifiedDatePicker - 统一日期选择器

解决 iOS 和 Android 的日期选择器样式和交互差异。

**主要特性：**
- iOS 底部弹出选择器
- Android 原生对话框
- 日期、时间、日期时间三种模式
- 完整的表单支持
- 自定义日期格式化

**使用示例：**
```tsx
import { UnifiedDatePicker } from '@/components/unified';

<UnifiedDatePicker
  value={selectedDate}
  onChange={(date) => setSelectedDate(date)}
  mode="date"
  label="选择日期"
  placeholder="请选择日期"
  minimumDate={new Date()}
  formatDate={(date) => date.toLocaleDateString('zh-CN')}
/>
```

### 8. UnifiedShadow - 统一阴影组件

解决 iOS 的 shadow 和 Android 的 elevation 差异。

**主要特性：**
- 统一的阴影级别（0-5）
- 自动平台适配
- 预设阴影配置
- 自定义阴影支持
- 便捷的卡片组件

**使用示例：**
```tsx
import { UnifiedShadow, ShadowCard } from '@/components/unified';

// 基础用法
<UnifiedShadow level={2}>
  <View>{/* 内容 */}</View>
</UnifiedShadow>

// 使用卡片组件
<ShadowCard level={3}>
  <Text>这是一个带阴影的卡片</Text>
</ShadowCard>
```

## 设计原则

1. **平台一致性**：所有组件在 iOS 和 Android 上提供一致的外观和行为
2. **保持原生感**：尽可能使用原生组件，只在必要时进行封装
3. **易用性**：简化 API，提供合理的默认值
4. **可定制性**：保留足够的自定义选项，满足不同场景需求
5. **类型安全**：完整的 TypeScript 类型定义
6. **性能优化**：避免不必要的重渲染，使用 React.memo 和 useCallback

## 最佳实践

### 1. 优先使用统一组件

在开发新功能时，优先使用这些统一组件，而不是直接使用 React Native 的原生组件。

```tsx
// ❌ 不推荐
import { Switch } from 'react-native';

// ✅ 推荐
import { UnifiedSwitch } from '@/components/unified';
```

### 2. 样式定制

所有组件都支持样式定制，通过 `style` 或特定的样式属性传入：

```tsx
<UnifiedButton
  title="提交"
  buttonStyle={{ borderRadius: 20 }}
  titleStyle={{ fontSize: 18 }}
/>
```

### 3. 表单集成

大部分输入类组件都内置了表单支持：

```tsx
<UnifiedPicker
  label="城市"
  required={true}
  error={errors.city}
  helperText="请选择您所在的城市"
/>
```

### 4. 主题集成

组件默认使用项目的主题配置（`src/theme/index.ts`），如需自定义颜色，可以直接传入：

```tsx
<UnifiedButton
  title="提交"
  color="primary" // 使用主题预设颜色
/>

<UnifiedSwitch
  activeColor="#FF6B35" // 使用自定义颜色
/>
```

## 注意事项

1. **DatePicker 依赖**：`UnifiedDatePicker` 依赖 `@react-native-community/datetimepicker`，请确保已安装。

2. **Modal 层级**：使用 `UnifiedModal` 时注意 z-index 层级问题，默认为 9999。

3. **性能考虑**：在列表中大量使用带阴影的组件可能影响性能，建议适度使用。

4. **测试**：所有组件都应编写单元测试，确保跨平台一致性。

## 待办事项

- [ ] 添加组件的单元测试
- [ ] 完善组件的使用文档和示例
- [ ] 添加更多动画效果选项
- [ ] 支持暗黑模式
- [ ] 添加无障碍功能支持

## 贡献指南

如果发现新的平台差异问题或需要添加新的统一组件，请：

1. 在 `src/components/unified/` 目录下创建新组件
2. 遵循现有组件的命名和结构规范
3. 编写完整的 TypeScript 类型定义
4. 添加详细的注释说明
5. 更新 `index.ts` 导出文件
6. 更新本 README 文档
