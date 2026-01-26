package com.yunfan.crm.dto;

import java.util.List;
import lombok.Data;

/** 分页响应 */
@Data
public class PageResponse<T> {

  /** 数据列表 */
  private List<T> records;

  /** 总记录数 */
  private Long total;

  /** 当前页 */
  private Long current;

  /** 每页大小 */
  private Long size;

  /** 总页数 */
  private Long pages;

  public static <T> PageResponse<T> of(List<T> records, Long total, Long current, Long size) {
    PageResponse<T> response = new PageResponse<>();
    response.setRecords(records);
    response.setTotal(total);
    response.setCurrent(current);
    response.setSize(size);
    response.setPages((total + size - 1) / size);
    return response;
  }
}
