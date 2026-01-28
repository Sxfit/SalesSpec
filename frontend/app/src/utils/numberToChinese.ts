/**
 * 数字转人民币大写工具函数
 */

/**
 * 将数字金额转换为人民币大写
 * @param amount - 金额数字
 * @returns 人民币大写字符串
 * @example
 * numberToChineseAmount(123456.78) // 返回 "壹拾贰万叁仟肆佰伍拾陆元柒角捌分"
 * numberToChineseAmount(100) // 返回 "壹佰元整"
 * numberToChineseAmount(0) // 返回 "零元整"
 */
export function numberToChineseAmount(amount: number | string): string {
  // 处理输入
  const num = typeof amount === 'string' ? Number.parseFloat(amount) : amount;

  // 处理无效输入
  if (Number.isNaN(num) || num < 0) {
    return '零元整';
  }

  // 处理零
  if (num === 0) {
    return '零元整';
  }

  // 处理超大金额（大于千万亿，即 10^16）
  if (num >= 1e16) {
    return '金额过大';
  }

  // 中文数字
  const cnNums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  // 基本单位
  const cnIntRadice = ['', '拾', '佰', '仟'];
  // 对应整数部分扩展单位
  const cnIntUnits = ['', '万', '亿', '兆'];
  // 对应小数部分单位
  const cnDecUnits = ['角', '分'];
  // 整数金额时后面跟的字符
  const cnInteger = '整';
  // 整型完以后的单位
  const cnIntLast = '元';
  // 最大处理的数字（千万亿）
  const maxNum = 9_999_999_999_999.99;

  // 金额整数部分
  let integerNum: number;
  // 金额小数部分
  let decimalNum: number;
  // 输出的中文金额字符串
  let chineseStr = '';

  if (num >= maxNum) {
    return '金额过大';
  }

  // 转换为字符串
  const money = num.toFixed(2);
  const parts = money.split('.');

  // 获取整数部分
  integerNum = Number.parseInt(parts[0], 10);
  // 获取小数部分
  decimalNum = Number.parseInt(parts[1], 10);

  // 处理整数部分
  if (integerNum > 0) {
    let zeroCount = 0;
    const intLen = integerNum.toString().length;

    for (let i = 0; i < intLen; i++) {
      const n = integerNum.toString().substring(i, i + 1);
      const p = intLen - i - 1;
      const q = Math.floor(p / 4);
      const m = p % 4;

      if (n === '0') {
        // 记录连续的零数位
        zeroCount += 1;
      } else {
        if (zeroCount > 0) {
          chineseStr += cnNums[0];
        }
        zeroCount = 0;
        chineseStr += cnNums[Number.parseInt(n, 10)] + cnIntRadice[m];
      }

      if (m === 0 && zeroCount < 4) {
        chineseStr += cnIntUnits[q];
      }
    }

    chineseStr += cnIntLast;
  } else {
    // 整数部分为0
    chineseStr = cnNums[0] + cnIntLast;
  }

  // 处理小数部分
  if (decimalNum > 0) {
    const decStr = decimalNum.toString();
    for (let i = 0; i < decStr.length && i < 2; i++) {
      const n = decStr.substring(i, i + 1);
      if (n !== '0') {
        chineseStr += cnNums[Number.parseInt(n, 10)] + cnDecUnits[i];
      }
    }
  } else {
    // 小数部分为0
    chineseStr += cnInteger;
  }

  return chineseStr;
}

