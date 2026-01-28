/**
 * 组件库统一导出
 */

// UI组件
export * from './ui';

// 表单组件
export * from './form';

// 统一组件（跨平台一致性组件）
// 注意：UnifiedButton 和 UnifiedInput 的类型与 UI 组件有冲突，使用排除导出
export {
  UnifiedTextInput,
  UnifiedSwitch,
  UnifiedModal,
  ConfirmDialog,
  getStatusBarHeight,
  StatusBarPlaceholder,
  UnifiedStatusBar,
  UnifiedPicker,
  UnifiedDatePicker,
  FullScreenLoader,
  UnifiedActivityIndicator,
  ShadowCard,
  UnifiedShadow,
  getShadowStyle,
} from './unified';

// 导出类型（排除冲突的类型）
export type {
  AnimationType,
  ModalPosition,
  UnifiedModalProps,
  ConfirmDialogProps,
  StatusBarStyle,
  UnifiedStatusBarProps,
  PickerOption,
  UnifiedPickerProps,
  DateMode,
  UnifiedDatePickerProps,
  IndicatorSize,
  IndicatorType,
  UnifiedActivityIndicatorProps,
  ShadowConfig,
  ShadowLevel,
  UnifiedShadowProps,
  InputSize as UnifiedInputSize,
  InputVariant as UnifiedInputVariant,
  UnifiedTextInputProps,
  SwitchSize,
  UnifiedSwitchProps,
} from './unified';

// 重新导出 UnifiedButton 和 UnifiedInput（排除冲突类型）
export { UnifiedButton as UnifiedButton } from './unified/UnifiedButton';
export type {
  UnifiedButtonProps,
} from './unified/UnifiedButton';

