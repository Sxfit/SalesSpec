package com.yunfan.crm.repository;

import com.yunfan.crm.entity.LeadSource;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

/** 线索来源 Repository */
@Repository
public interface LeadSourceRepository
    extends JpaRepository<LeadSource, Long>, JpaSpecificationExecutor<LeadSource> {

  /** 根据来源名称查找(排除自身ID) */
  Optional<LeadSource> findBySourceNameAndDeletedFalse(String sourceName);

  /** 根据来源名称查找且ID不为指定值 */
  Optional<LeadSource> findBySourceNameAndIdNotAndDeletedFalse(String sourceName, Long id);
}
