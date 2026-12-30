
package com.forgelink.controller;

import com.forgelink.dto.OrderContractResponse;
import com.forgelink.dto.ContractAmendmentRequest;
import com.forgelink.dto.ContractAmendmentDecisionRequest;
import com.forgelink.dto.ContractAmendmentResponse;
import com.forgelink.service.OrderContractService;

import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders/{orderId}/contract")
public class OrderContractController {

    private final OrderContractService orderContractService;

    public OrderContractController(
            OrderContractService orderContractService) {

        this.orderContractService = orderContractService;
    }

    // GET LATEST CONTRACT
    @GetMapping
    public ResponseEntity<OrderContractResponse> getContract(
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                orderContractService.getContract(
                        orderId,
                        authentication
                )
        );
    }

    // DOWNLOAD LATEST CONTRACT PDF
    @GetMapping("/download")
    public ResponseEntity<byte[]> downloadContract(
            @PathVariable Long orderId,
            Authentication authentication) {

        byte[] pdf = orderContractService.downloadContract(
                orderId,
                authentication
        );

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=ForgeLink-Contract-Order-"
                                + orderId + ".pdf"
                )
                .body(pdf);
    }
    @GetMapping("/versions")
public ResponseEntity<List<OrderContractResponse>> getContractVersions(
        @PathVariable Long orderId,
        Authentication authentication) {

    return ResponseEntity.ok(
            orderContractService.getContractVersions(orderId, authentication)
    );
}
    @GetMapping("/versions/{version}/download")
public ResponseEntity<byte[]> downloadContractVersion(
        @PathVariable Long orderId,
        @PathVariable Integer version,
        Authentication authentication) {

    byte[] pdf = orderContractService.downloadContractVersion(
            orderId, version, authentication
    );

    return ResponseEntity.ok()
            .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=ForgeLink-Contract-Order-"
                            + orderId + "-V" + version + ".pdf"
            )
            .contentType(MediaType.APPLICATION_PDF)
            .body(pdf);
}

    // ACCEPT LATEST CONTRACT VERSION
    @PostMapping("/accept")
    public ResponseEntity<OrderContractResponse> acceptContract(
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                orderContractService.acceptContract(
                        orderId,
                        authentication
                )
        );
    }

    // PROPOSE AMENDMENT
    @PostMapping("/amendments")
    public ResponseEntity<ContractAmendmentResponse> proposeAmendment(
            @PathVariable Long orderId,
            @Valid @RequestBody ContractAmendmentRequest request,
            Authentication authentication) {

        ContractAmendmentResponse response =
                orderContractService.proposeAmendment(
                        orderId,
                        request,
                        authentication
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // APPROVE OR REJECT AMENDMENT
    @PostMapping("/amendments/{amendmentId}/decision")
    public ResponseEntity<ContractAmendmentResponse> decideAmendment(
            @PathVariable Long orderId,
            @PathVariable Long amendmentId,
            @Valid @RequestBody ContractAmendmentDecisionRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                orderContractService.decideAmendment(
                        orderId,
                        amendmentId,
                        request,
                        authentication
                )
        );
    }

    // GET AMENDMENT HISTORY
    @GetMapping("/amendments")
    public ResponseEntity<List<ContractAmendmentResponse>>
            getAmendmentHistory(
                    @PathVariable Long orderId,
                    Authentication authentication) {

        return ResponseEntity.ok(
                orderContractService.getAmendmentHistory(
                        orderId,
                        authentication
                )
        );
    }
}
