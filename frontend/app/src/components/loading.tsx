import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';
import { iconSizes } from '../constants/sizes';
import { colors } from '../theme';

/**
 * Loading 上下文值类型
 */
interface LoadingContextValue {
  show: () => void;
  hide: () => void;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

/**
 * 供非 React 组件（例如 axios 拦截器）使用的全局 Loading 引用。
 * 注意：必须由 LoadingProvider 挂载后才可用。
 */
export const Loader: { current: LoadingContextValue | null } = { current: null };

/**
 * Loading Hook
 * 用于显示和隐藏全局 loading
 * @throws {Error} 如果在 LoadingProvider 外部使用
 */
export function useLoading(): LoadingContextValue {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider');
  }
  return context;
}

/**
 * Loading Provider
 * 提供全局 loading 状态管理
 */
function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);

  const show = useCallback(() => {
    setVisible(true);
  }, []);

  const hide = useCallback(() => {
    setVisible(false);
  }, []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  useEffect(() => {
    Loader.current = value;
    return () => {
      Loader.current = null;
    };
  }, [value]);

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <Modal
        hardwareAccelerated
        animationType="fade"
        transparent
        visible={visible}>
        <View className="flex-1 flex justify-center items-center">
          <ActivityIndicator color={colors.success} size={iconSizes.xl} />
        </View>
      </Modal>
    </LoadingContext.Provider>
  );
}

export default memo(LoadingProvider);
