
package com.forgelink.repository;

import com.forgelink.entity.ProductionEvidence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductionEvidenceRepository
        extends JpaRepository<ProductionEvidence, Long> {

    List<ProductionEvidence>
    findBySubmission_SubmissionIdOrderByUploadedAtAsc(
            Long submissionId
    );

    boolean existsBySubmission_SubmissionId(Long submissionId);
}
