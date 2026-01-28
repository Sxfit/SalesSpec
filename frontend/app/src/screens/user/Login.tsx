import { useNavigation } from '@react-navigation/native';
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
import { logger } from '../../utils';
import { initEnumCache } from '../../utils/enumCache';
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
   * 处理登录逻辑
   */
  const handleLogin = useMemoizedFn(async (email: string, password: string) => {
    try {
      showLoading();

      // 执行登录
      await login(email, password);

      // 初始化枚举缓存
      // 4. 初始化枚举缓存（异步加载，不阻塞启动）
      initEnumCache().catch(error => {
        logger.error('枚举缓存初始化失败:', error);
      });

      hideLoading();

      // 导航到主页
      navigateToHome();
    } catch (error: unknown) {
      hideLoading();

      // 使用统一的错误处理
      handleAuthError(error);
    }
  });

  /**
   * 处理协议链接点击
   */
  const handleAgreementLinkPress = useMemoizedFn((type: 'use' | 'private') => {
    const url = type === 'use' ? PROTOCOL_URLS.USER : PROTOCOL_URLS.PRIVATE;
    const title = type === 'use' ? '服务协议' : '隐私政策';
    
    navigateToWebView(url, title);
  });

  /**
   * 设置导航栏标题
   */
  useMount(() => {
    navigation.setOptions({
      title: '邮箱登录',
      headerTitleAlign: 'center',
    });
  });

  return (
    <SafeAreaView className="flex-1 bg-white pt-10">
      <Formik
        initialValues={{
          phone: Config.LOGIN_USERNAME || '',
          password: Config.LOGIN_PASSWORD || '',
          agree: Config.BUNDLE_ENV !== 'prod',
        }}
        onSubmit={async values => {
          // 使用新的验证工具
          const validator = new FormValidator();

          // 验证协议同意
          validator.validateField('agree', values.agree, [
            value => (value ? null : '请先同意用户协议和隐私政策'),
          ]);

          // 验证手机号/邮箱
          const isEmail = values.phone.includes('@');
          if (isEmail) {
            validator.validateField('phone', values.phone, [
              createRequiredValidator('邮箱'),
              validateEmail,
            ]);
          } else {
            validator.validateField('phone', values.phone, [
              createRequiredValidator('手机号'),
              validatePhone,
            ]);
          }

          // 验证密码
          validator.validateField('password', values.password, [createRequiredValidator('密码')]);

          // 如果有错误，显示错误
          if (validator.hasErrors()) {
            const errors = validator.getErrors();
            const firstError = Array.isArray(errors) ? errors[0] : Object.values(errors)[0][0];
            Alert.alert('提示', firstError);
            return;
          }

          await handleLogin(values.phone.trim(), values.password.trim());
        }}
      >
        {({ handleChange, handleBlur, handleSubmit, setFieldValue, values }) => (
          <View className="flex-1 px-4 pt-8">
            <UnifiedTextInput
              testID="login-email-input"
              placeholder="请输入邮箱账号"
              value={values.phone}
              onChangeText={handleChange('phone')}
              onBlur={handleBlur('phone')}
              autoFocus={true}
              variant="underlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              showClearButton={true}
              onClear={() => setFieldValue('phone', '')}
            />

            <UnifiedTextInput
              testID="login-password-input"
              placeholder="请输入登录密码"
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
                title="登录"
                fullWidth
                disabled={!(values.phone && values.password && values.agree)}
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
                  Alert.alert('提示', '忘记密码功能开发中');
                }}
              >
                <Text className="text-base text-primary">忘记了密码?</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Formik>
    </SafeAreaView>
  );
}

export default React.memo(LoginScreen);
