package com.example.hrms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;

@Entity
public class Employee {
    @Id
    private Long id;

    private String name;
    private String email;
    private String department;
    private String designation;
    private String stack;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "password")
    private String legacyPassword;

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    public Employee() { }

    public Employee(Long id, String name, String email, String password, String department) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.department = department;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getStack() { return stack; }
    public void setStack(String stack) { this.stack = stack; }
    @JsonIgnore
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    @JsonIgnore
    public String getLegacyPassword() { return legacyPassword; }
    public void setLegacyPassword(String legacyPassword) { this.legacyPassword = legacyPassword; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
