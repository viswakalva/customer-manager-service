package com.example.customermanager.integration;

import com.example.customermanager.dto.CreateCustomerRequest;
import com.example.customermanager.repository.CustomerRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for audit history.
 *
 * NOT annotated with {@code @Transactional} because Envers writes audit rows in the same
 * transaction as the entity change. If the test transaction is rolled back, the audit rows
 * are rolled back too, and the subsequent history query returns nothing.
 * Instead, each test commits normally and {@code @AfterEach} cleans up via deleteAll().
 */
@SpringBootTest
@AutoConfigureMockMvc
class CustomerAuditIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository customerRepository;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
    }

    @AfterEach
    void cleanup() {
        customerRepository.deleteAll();
    }

    @Test
    void history_shouldContainSingleAddRevision_afterCreate() throws Exception {
        String id = createCustomer("Eve", "Green", LocalDate.of(1992, 7, 14));

        mockMvc.perform(get("/api/v1/customers/" + id + "/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].changeType").value("ADD"))
                .andExpect(jsonPath("$[0].revisionNumber").isNumber())
                .andExpect(jsonPath("$[0].revisionTimestamp").isNotEmpty())
                .andExpect(jsonPath("$[0].snapshot.firstName").value("Eve"))
                .andExpect(jsonPath("$[0].snapshot.lastName").value("Green"))
                .andExpect(jsonPath("$[0].snapshot.dateOfBirth").value("1992-07-14"));
    }

    @Test
    void history_shouldContainAddThenModRevision_afterUpdate() throws Exception {
        String id = createCustomer("Frank", "White", LocalDate.of(1988, 2, 28));

        mockMvc.perform(patch("/api/v1/customers/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Franklin\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/customers/" + id + "/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].changeType").value("ADD"))
                .andExpect(jsonPath("$[0].snapshot.firstName").value("Frank"))
                .andExpect(jsonPath("$[1].changeType").value("MOD"))
                .andExpect(jsonPath("$[1].snapshot.firstName").value("Franklin"))
                .andExpect(jsonPath("$[1].snapshot.lastName").value("White")); // unchanged
    }

    @Test
    void history_shouldAccumulateRevisions_acrossMultipleUpdates() throws Exception {
        String id = createCustomer("Grace", "Lee", LocalDate.of(2000, 1, 1));

        mockMvc.perform(patch("/api/v1/customers/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lastName\":\"Kim\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/customers/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Gracie\",\"lastName\":\"Kim\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/customers/" + id + "/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[2].snapshot.firstName").value("Gracie"))
                .andExpect(jsonPath("$[2].snapshot.lastName").value("Kim"));
    }

    @Test
    void history_shouldReturn404_forUnknownCustomer() throws Exception {
        mockMvc.perform(get("/api/v1/customers/999999/history"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Customer Not Found"));
    }

    // ── helpers ────────────────────────────────────────────────────────────────

    private String createCustomer(String firstName, String lastName, LocalDate dob) throws Exception {
        CreateCustomerRequest req = new CreateCustomerRequest();
        req.setFirstName(firstName);
        req.setLastName(lastName);
        req.setDateOfBirth(dob);

        String response = mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        return objectMapper.readTree(response).get("id").asText();
    }
}
