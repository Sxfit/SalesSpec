/**
 * CorporationCard 组件单元测试
 */
import { ThemeProvider } from '@rneui/themed';
import { render } from '@testing-library/react-native';
import React from 'react';
import CorporationCard from '../../../../../src/screens/crm/tenant/main/components/CorporationCard';
import { fxxkTheme } from '../../../../../src/theme/rneuiTheme';

// 包装组件以提供主题
const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={fxxkTheme}>
      {component}
    </ThemeProvider>,
  );
};

describe('CorporationCard', () => {
  const mockCorporation = {
    id: '123',
    corporationName: '测试租户',
    corporationCode: 'TEST001',
    omId: 'OM123',
    serviceType: 1,
    enableStatus: 1,
    syncStatus: 1,
    approvalStatus: 1,
    region: 'CN',
    primaryCountry: '中国',
    createdTime: '2024-01-01T00:00:00Z',
    customerName: '测试客户',
    salerName: '张三',
    salerOrgName: '销售组织A',
    address: JSON.stringify({
      l1Label: '北京市',
      l2Label: '北京市',
      street: '朝阳区xxx路',
    }),
  };

  describe('基础渲染', () => {
    it('应该正确渲染租户卡片', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText('测试租户')).toBeTruthy();
    });

    it('应该显示租户编码', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText(/编码.*TEST001/)).toBeTruthy();
    });

    it('应该显示OM ID', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText(/ID.*OM123/)).toBeTruthy();
    });
  });

  describe('服务类型徽章', () => {
    it('应该显示正式租户徽章', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={{ ...mockCorporation, serviceType: 1 }} onPress={() => {}} />,
      );

      expect(getByText('正式')).toBeTruthy();
    });

    it('应该显示试用租户徽章', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={{ ...mockCorporation, serviceType: 2 }} onPress={() => {}} />,
      );

      expect(getByText('试用')).toBeTruthy();
    });

    it('应该显示测试租户徽章', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={{ ...mockCorporation, serviceType: 3 }} onPress={() => {}} />,
      );

      expect(getByText('测试')).toBeTruthy();
    });
  });

  describe('启用状态徽章', () => {
    it('应该显示正常状态', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={{ ...mockCorporation, enableStatus: 1 }} onPress={() => {}} />,
      );

      expect(getByText('正常')).toBeTruthy();
    });

    it('应该显示停用状态', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={{ ...mockCorporation, enableStatus: 2 }} onPress={() => {}} />,
      );

      expect(getByText('停用')).toBeTruthy();
    });
  });

  describe('客户和销售信息', () => {
    it('应该显示客户名称', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText('测试客户')).toBeTruthy();
    });

    it('应该显示销售人员', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText('张三')).toBeTruthy();
    });

    it('应该显示销售组织', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText('销售组织A')).toBeTruthy();
    });
  });

  describe('地址信息', () => {
    it('应该正确解析并显示地址', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={() => {}} />,
      );

      expect(getByText(/北京市/)).toBeTruthy();
    });
  });

  describe('点击事件', () => {
    it('应该响应点击事件', () => {
      const onPress = jest.fn();
      const { getByText } = renderWithTheme(
        <CorporationCard item={mockCorporation} onPress={onPress} />,
      );

      const card = getByText('测试租户').parent;
      if (card) {
        // fireEvent.press(card);
        // TODO: 测试点击事件
      }
    });
  });

  describe('边界情况', () => {
    it('应该处理空数据', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard
          item={{
            id: '123',
            corporationName: '',
            serviceType: 1,
          }}
          onPress={() => {}}
        />,
      );

      // 应该显示未知租户
      expect(getByText('未知租户')).toBeTruthy();
    });

    it('应该使用name字段作为corporationName的后备', () => {
      const { getByText } = renderWithTheme(
        <CorporationCard
          item={{
            id: '123',
            name: '备用名称',
            serviceType: 1,
          }}
          onPress={() => {}}
        />,
      );

      expect(getByText('备用名称')).toBeTruthy();
    });
  });
});
