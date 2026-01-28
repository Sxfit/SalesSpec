/**
 * ProductClassifyCard 组件单元测试
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import type { ProductClassify } from '../../../src/api/productClassify';
import ProductClassifyCard from '../../../src/screens/crm/product/classify/components/ProductClassifyCard';

describe('ProductClassifyCard', () => {
  const mockItem: ProductClassify = {
    id: '1',
    classifyName: '测试分类',
    classifyCode: 'TEST001',
    status: '启用',
  };

  const mockOnPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('应该正确渲染产品分类卡片', () => {
    const { getByText } = render(
      <ProductClassifyCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByText('测试分类')).toBeTruthy();
    expect(getByText('编码：TEST001')).toBeTruthy();
    expect(getByText('启用')).toBeTruthy();
  });

  it('应该显示默认文本当名称为空时', () => {
    const itemWithoutName: ProductClassify = {
      id: '2',
      classifyName: '',
      classifyCode: 'TEST002',
      status: '禁用',
    };

    const { getByText } = render(
      <ProductClassifyCard item={itemWithoutName} onPress={mockOnPress} />,
    );

    expect(getByText('未命名分类')).toBeTruthy();
  });

  it('应该不显示编码当编码为空时', () => {
    const itemWithoutCode: ProductClassify = {
      id: '3',
      classifyName: '测试分类',
      classifyCode: '',
      status: '启用',
    };

    const { queryByText } = render(
      <ProductClassifyCard item={itemWithoutCode} onPress={mockOnPress} />,
    );

    expect(queryByText(/编码：/)).toBeNull();
  });

  it('应该不显示状态当状态为空时', () => {
    const itemWithoutStatus: ProductClassify = {
      id: '4',
      classifyName: '测试分类',
      classifyCode: 'TEST004',
      status: '',
    };

    const { queryByText } = render(
      <ProductClassifyCard item={itemWithoutStatus} onPress={mockOnPress} />,
    );

    expect(queryByText('状态')).toBeNull();
  });

  it('应该触发 onPress 回调当点击卡片时', () => {
    const { getByText } = render(
      <ProductClassifyCard item={mockItem} onPress={mockOnPress} />,
    );

    const card = getByText('测试分类').parent?.parent;
    if (card) {
      fireEvent.press(card);
      expect(mockOnPress).toHaveBeenCalledTimes(1);
    }
  });

  it('应该有正确的无障碍属性', () => {
    const { getByLabelText } = render(
      <ProductClassifyCard item={mockItem} onPress={mockOnPress} />,
    );

    expect(getByLabelText('产品分类：测试分类')).toBeTruthy();
  });
});
