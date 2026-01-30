/**
 * 产品模块集成测试
 * 测试产品分类、产品类型、产品管理的完整业务流程
 */

import type { ProductClassifyData } from '../../src/api/productClassify';
import { productClassifyApi } from '../../src/api/productClassify';
import type { ProductInstanceData } from '../../src/api/productInstance';
import { productInstanceApi } from '../../src/api/productInstance';
import type { ProductTypeData as ProductTypeDataType } from '../../src/api/productType';
import { productTypeApi } from '../../src/api/productType';

// Mock the client
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import { get, post } from '../../src/api/client';

describe('产品模块集成测试', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('场景1：创建完整产品流程', () => {
    test('应该能够创建产品分类、类型和实例', async () => {
      // 1. 创建产品分类
      (post as jest.Mock).mockResolvedValueOnce({ id: 'classify-1' });

      const classifyData: ProductClassifyData = {
        classifyName: '测试分类',
        classifyCode: 'TEST_CLASSIFY',
        deliveryType: 'delivery1',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        status: '启用',
      };

      const classifyResult = await productClassifyApi.addProductClassify(classifyData);
      expect(classifyResult.id).toBe('classify-1');

      // 2. 创建产品类型
      (post as jest.Mock).mockResolvedValueOnce({ id: 'type-1' });

      const typeData: ProductTypeDataType = {
        productTypeName: '测试类型',
        productTypeCode: 'TEST_TYPE',
        productTypeDesc: '类型描述',
      };

      const typeResult = await productTypeApi.addProductType(typeData);
      expect(typeResult.id).toBe('type-1');

      // 3. 创建产品实例
      (post as jest.Mock).mockResolvedValueOnce({ id: 'instance-1' });

      const instanceData: ProductInstanceData = {
        productName: '测试产品',
        productCode: 'TEST_PRODUCT',
        classifyId: 'classify-1',
        status: '启用',
      };

      const instanceResult = await productInstanceApi.addProductInstance(instanceData);
      expect(instanceResult.id).toBe('instance-1');

      // 验证所有 API 都被调用
      expect(post).toHaveBeenCalledTimes(3);
    });
  });

  describe('场景2：查询和更新产品流程', () => {
    test('应该能够查询、更新和删除产品', async () => {
      // 1. 查询产品分类列表
      (post as jest.Mock).mockResolvedValueOnce({
        page: { pageNo: 1, pageSize: 10, total: 1, pageCount: 1 },
        list: [
          { id: '1', classifyName: '分类1', classifyCode: 'CODE1' },
        ],
      });

      const classifyList = await productClassifyApi.searchProductClassifyPage({
        pageNo: 1,
        limit: 10,
      });
      expect(classifyList.list).toHaveLength(1);

      // 2. 查询产品分类详情
      (get as jest.Mock).mockResolvedValueOnce({
        id: '1',
        classifyName: '分类1',
        classifyCode: 'CODE1',
        status: '启用',
      });

      const classifyDetail = await productClassifyApi.searchProductClassifyById('1');
      expect(classifyDetail.id).toBe('1');

      // 3. 更新产品分类
      (post as jest.Mock).mockResolvedValueOnce(undefined);

      const updateData: ProductClassifyData = {
        id: '1',
        classifyName: '更新分类',
        classifyCode: 'CODE1',
        deliveryType: 'delivery1',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        status: '启用',
      };

      await productClassifyApi.updateProductClassifyById(updateData);
      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/updateProductClassifyById',
        updateData,
      );

      // 4. 删除产品分类
      (get as jest.Mock).mockResolvedValueOnce(undefined);

      await productClassifyApi.deleteProductClassifyById('1');
      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productClassify/deleteProductClassifyById',
        { params: { id: '1' } },
      );
    });
  });

  describe('场景3：枚举查询流程', () => {
    test('应该能够查询所有枚举选项', async () => {
      const mockEnumResponse = [
        { code: 'option1', value: '选项1' },
        { code: 'option2', value: '选项2' },
      ];

      // 查询交付方式枚举
      (get as jest.Mock).mockResolvedValueOnce(mockEnumResponse);
      const deliveryTypes = await productClassifyApi.searchDeliveryEnum();
      expect(deliveryTypes).toHaveLength(2);

      // 查询计费方式枚举
      (get as jest.Mock).mockResolvedValueOnce(mockEnumResponse);
      const billingMethods = await productClassifyApi.searchBillingMethodEnum();
      expect(billingMethods).toHaveLength(2);

      // 查询计费主体枚举
      (get as jest.Mock).mockResolvedValueOnce(mockEnumResponse);
      const billingEntities = await productClassifyApi.searchBillingEntityEnum();
      expect(billingEntities).toHaveLength(2);

      // 查询售卖单位枚举
      (get as jest.Mock).mockResolvedValueOnce(mockEnumResponse);
      const sellingUnits = await productClassifyApi.searchSellingUnitEnum();
      expect(sellingUnits).toHaveLength(2);

      // 验证所有枚举接口都被调用
      expect(get).toHaveBeenCalledTimes(4);
    });
  });

  describe('场景4：产品实例发布流程', () => {
    test('应该能够创建并发布产品实例', async () => {
      // 1. 创建产品实例
      (post as jest.Mock).mockResolvedValueOnce({ id: 'instance-1' });

      const instanceData: ProductInstanceData = {
        productName: '新产品',
        productCode: 'NEW001',
        classifyId: 'classify-1',
        status: '启用',
      };

      const createResult = await productInstanceApi.addProductInstance(instanceData);
      expect(createResult.id).toBe('instance-1');

      // 2. 发布产品实例
      (post as jest.Mock).mockResolvedValueOnce(undefined);

      await productInstanceApi.publishProductInstance({ id: 'instance-1' });
      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productInstance/publishProductInstance',
        { id: 'instance-1' },
      );
    });
  });

  describe('场景5：错误处理流程', () => {
    test('应该正确处理 API 错误', async () => {
      // 模拟 API 错误
      const error = new Error('Network error');
      (post as jest.Mock).mockRejectedValueOnce(error);

      const data: ProductClassifyData = {
        classifyName: '测试',
        classifyCode: 'TEST',
        deliveryType: 'delivery1',
        billingMethod: 'billing1',
        billingEntity: 'entity1',
        sellingUnit: 'unit1',
        status: '启用',
      };

      await expect(productClassifyApi.addProductClassify(data)).rejects.toThrow('Network error');
    });

    test('应该正确处理空数据', async () => {
      (post as jest.Mock).mockResolvedValueOnce({
        list: [],
        page: { pageNo: 1, pageSize: 10, total: 0, pageCount: 0 },
      });

      const result = await productClassifyApi.searchProductClassifyPage({
        pageNo: 1,
        limit: 10,
      });

      expect(result.list).toHaveLength(0);
      expect(result.page.total).toBe(0);
    });
  });
});
