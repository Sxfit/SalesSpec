package com.yunfan.crm.common.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 统一响应体
 *
 * @param <T> 数据类型
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

  /** 业务状态码 */
  private Integer code;

  /** 提示信息 */
  private String message;

  /** 数据体 */
  private T data;

  /** 成功响应 */
  public static <T> ApiResponse<T> success(T data) {
    return new ApiResponse<>(200, "ok", data);
  }

  /** 成功响应(无数据) */
  public static <T> ApiResponse<T> success() {
    return success(null);
  }

  /** 成功响应(自定义消息) */
  public static <T> ApiResponse<T> success(String message, T data) {
    return new ApiResponse<>(200, message, data);
  }

  /** 失败响应 */
  public static <T> ApiResponse<T> error(Integer code, String message) {
    return new ApiResponse<>(code, message, null);
  }

  /** 失败响应(默认500) */
  public static <T> ApiResponse<T> error(String message) {
    return error(500, message);
  }

  /** 业务错误响应 */
  public static <T> ApiResponse<T> businessError(String message) {
    return error(400, message);
  }
}
