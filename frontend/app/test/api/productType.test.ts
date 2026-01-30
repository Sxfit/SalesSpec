/**
 * 产品类型 API 单元测试
 */

import type {
    ProductTypeData,
    ProductTypeDetail,
    ProductTypePageQuery,
} from '../../src/api/productType';
import { productTypeApi } from '../../src/api/productType';

// Mock the client
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import { get, post } from '../../src/api/client';

describe('productTypeApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchProductTypePage', () => {
    it('应该正确调用分页查询接口', async () => {
      const mockResponse = {
        page: { pageNo: 1, pageSize: 10, total: 2, pageCount: 1 },
        list: [
          { id: '1', productTypeName: '类型1', productTypeCode: 'TYPE1' },
          { id: '2', productTypeName: '类型2', productTypeCode: 'TYPE2' },
        ],
      };

      (post as jest.Mock).mockResolvedValue(mockResponse);

      const query: ProductTypePageQuery = {
        pageNo: 1,
        limit: 10,
        productTypeName: '测试',
      };

      const result = await productTypeApi.searchProductTypePage(query);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productType/searchProductTypePage',
        query,
      );
      expect(result.list).toHaveLength(2);
      expect(result.page.total).toBe(2);
    });
  });

  describe('searchProductTypeById', () => {
    it('应该正确调用根据ID查询接口', async () => {
      const mockResponse: ProductTypeDetail = {
        id: '1',
        productTypeName: '测试类型',
        productTypeCode: 'TEST001',
        productTypeDesc: '类型描述',
        ext: {},
      };

      (get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await productTypeApi.searchProductTypeById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productType/searchProductTypeById',
        { params: { id: '1' } },
      );
      expect(result.id).toBe('1');
      expect(result.productTypeName).toBe('测试类型');
    });
  });

  describe('addProductType', () => {
    it('应该正确调用新增接口', async () => {
      const mockResponse = { id: 'new-id' };
      (post as jest.Mock).mockResolvedValue(mockResponse);

      const data: ProductTypeData = {
        productTypeName: '新类型',
        productTypeCode: 'NEW001',
        productTypeDesc: '新类型描述',
      };

      const result = await productTypeApi.addProductType(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productType/addProductType',
        data,
      );
      expect(result.id).toBe('new-id');
    });
  });

  describe('updateProductTypeById', () => {
    it('应该正确调用更新接口', async () => {
      (post as jest.Mock).mockResolvedValue(undefined);

      const data: ProductTypeData = {
        id: '1',
        productTypeName: '更新类型',
        productTypeCode: 'UPD001',
        productTypeDesc: '更新描述',
      };

      await productTypeApi.updateProductTypeById(data);

      expect(post).toHaveBeenCalledWith(
        '/sales-backend-shop/productType/updateProductTypeById',
        data,
      );
    });
  });

  describe('deleteProductTypeById', () => {
    it('应该正确调用删除接口', async () => {
      (get as jest.Mock).mockResolvedValue(undefined);

      await productTypeApi.deleteProductTypeById('1');

      expect(get).toHaveBeenCalledWith(
        '/sales-backend-shop/productType/deleteProductTypeById',
        { params: { id: '1' } },
      );
    });
  });
});
