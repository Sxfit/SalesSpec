declare module 'react-native-config' {
  export interface NativeConfig {
    BUNDLE_ENV: string;
    APP_VERSION: string;
    APP_NAME: string; 
    APP_ID: string;
    VERSION_CODE: string;
    PRODUCT_BUNDLE_IDENTIFIER: string;
    BASE_SERVER: string;
    LOGIN_USERNAME: string;
    LOGIN_PASSWORD: string;
    USER_PROTOCOL_URL: string;
    PRIVATE_PROTOCOL_URL: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
