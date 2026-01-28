/**
 * 导航状态持久化
 * 保存和恢复导航状态，提升用户体验
 */

import { useEffect, useState } from 'react';
import { mmkvStorage, STORAGE_KEYS } from '../utils/mmkv';

/**
 * 保存导航状态
 */
export function saveNavigationState(state: unknown) {
  try {
    mmkvStorage.setObject(STORAGE_KEYS.NAVIGATION_STATE, state);
  } catch (error) {
    if (__DEV__) {
      console.error('Failed to save navigation state:', error);
    }
  }
}

/**
 * 获取保存的导航状态
 */
export function getNavigationState(): unknown | undefined {
  try {
    return mmkvStorage.getObject(STORAGE_KEYS.NAVIGATION_STATE);
  } catch (error) {
    if (__DEV__) {
      console.error('Failed to get navigation state:', error);
    }
    return undefined;
  }
}

/**
 * 清除保存的导航状态
 */
export function clearNavigationState() {
  try {
    mmkvStorage.delete(STORAGE_KEYS.NAVIGATION_STATE);
  } catch (error) {
    if (__DEV__) {
      console.error('Failed to clear navigation state:', error);
    }
  }
}

/**
 * 导航状态持久化 Hook
 * 使用示例：
 * ```tsx
 * function Navigation() {
 *   const { isReady, initialState } = useNavigationPersistence();
 *   
 *   if (!isReady) {
 *     return <SplashScreen />;
 *   }
 *   
 *   return (
 *     <NavigationContainer
 *       initialState={initialState}
 *       onStateChange={saveNavigationState}
 *     >
 *       ...
 *     </NavigationContainer>
 *   );
 * }
 * ```
 */
export function useNavigationPersistence() {
  const [isReady, setIsReady] = useState(false);
  const [initialState, setInitialState] = useState<unknown>();

  useEffect(() => {
    const restoreState = async () => {
      try {
        const savedState = getNavigationState();
        
        if (savedState !== undefined) {
          setInitialState(savedState);
        }
      } catch (error) {
        if (__DEV__) {
          console.error('Failed to restore navigation state:', error);
        }
      } finally {
        setIsReady(true);
      }
    };

    restoreState();
  }, []);

  return { isReady, initialState };
}

/**
 * 有条件的导航状态持久化
 * 仅在生产环境或特定条件下启用持久化
 */
export function useConditionalNavigationPersistence(enabled: boolean = !__DEV__) {
  const [isReady, setIsReady] = useState(!enabled);
  const [initialState, setInitialState] = useState<unknown>();

  useEffect(() => {
    if (!enabled) {
      setIsReady(true);
      return;
    }

    const restoreState = async () => {
      try {
        const savedState = getNavigationState();
        
        if (savedState !== undefined) {
          setInitialState(savedState);
        }
      } catch (error) {
        if (__DEV__) {
          console.error('Failed to restore navigation state:', error);
        }
      } finally {
        setIsReady(true);
      }
    };

    restoreState();
  }, [enabled]);

  return { isReady, initialState };
}

/**
 * 智能导航状态清理
 * 根据应用版本或特定条件清理旧的导航状态
 */
export function cleanNavigationStateIfNeeded(appVersion: string) {
  try {
    const lastVersion = mmkvStorage.getString(STORAGE_KEYS.LAST_APP_VERSION);
    
    // 如果版本不同，清除导航状态
    if (lastVersion !== appVersion) {
      clearNavigationState();
      mmkvStorage.setString(STORAGE_KEYS.LAST_APP_VERSION, appVersion);
      
      if (__DEV__) {
        console.log(`Navigation state cleared due to version change: ${lastVersion} -> ${appVersion}`);
      }
    }
  } catch (error) {
    if (__DEV__) {
      console.error('Failed to clean navigation state:', error);
    }
  }
}
