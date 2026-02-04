import { useNavigation } from '@react-navigation/native';
import { t } from '@sales-spec/shared/i18n';
import { useMemoizedFn, useMount } from 'ahooks';
import { Formik } from 'formik';
import React from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import Config from 'react-native-config';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    AgreementCheckbox,
} from '../../components/form/AgreementCheckbox';
import { useLoading } from '../../components/loading';
import { UnifiedButton, UnifiedTextInput } from '../../components/unified';
import { PROTOCOL_URLS } from '../../constants/config';
import { navigateToHome, navigateToWebView } from '../../navigation/exports';
import { login } from '../../services/authService';
import { handleAuthError } from '../../utils/errorHandler';
import { usePerformanceMonitor } from '../../utils/performance';
import {
    createRequiredValidator,
    FormValidator,
    validateEmail,
    validatePhone,
} from '../../utils/validation';

/**
 * 登录屏幕组件
 */
function LoginScreen() {
  // 性能监控
  usePerformanceMonitor('LoginScreen');
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();

  /**
   * 处理登录逻辑（单次调用 POST /api/v1/auth/login，失败时展示后端 message）
   */
  const handleLogin = useMemoizedFn(async (username: string, password: string) => {
    try {
      showLoading();

      await login(username, password);

      // initEnumCache().catch(error => {
      //   logger.error('枚举缓存初始化失败:', error);
      // });

      hideLoading();
      navigateToHome();
    } catch (error: unknown) {
      hideLoading();
      handleAuthError(error);
    }
  });

  /**
   * 处理协议链接点击
   */
  const handleAgreementLinkPress = useMemoizedFn((type: 'use' | 'private') => {
    const url = type === 'use' ? PROTOCOL_URLS.USER : PROTOCOL_URLS.PRIVATE;
    const title = type === 'use' ? t('login.protocolUser') : t('login.protocolPrivate');

    navigateToWebView(url, title);
  });

  /**
   * 设置导航栏标题
   */
  useMount(() => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'Login.tsx:useMount',
        message: 'Login screen mounted',
        data: {},
        timestamp: Date.now(),
        sessionId: 'debug-session',
        hypothesisId: 'H4',
      }),
    }).catch(() => {});
    // #endregion
    navigation.setOptions({
      title: t('login.title'),
      headerTitleAlign: 'center',
    });
  });

  return (
    <SafeAreaView className="flex-1 bg-white pt-10">
      <Formik
        initialValues={{
          username: Config.LOGIN_USERNAME || '',
          password: Config.LOGIN_PASSWORD || '',
          agree: Config.BUNDLE_ENV !== 'prod',
        }}
        onSubmit={async values => {
          const validator = new FormValidator();

          validator.validateField('agree', values.agree, [
            value => (value ? null : t('login.agreeProtocol')),
          ]);

          // 账号：支持邮箱、手机号或用户名
          const account = values.username.trim();
          if (account.includes('@')) {
            validator.validateField('username', account, [
              createRequiredValidator(t('login.emailRequired')),
              validateEmail,
            ]);
          } else if (/^\d+$/.test(account) || account.startsWith('+')) {
            validator.validateField('username', account, [
              createRequiredValidator(t('login.phoneRequired')),
              validatePhone,
            ]);
          } else {
            validator.validateField('username', account, [
              createRequiredValidator(t('login.accountRequired')),
              (v: unknown) =>
                typeof v === 'string' && v.trim().length >= 1 ? null : t('login.pleaseInputAccount'),
            ]);
          }

          validator.validateField('password', values.password, [createRequiredValidator(t('login.pleaseInputPassword'))]);

          if (validator.hasErrors()) {
            const errors = validator.getErrors();
            const firstError = Array.isArray(errors) ? errors[0] : Object.values(errors)[0][0];
            Alert.alert(t('login.protocolTitle'), firstError);
            return;
          }

          await handleLogin(account, values.password.trim());
        }}
      >
        {({ handleChange, handleBlur, handleSubmit, setFieldValue, values }) => (
          <View className="flex-1 px-4 pt-8">
            <UnifiedTextInput
              testID="login-username-input"
              placeholder={t('login.usernamePlaceholder')}
              value={values.username}
              onChangeText={handleChange('username')}
              onBlur={handleBlur('username')}
              autoFocus={true}
              variant="underlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              showClearButton={true}
              onClear={() => setFieldValue('username', '')}
            />

            <UnifiedTextInput
              testID="login-password-input"
              placeholder={t('login.passwordPlaceholder')}
              value={values.password}
              variant="underlined"
              onChangeText={handleChange('password')}
              onBlur={handleBlur('password')}
              secureTextEntry={true}
              autoCapitalize="none"
              autoCorrect={false}
              showClearButton={true}
              onClear={() => setFieldValue('password', '')}
            />

            {/* 登录按钮 */}
            <View className="mt-6">
              <UnifiedButton
                testID="login-submit-button"
                title={t('login.loginButton')}
                fullWidth
                disabled={!(values.username && values.password && values.agree)}
                onPress={() => handleSubmit()}
              />
            </View>

            {/* 用户协议 */}
            <AgreementCheckbox
              checked={values.agree}
              onToggle={(checked: boolean) => setFieldValue('agree', checked)}
              onLinkPress={handleAgreementLinkPress}
            />

            {/* 底部链接 */}
            <View className="flex-row items-center justify-between mb-8">
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(t('login.protocolTitle'), t('login.forgotPasswordDeveloping'));
                }}
              >
                <Text className="text-base text-primary">{t('login.forgotPassword')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Formik>
    </SafeAreaView>
  );
}

export default React.memo(LoginScreen);
