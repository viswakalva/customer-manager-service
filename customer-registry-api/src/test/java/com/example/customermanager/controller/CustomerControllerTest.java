package com.example.customermanager.controller;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.dto.CustomerResponse;
import com.example.customermanager.dto.UpdateCustomerRequest;
import com.example.customermanager.exception.CustomerNotFoundException;
import com.example.customermanager.exception.GlobalExceptionHandler;
import com.example.customermanager.model.Customer;
import com.example.customermanager.service.CustomerAuditService;
import com.example.customermanager.service.CustomerService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class CustomerControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private CustomerService customerService;

    @Mock
    private CustomerAuditService customerAuditService;

    @InjectMocks
    private CustomerController customerController;

    private CustomerResponse sampleResponse;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders.standaloneSetup(customerController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());

        Customer customer = new Customer("Jane", "Doe", LocalDate.of(1990, 5, 15));
        var idField = Customer.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(customer, "01JRXYZ1234567890ABCDEFGH");
        var createdAtField = Customer.class.getDeclaredField("createdAt");
        createdAtField.setAccessible(true);
        createdAtField.set(customer, LocalDateTime.now());

        sampleResponse = new CustomerResponse(customer);
    }

    @Test
    void POST_customers_shouldReturn201_withValidPayload() throws Exception {
        when(customerService.createCustomer(any())).thenReturn(sampleResponse);

        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("Jane");
        request.setLastName("Doe");
        request.setDateOfBirth(LocalDate.of(1990, 5, 15));

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName").value("Jane"))
                .andExpect(jsonPath("$.lastName").value("Doe"))
                .andExpect(jsonPath("$.id").value("01JRXYZ1234567890ABCDEFGH"));
    }

    @Test
    void POST_customers_shouldReturn400_whenFirstNameBlank() throws Exception {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("");
        request.setLastName("Doe");
        request.setDateOfBirth(LocalDate.of(1990, 5, 15));

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.firstName").exists());
    }

    @Test
    void POST_customers_shouldReturn400_whenDateOfBirthIsNull() throws Exception {
        String body = """
                {"firstName":"Jane","lastName":"Doe","dateOfBirth":null}
                """;

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void POST_customers_shouldReturn400_whenDateOfBirthIsFuture() throws Exception {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("Jane");
        request.setLastName("Doe");
        request.setDateOfBirth(LocalDate.now().plusDays(1));

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists());
    }

    @Test
    void GET_customers_shouldReturn200_withList() throws Exception {
        when(customerService.getAllCustomers()).thenReturn(List.of(sampleResponse));

        mockMvc.perform(get("/api/v1/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].firstName").value("Jane"));
    }

    @Test
    void GET_customers_shouldReturn200_withEmptyList() throws Exception {
        when(customerService.getAllCustomers()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void GET_customers_byId_shouldReturn200_whenFound() throws Exception {
        when(customerService.getCustomerById("01JRXYZ1234567890ABCDEFGH")).thenReturn(sampleResponse);

        mockMvc.perform(get("/api/v1/customers/01JRXYZ1234567890ABCDEFGH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("01JRXYZ1234567890ABCDEFGH"));
    }

    @Test
    void GET_customers_byId_shouldReturn404_whenNotFound() throws Exception {
        when(customerService.getCustomerById("01JRXYZ0000000000NOTFOUND")).thenThrow(new CustomerNotFoundException("01JRXYZ0000000000NOTFOUND"));

        mockMvc.perform(get("/api/v1/customers/01JRXYZ0000000000NOTFOUND"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Customer Not Found"));
    }

    @Test
    void PATCH_customers_shouldReturn200_withPartialUpdate() throws Exception {
        when(customerService.updateCustomer(any(), any())).thenReturn(sampleResponse);

        mockMvc.perform(patch("/api/v1/customers/01JRXYZ1234567890ABCDEFGH")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Janet\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("01JRXYZ1234567890ABCDEFGH"));
    }

    @Test
    void PATCH_customers_shouldReturn404_whenNotFound() throws Exception {
        when(customerService.updateCustomer(any(), any()))
                .thenThrow(new CustomerNotFoundException("01JRXYZ0000000000NOTFOUND"));

        mockMvc.perform(patch("/api/v1/customers/01JRXYZ0000000000NOTFOUND")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Janet\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Customer Not Found"));
    }

    @Test
    void PATCH_customers_shouldReturn400_whenFirstNameTooLong() throws Exception {
        String tooLong = "A".repeat(101);

        mockMvc.perform(patch("/api/v1/customers/01JRXYZ1234567890ABCDEFGH")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"" + tooLong + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.firstName").exists());
    }

    @Test
    void POST_customers_shouldReturn400_whenJsonIsMalformed() throws Exception {
        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Bad Request"));
    }

    @Test
    void POST_customers_shouldReturn400_whenDateOfBirthIsInvalidFormat() throws Exception {
        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Jane\",\"lastName\":\"Doe\",\"dateOfBirth\":\"not-a-date\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Bad Request"));
    }

    @Test
    void PATCH_customers_shouldReturn400_whenBodyIsEmpty() throws Exception {
        when(customerService.updateCustomer(any(), any()))
                .thenThrow(new IllegalArgumentException("At least one field must be provided for update"));

        mockMvc.perform(patch("/api/v1/customers/01JRXYZ1234567890ABCDEFGH")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("At least one field must be provided for update"));
    }
}
