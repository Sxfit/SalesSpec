import { useMemoizedFn, useMount } from 'ahooks';
import React, { lazy, useCallback } from 'react';
import { BackHandler, Linking, Modal, Text, TouchableHighlight, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useMMKVBoolean } from 'react-native-mmkv';
import './global.css';
import { withSuspense } from './src/components/LoadingFallback';
import { PROTOCOL_URLS } from './src/constants/config';
import { colors } from './src/theme';
import { STORAGE_KEYS } from './src/utils/mmkv';

const App = withSuspense(lazy(() => import('./src')));

/**
 * 协议同意对话框组件
 */
interface ProtocolAgreementDialogProps {
  onAgree: () => void;
  onDisagree: () => void;
}

function ProtocolAgreementDialog({ onAgree, onDisagree }: ProtocolAgreementDialogProps) {
  const handleOpenProtocol = useCallback((type: 'user' | 'private') => {
    const url = type === 'user' ? PROTOCOL_URLS.USER : PROTOCOL_URLS.PRIVATE;
    Linking.openURL(url).catch(() => {
      // TODO:静默处理链接打开失败
    });
  }, []);

  return (
    <Modal
      animationType="fade"
      transparent
      visible
      hardwareAccelerated
      onRequestClose={onDisagree}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="m-6 bg-white rounded-2xl w-[90%] max-w-[400px] shadow-lg">
          <View className="p-6">
            <Text className="text-lg font-semibold text-center mb-6 text-text">
              服务协议和隐私政策
            </Text>

            <View className="mb-6">
              <Text className="text-sm leading-[22px] text-text mb-4">
                为了更好地保护您的隐私和信息安全,根据国家相关法律规定和国家标准更新了
                <Text
                  className="text-primary underline"
                  onPress={() => handleOpenProtocol('user')}
                >
                  《服务协议》
                </Text>
                及
                <Text
                  className="text-primary underline"
                  onPress={() => handleOpenProtocol('private')}
                >
                  《隐私政策》
                </Text>
                ,特向您说明:
              </Text>

              <View className="mb-4">
                <Text className="text-sm leading-[22px] text-text mb-2">
                  1. 为向您提供基本服务,我们会遵循正当、合法、必要的原则收集和使用必要的信息。
                </Text>
                <Text className="text-sm leading-[22px] text-text mb-2">
                  2. 未经您的授权同意,我们不会将您的信息共享给第三方或用于您未授权的其他用途。
                </Text>
                <Text className="text-sm leading-[22px] text-text mb-2">
                  3. 我们会采用业界先进的安全措施保护您的信息安全。
                </Text>
              </View>

              <Text className="text-sm leading-[22px] text-text">
                您在点击同意前,请您务必审慎阅读,并充分理解协议条款内容,确认同意后即可开启纷享销客服务。
              </Text>
            </View>
          </View>

          <View className="flex-row border-t border-divider mt-2 pt-0">
            <TouchableHighlight
              className="flex-1 py-4 items-center justify-center bg-white rounded-2xl"
              underlayColor="#f5f5f5"
              onPress={onDisagree}
            >
              <Text className="text-base text-textSecondary">不同意并退出</Text>
            </TouchableHighlight>
            <View className="w-px bg-divider" />
            <TouchableHighlight
              className="flex-1 py-4 items-center justify-center"
              testID='privacy-policy-agree-button'
              underlayColor={colors.primaryDark}
              onPress={onAgree}
            >
              <Text className="text-base font-semibold text-primary">同意并继续</Text>
            </TouchableHighlight>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * 根组件
 * 处理用户协议确认和应用初始化
 */
export default function RootApp() {
  const [agree, setAgree] = useMMKVBoolean(STORAGE_KEYS.USER_AGREE);

  useMount(() => {
    BootSplash.hide({ fade: true });
  });

  const handleAgree = useMemoizedFn(() => {
    setAgree(true);
  });

  const handleDisagree = useCallback(() => {
    BackHandler.exitApp();
  }, []);

  // #region agent log
  const logAgree = () => {
    fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'App.tsx:RootApp',
        message: 'render branch',
        data: { agree: !!agree },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        hypothesisId: 'H2',
      }),
    }).catch(() => {});
  };
  logAgree();
  // #endregion

  // 已同意协议，显示应用
  if (agree) {
    return <App />;
  }

  // 未同意协议，显示协议对话框

  return (
    <ProtocolAgreementDialog
      onAgree={handleAgree}
      onDisagree={handleDisagree}
    />
  );
}
