package com.example.customermanager.integration;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.repository.CustomerRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CustomerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository customerRepository;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
    }

    @Test
    void createAndRetrieveCustomer_fullRoundTrip() throws Exception {
        CreateCustomerRequest request = buildRequest("Alice", "Smith", LocalDate.of(1985, 3, 20));

        // Create
        String responseBody = mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isString())
                .andExpect(jsonPath("$.firstName").value("Alice"))
                .andExpect(jsonPath("$.lastName").value("Smith"))
                .andExpect(jsonPath("$.age").isNumber())
                .andReturn()
                .getResponse()
                .getContentAsString();

        // Parse the returned ULID
        String id = objectMapper.readTree(responseBody).get("id").asText();

        // Retrieve by id
        mockMvc.perform(get("/api/v1/customers/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Alice"));

        // Retrieve in list
        mockMvc.perform(get("/api/v1/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[?(@.id == '" + id + "')].firstName", contains("Alice")));
    }

    @Test
    void createCustomer_shouldPersistToDatabase() throws Exception {
        long countBefore = customerRepository.count();

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                buildRequest("Bob", "Jones", LocalDate.of(1978, 11, 2)))))
                .andExpect(status().isCreated());

        long countAfter = customerRepository.count();
        assertThat(countAfter).isEqualTo(countBefore + 1);
    }

    @Test
    void createCustomer_shouldReturn400_withAllFieldsMissing() throws Exception {
        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors").isMap())
                .andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.lastName").exists())
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists());
    }

    @Test
    void getCustomer_shouldReturn404_forNonExistentId() throws Exception {
        mockMvc.perform(get("/api/v1/customers/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Customer Not Found"));
    }

    @Test
    void createCustomer_shouldTrimWhitespace() throws Exception {
        CreateCustomerRequest request = buildRequest("  Charlie  ", "  Brown  ", LocalDate.of(2000, 1, 1));

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName").value("Charlie"))
                .andExpect(jsonPath("$.lastName").value("Brown"));
    }

    @Test
    void patchCustomer_shouldUpdateOnlyProvidedFields() throws Exception {
        // Create first
        String created = mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                buildRequest("Diana", "Prince", LocalDate.of(1975, 4, 1)))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        String id = objectMapper.readTree(created).get("id").asText();

        // Patch only the first name
        mockMvc.perform(patch("/api/v1/customers/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Wonder\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Wonder"))
                .andExpect(jsonPath("$.lastName").value("Prince"))         // unchanged
                .andExpect(jsonPath("$.dateOfBirth").value("1975-04-01")); // unchanged
    }

    @Test
    void patchCustomer_shouldReturn404_forNonExistentId() throws Exception {
        mockMvc.perform(patch("/api/v1/customers/999999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Ghost\"}"))
                .andExpect(status().isNotFound());
    }

    private CreateCustomerRequest buildRequest(String firstName, String lastName, LocalDate dob) {
        CreateCustomerRequest req = new CreateCustomerRequest();
        req.setFirstName(firstName);
        req.setLastName(lastName);
        req.setDateOfBirth(dob);
        return req;
    }
}
