import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import WebView from 'react-native-webview';
import client from '../../../api/client';
import { buttonWidths } from '../../../constants/sizes';
import { goBack } from '../../../navigation';

interface BrowserParams {
  url?: string;
  title?: string;
}

type BrowserRouteProp = RouteProp<{ params: BrowserParams }, 'params'>;

function Browser() {
  const route = useRoute<BrowserRouteProp>();
  const params = route.params;
  const navigation = useNavigation();

  const onNavigationStateChange = useCallback(
    (navState: { title?: string }) => {
      if (navState.title) {
        navigation.setOptions({ title: navState.title });
      }
    },
    [navigation],
  );

  const webViewSource = useMemo(() => {
    if (!params?.url) return null;
    
    const authHeader = client.defaults.headers.common.Authorization;
    return {
      uri: params.url,
      headers: {
        ...(authHeader && { Authorization: String(authHeader) }),
      },
    };
  }, [params?.url]);

  if (params?.url && webViewSource) {
    return (
      <WebView
        onNavigationStateChange={onNavigationStateChange}
        source={webViewSource}
        className="flex-1"
        startInLoadingState
        javaScriptEnabled
        domStorageEnabled
      />
    );
  }

  return (
    <View className="flex-1 justify-center items-center p-8">
      <Text className="text-base text-textSecondary mb-12 text-center">请传递网址哦</Text>
      <TouchableOpacity
        onPress={() => goBack()}
        className="bg-success mx-8 p-6 rounded-sm"
        style={{ minWidth: buttonWidths.md }}
        activeOpacity={0.8}>
        <Text className="text-2xl text-center font-bold text-white">返回</Text>
      </TouchableOpacity>
    </View>
  );
}

export default Browser;
