package com.example.customermanager.dto;

import com.example.customermanager.model.Customer;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;

public class CustomerResponse {

    private final String id;
    private final String firstName;
    private final String lastName;
    private final LocalDate dateOfBirth;
    private final int age;
    private final LocalDateTime createdAt;

    public CustomerResponse(Customer customer) {
        this.id = customer.getId();
        this.firstName = customer.getFirstName();
        this.lastName = customer.getLastName();
        this.dateOfBirth = customer.getDateOfBirth();
        this.age = Period.between(customer.getDateOfBirth(), LocalDate.now()).getYears();
        this.createdAt = customer.getCreatedAt();
    }

    public String getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public int getAge() { return age; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getFullName() { return firstName + " " + lastName; }
}
