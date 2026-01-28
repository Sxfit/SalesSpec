/**
 * Unified Components - 跨平台一致性组件
 * 
 * 这些组件解决了 React Native 在 iOS 和 Android 平台上的表现差异，
 * 提供统一的 UI 和交互体验。
 */

export { UnifiedTextInput } from './UnifiedTextInput';
export type { InputSize, InputVariant, UnifiedTextInputProps } from './UnifiedTextInput';

// Switch 组件
export { UnifiedSwitch } from './UnifiedSwitch';
export type { SwitchSize, UnifiedSwitchProps } from './UnifiedSwitch';

// Modal 组件
export { UnifiedModal } from './UnifiedModal';
export type {
  AnimationType, ModalPosition, UnifiedModalProps,
} from './UnifiedModal';

// ConfirmDialog 组件
export { ConfirmDialog } from './ConfirmDialog';
export type { ConfirmDialogProps } from './ConfirmDialog';

// StatusBar 组件
export {
  getStatusBarHeight, StatusBarPlaceholder, UnifiedStatusBar,
} from './UnifiedStatusBar';
export type { StatusBarStyle, UnifiedStatusBarProps } from './UnifiedStatusBar';

// Picker 组件
export { UnifiedPicker } from './UnifiedPicker';
export type { PickerOption, UnifiedPickerProps } from './UnifiedPicker';

// Button 组件
export { UnifiedButton } from './UnifiedButton';
export type {
  ButtonColor, ButtonSize, ButtonVariant, UnifiedButtonProps,
} from './UnifiedButton';

// ActivityIndicator 组件
export {
  FullScreenLoader, UnifiedActivityIndicator,
} from './UnifiedActivityIndicator';
export type {
  IndicatorSize,
  IndicatorType, UnifiedActivityIndicatorProps,
} from './UnifiedActivityIndicator';

// DatePicker 组件
export { UnifiedDatePicker } from './UnifiedDatePicker';
export type { DateMode, UnifiedDatePickerProps } from './UnifiedDatePicker';

// Shadow 组件
export {
  getShadowStyle, ShadowCard, UnifiedShadow,
} from './UnifiedShadow';
export type {
  ShadowConfig, ShadowLevel, UnifiedShadowProps,
} from './UnifiedShadow';

