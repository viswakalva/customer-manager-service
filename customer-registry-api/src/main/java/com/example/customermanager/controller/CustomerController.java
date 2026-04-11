package com.example.customermanager.controller;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.dto.CustomerResponse;
import com.example.customermanager.dto.CustomerRevisionResponse;
import com.example.customermanager.dto.UpdateCustomerRequest;
import com.example.customermanager.service.CustomerAuditService;
import com.example.customermanager.service.CustomerService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private static final Logger log = LoggerFactory.getLogger(CustomerController.class);

    private final CustomerService customerService;
    private final CustomerAuditService customerAuditService;

    public CustomerController(CustomerService customerService,
                              CustomerAuditService customerAuditService) {
        this.customerService = customerService;
        this.customerAuditService = customerAuditService;
    }

    @PostMapping
    public ResponseEntity<CustomerResponse> createCustomer(@Valid @RequestBody CreateCustomerRequest request) {
        log.info("POST /api/v1/customers — creating customer: {} {}", request.getFirstName(), request.getLastName());
        CustomerResponse response = customerService.createCustomer(request);
        log.info("POST /api/v1/customers — 201 Created, id={}", response.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<CustomerResponse>> getAllCustomers() {
        log.info("GET /api/v1/customers — fetching all customers");
        List<CustomerResponse> customers = customerService.getAllCustomers();
        log.info("GET /api/v1/customers — 200 OK, count={}", customers.size());
        return ResponseEntity.ok(customers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerResponse> getCustomerById(@PathVariable String id) {
        log.info("GET /api/v1/customers/{} — fetching customer", id);
        CustomerResponse response = customerService.getCustomerById(id);
        log.debug("GET /api/v1/customers/{} — 200 OK", id);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable String id,
            @Valid @RequestBody UpdateCustomerRequest request) {
        log.info("PATCH /api/v1/customers/{} — updating customer", id);
        CustomerResponse response = customerService.updateCustomer(id, request);
        log.info("PATCH /api/v1/customers/{} — 200 OK", id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<CustomerRevisionResponse>> getCustomerHistory(@PathVariable String id) {
        log.info("GET /api/v1/customers/{}/history — fetching audit history", id);
        List<CustomerRevisionResponse> history = customerAuditService.getHistory(id);
        log.info("GET /api/v1/customers/{}/history — 200 OK, revisions={}", id, history.size());
        return ResponseEntity.ok(history);
    }
}
