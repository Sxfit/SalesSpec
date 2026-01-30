/**
 * 认证服务单元测试
 * 覆盖登录等关键流程
 */
import { login } from '../../src/services/authService';

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    BASE_SERVER: 'https://api.example.com',
  },
}));

jest.mock('../../src/api/client', () => ({
  post: jest.fn(),
  setHttpHeader: jest.fn(),
}));

jest.mock('../../src/utils/mmkv', () => ({
  userMmkvStorage: {
    set: jest.fn(),
    getString: jest.fn(),
  },
  STORAGE_KEYS: {},
}));

jest.mock('../../src/utils/requestHeaders', () => ({
  saveAuthToken: jest.fn(),
}));

import { post } from '../../src/api/client';

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('应在后端返回有效 token 时完成登录', async () => {
      (post as jest.Mock).mockResolvedValue({
        token: 'mock-token',
        userId: 1,
        username: 'test',
        nickname: '测试',
      });

      await expect(login('test', 'password')).resolves.toBeUndefined();
      expect(post).toHaveBeenCalledWith(
        expect.stringMatching(/auth\/login/),
        expect.objectContaining({ username: 'test', password: 'password' }),
      );
    });

    it('应在用户名为空时抛出错误', async () => {
      await expect(login('', 'password')).rejects.toThrow('请输入用户名或邮箱');
      await expect(login('   ', 'password')).rejects.toThrow('请输入用户名或邮箱');
      expect(post).not.toHaveBeenCalled();
    });

    it('应在密码为空时抛出错误', async () => {
      await expect(login('user', '')).rejects.toThrow('请输入密码');
      expect(post).not.toHaveBeenCalled();
    });
  });
});
