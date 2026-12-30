
package com.forgelink.repository;

import com.forgelink.entity.ProductionStageHistory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductionStageHistoryRepository
        extends JpaRepository<ProductionStageHistory, Long> {

    List<ProductionStageHistory>
    findByProductionTracking_ProductionIdOrderByChangedAtAsc(
            Long productionId
    );
}
