package com.example.customermanager.service;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.dto.CustomerResponse;
import com.example.customermanager.dto.UpdateCustomerRequest;
import com.example.customermanager.exception.CustomerNotFoundException;
import com.example.customermanager.model.Customer;
import com.example.customermanager.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @InjectMocks
    private CustomerService customerService;

    private Customer sampleCustomer;

    private static final String SAMPLE_ID = "01JRXYZ1234567890ABCDEFGH";
    private static final String NOT_FOUND_ID = "01JRXYZ0000000000NOTFOUND";

    @BeforeEach
    void setUp() {
        sampleCustomer = new Customer("Jane", "Doe", LocalDate.of(1990, 5, 15));
        setId(sampleCustomer, SAMPLE_ID);
        setCreatedAt(sampleCustomer, LocalDateTime.now());
    }

    @Test
    void createCustomer_shouldPersistAndReturnResponse() {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("Jane");
        request.setLastName("Doe");
        request.setDateOfBirth(LocalDate.of(1990, 5, 15));

        when(customerRepository.save(any(Customer.class))).thenReturn(sampleCustomer);

        CustomerResponse response = customerService.createCustomer(request);

        assertThat(response.getFirstName()).isEqualTo("Jane");
        assertThat(response.getLastName()).isEqualTo("Doe");
        assertThat(response.getDateOfBirth()).isEqualTo(LocalDate.of(1990, 5, 15));
        verify(customerRepository).save(any(Customer.class));
    }

    @Test
    void createCustomer_shouldTrimWhitespace() {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("  Jane  ");
        request.setLastName("  Doe  ");
        request.setDateOfBirth(LocalDate.of(1990, 5, 15));

        when(customerRepository.save(any(Customer.class))).thenAnswer(inv -> {
            Customer c = inv.getArgument(0);
            setId(c, SAMPLE_ID);
            setCreatedAt(c, LocalDateTime.now());
            return c;
        });

        CustomerResponse response = customerService.createCustomer(request);

        assertThat(response.getFirstName()).isEqualTo("Jane");
        assertThat(response.getLastName()).isEqualTo("Doe");
    }

    @Test
    void getAllCustomers_shouldReturnMappedList() {
        when(customerRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(sampleCustomer));

        List<CustomerResponse> result = customerService.getAllCustomers();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(SAMPLE_ID);
    }

    @Test
    void getCustomerById_shouldReturnCustomer_whenFound() {
        when(customerRepository.findById(SAMPLE_ID)).thenReturn(Optional.of(sampleCustomer));

        CustomerResponse response = customerService.getCustomerById(SAMPLE_ID);

        assertThat(response.getId()).isEqualTo(SAMPLE_ID);
        assertThat(response.getFirstName()).isEqualTo("Jane");
    }

    @Test
    void getCustomerById_shouldThrow_whenNotFound() {
        when(customerRepository.findById(NOT_FOUND_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> customerService.getCustomerById(NOT_FOUND_ID))
                .isInstanceOf(CustomerNotFoundException.class)
                .hasMessageContaining(NOT_FOUND_ID);
    }

    @Test
    void customerResponse_shouldCalculateAgeCorrectly() {
        LocalDate dob = LocalDate.now().minusYears(30);
        Customer customer = new Customer("Test", "User", dob);
        setId(customer, "01JRXYZ00000000000000AGE0");
        setCreatedAt(customer, LocalDateTime.now());

        when(customerRepository.findById("01JRXYZ00000000000000AGE0")).thenReturn(Optional.of(customer));

        CustomerResponse response = customerService.getCustomerById("01JRXYZ00000000000000AGE0");
        assertThat(response.getAge()).isEqualTo(30);
    }

    @Test
    void updateCustomer_shouldApplyOnlyProvidedFields() {
        when(customerRepository.findById(SAMPLE_ID)).thenReturn(Optional.of(sampleCustomer));
        when(customerRepository.save(any(Customer.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setFirstName("Janet");
        // lastName and dateOfBirth deliberately omitted

        CustomerResponse response = customerService.updateCustomer(SAMPLE_ID, request);

        assertThat(response.getFirstName()).isEqualTo("Janet");
        assertThat(response.getLastName()).isEqualTo("Doe");  // unchanged
        assertThat(response.getDateOfBirth()).isEqualTo(LocalDate.of(1990, 5, 15));  // unchanged
    }

    @Test
    void updateCustomer_shouldThrow_whenNotFound() {
        when(customerRepository.findById(NOT_FOUND_ID)).thenReturn(Optional.empty());

        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setFirstName("Janet");

        assertThatThrownBy(() -> customerService.updateCustomer(NOT_FOUND_ID, request))
                .isInstanceOf(CustomerNotFoundException.class)
                .hasMessageContaining(NOT_FOUND_ID);
    }

    @Test
    void updateCustomer_shouldTrimWhitespace() {
        when(customerRepository.findById(SAMPLE_ID)).thenReturn(Optional.of(sampleCustomer));
        when(customerRepository.save(any(Customer.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setFirstName("  Janet  ");

        CustomerResponse response = customerService.updateCustomer(SAMPLE_ID, request);
        assertThat(response.getFirstName()).isEqualTo("Janet");
    }

    @Test
    void updateCustomer_shouldThrow_whenAllFieldsAreNull() {
        UpdateCustomerRequest request = new UpdateCustomerRequest();
        // all fields null → isEmpty() == true

        assertThatThrownBy(() -> customerService.updateCustomer(SAMPLE_ID, request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("At least one field must be provided");
    }

    // Reflection helpers to set package-private / @PrePersist-set fields in tests
    private void setId(Customer customer, String id) {
        try {
            var field = Customer.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(customer, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private void setCreatedAt(Customer customer, LocalDateTime value) {
        try {
            var field = Customer.class.getDeclaredField("createdAt");
            field.setAccessible(true);
            field.set(customer, value);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
