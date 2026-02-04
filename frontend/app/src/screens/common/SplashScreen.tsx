import FastImage from '@d11/react-native-fast-image';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { Icon, Text } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaView } from 'react-native-safe-area-context';

import { commonApi } from '../../api';
import { initializeHeaders, setHttpHeader } from '../../api/client';
import { HEADER_KEYS } from '../../constants/config';
import { colors, spacing } from '../../theme';
import { ICONS } from '../../utils';
import { initLanguage } from '../../utils/language';
import { logger } from '../../utils/logger';
import { STORAGE_KEYS, userMmkvStorage } from '../../utils/mmkv';
import { getAuthToken } from '../../utils/requestHeaders';
import { initTimezone } from '../../utils/timezone';

// 预加载图标资源
FastImage.preload(
  ICONS.map(uri => ({
    uri,
  })),
);

/**
 * 启动屏幕组件
 * 负责：
 * 1. 初始化应用配置（时区、语言等）
 * 2. 检测网络环境
 * 3. 检查用户认证状态
 * 4. 预加载资源
 * 5. 导航到对应页面
 */
export default function SplashScreen() {
  const [networkError, setNetworkError] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const navigation = useNavigation();

  useMount(() => {
    initializeApp();
  });

  /**
   * 初始化应用
   */
  const initializeApp = async (): Promise<void> => {
    try {
      // 1. 初始化时区和语言（跟随系统）
      const timezone = initTimezone();
      const language = initLanguage();

      logger.debug('Initialized app settings:', { timezone, language });

      // 2. 初始化基础请求头
      initializeHeaders();

      // 3. 检测网络环境
      const isNetworkAvailable = await checkNetworkEnvironment();
      if (!isNetworkAvailable) {
        setNetworkError(true);
        await BootSplash.hide({ fade: true });
        return;
      }

      // 4. 检查用户凭证（仅根据 token 与存储字段 token/userId/username/nickname/USER_NAME）
      const token = await getAuthToken();

      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'SplashScreen.tsx:initializeApp',
          message: 'after getAuthToken',
          data: { hasToken: !!token },
          timestamp: Date.now(),
          sessionId: 'debug-session',
          hypothesisId: 'H3',
        }),
      }).catch(() => {});
      // #endregion

      if (token) {
        setHttpHeader(HEADER_KEYS.AUTH_TOKEN, token);

        // 5. 验证 token 是否有效（调用云帆 CRM GET /api/v1/users/{id}）
        const userId = userMmkvStorage.getNumber(STORAGE_KEYS.USER_ID);
        const isTokenValid =
          userId != null
            ? await validateToken(userId)
            : true;
        if (!isTokenValid) {
          navigation.dispatch(
            CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }),
          );
          await BootSplash.hide({ fade: true });
          return;
        }

        // 6. 尝试从缓存恢复枚举值（如果有）
        // restoreEnumFromCache();

        // 7. 初始化枚举缓存（异步加载，不阻塞启动）
        // initEnumCache().catch(error => {
        //   logger.error('枚举缓存初始化失败:', error);
        // });

        navigation.dispatch(
          CommonActions.reset({ index: 0, routes: [{ name: 'HomeTabs' }] }),
        );
        await BootSplash.hide({ fade: true });
        return;
      }

      // 未登录：跳转到登录页
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'SplashScreen.tsx:navigateToLogin',
          message: 'calling navigateToLogin',
          data: {},
          timestamp: Date.now(),
          sessionId: 'debug-session',
          hypothesisId: 'H1',
        }),
      }).catch(() => {});
      // #endregion
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }),
      );
      await BootSplash.hide({ fade: true });
    } catch (error) {
      // 初始化失败或认证检查失败，跳转到登录页
      logger.error('SplashScreen initialization error:', error);
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }),
      );
      await BootSplash.hide({ fade: true });
    }
  };

  /**
   * 检测网络环境
   * 使用 /operation-manager/dictionary/listLanguage 接口检测
   */
  const checkNetworkEnvironment = async (): Promise<boolean> => {
    try {
      // const response = await commonApi.listTenantSupportLanguages();

      logger.warn('Network check returned non-success code:', true);
      return true;
    } catch (error) {
      logger.error('Network environment check failed:', error);
      return false;
    }
  };

  /**
   * 验证 token 是否有效
   * 调用云帆 CRM GET /api/v1/users/{id}，需携带 auth-token
   */
  const validateToken = async (userId: number): Promise<boolean> => {
    try {
      const user = await commonApi.getCurrentUser(userId);
      logger.debug('Token validation passed', user);
      return true;
    } catch (error) {
      logger.error('Token validation failed:', error);
      return false;
    }
  };

  /**
   * 重试初始化
   */
  const handleRetry = async (): Promise<void> => {
    setIsRetrying(true);
    setNetworkError(false);
    await initializeApp();
    setIsRetrying(false);
  };

  // 网络错误界面
  if (networkError) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <View style={styles.errorContainer}>
          <Icon
            name="network-strength-off"
            type="material-community"
            size={80}
            color={colors.error}
          />

          <Text style={styles.errorTitle}>网络连接失败</Text>
          <Text style={styles.errorMessage}>请检查网络设置后重试</Text>

          <Pressable
            style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
            onPress={handleRetry}
            disabled={isRetrying}
          >
            <Text style={styles.retryButtonText}>{isRetrying ? '重试中...' : '重试'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl * 2,
    paddingVertical: spacing.md,
    borderRadius: 8,
    minWidth: 120,
  },
  retryButtonPressed: {
    opacity: 0.7,
  },
  retryButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
