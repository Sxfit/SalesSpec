/**
 * 结果查询（导出结果）相关 API
 * 提供文件导出和下载功能
 * 基础路径: /sales-backend-shop
 */
import { get } from './client';

/**
 * 下载文件参数
 */
export interface DownloadFileQuery {
  fileId: string;                     // 文件ID（查询参数，具体字段以后端为准）
  [key: string]: unknown;
}

/**
 * 文件下载信息
 */
export interface FileDownloadInfo {
  downloadUrl: string;                // 文件下载地址
  [key: string]: unknown;
}

/**
 * 结果查询 API
 * 模块基础路径: /sales-backend-shop
 */
export const resultQueryApi = {
  /**
   * 获取导出文件下载链接
   * GET /sales-backend-shop/profit/downloadFile
   * 此接口常与清算、返佣等导出操作配合使用
   * @param query - 查询参数
   * @returns 文件下载信息
   */
  downloadFile: (query: DownloadFileQuery): Promise<FileDownloadInfo> =>
    get('/sales-backend-shop/profit/downloadFile', { params: query }),
};
