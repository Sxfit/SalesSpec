import { ajax } from '@/api';
import { type Rule } from 'antd/es/form';

/**
 * 检测账号是否重复
 * @param message
 */
export function account(message = '账号重复！'): Rule {
  return {
    validator: async (_rule: Rule, value: string) => {
      const res = await ajax.get('/users/account', { account: value });
      if (res) throw Error(message);
    },
  };
}

export function passwordLength(message = '密码长度必须在8-50位之间'): Rule {
  return {
    validator: async (_rule: Rule, value: string) => {
      if (!value) return Promise.resolve();

      if (value.length < 8 || value.length > 50) {
        return Promise.reject(new Error(message));
      }
      return Promise.resolve();
    },
  };
}

export function passwordStrength(
  message = '密码必须包含大小写字母和数字',
): Rule {
  return {
    validator: async (_rule: Rule, value: string) => {
      if (!value) return Promise.resolve();
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(value)) {
        return Promise.reject(new Error(message));
      }
      return Promise.resolve();
    },
  };
}
