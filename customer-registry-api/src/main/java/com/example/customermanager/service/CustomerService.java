package com.example.customermanager.service;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.dto.CustomerResponse;
import com.example.customermanager.dto.UpdateCustomerRequest;
import com.example.customermanager.exception.CustomerNotFoundException;
import com.example.customermanager.model.Customer;
import com.example.customermanager.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Transactional
    public CustomerResponse createCustomer(CreateCustomerRequest request) {
        log.info("Creating customer: {} {}", request.getFirstName(), request.getLastName());
        Customer customer = new Customer(
                request.getFirstName().trim(),
                request.getLastName().trim(),
                request.getDateOfBirth()
        );
        Customer saved = customerRepository.save(customer);
        log.info("Customer created with id={}", saved.getId());
        return new CustomerResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAllCustomers() {
        log.debug("Fetching all customers ordered by createdAt desc");
        List<CustomerResponse> result = customerRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(CustomerResponse::new)
                .toList();
        log.debug("Fetched {} customer(s)", result.size());
        return result;
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(String id) {
        log.debug("Fetching customer id={}", id);
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Customer not found: id={}", id);
                    return new CustomerNotFoundException(id);
                });
        return new CustomerResponse(customer);
    }

    @Transactional
    public CustomerResponse updateCustomer(String id, UpdateCustomerRequest request) {
        if (request.isEmpty()) {
            log.warn("Update rejected for customer id={}: no fields provided", id);
            throw new IllegalArgumentException("At least one field must be provided for update");
        }
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Customer not found for update: id={}", id);
                    return new CustomerNotFoundException(id);
                });

        if (request.getFirstName() != null) {
            customer.setFirstName(request.getFirstName().trim());
        }
        if (request.getLastName() != null) {
            customer.setLastName(request.getLastName().trim());
        }
        if (request.getDateOfBirth() != null) {
            customer.setDateOfBirth(request.getDateOfBirth());
        }

        log.info("Updated customer id={}", id);
        return new CustomerResponse(customerRepository.save(customer));
    }
}
