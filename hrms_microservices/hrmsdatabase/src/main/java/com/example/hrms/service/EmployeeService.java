package com.example.hrms.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.hrms.model.Employee;
import com.example.hrms.repository.EmployeeRepository;

@Service
public class EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }

    public List<Employee> getAll() {
        return repository.findAll();
    }

    public Employee getById(long id) {
        return repository.findById(id).orElse(null);
    }

    public Optional<Employee> findByEmail(String email) {
        return repository.findByEmail(email);
    }

    public Employee add(Employee employee) {
        if (employee.getId() == null) {
            long nextId = repository.findAll().stream()
                    .map(Employee::getId)
                    .filter(java.util.Objects::nonNull)
                    .mapToLong(Long::longValue)
                    .max()
                    .orElse(0L) + 1L;
            employee.setId(nextId);
        }
        if (employee.getPassword() != null && !employee.getPassword().isBlank()) {
            employee.setPasswordHash(PasswordHasher.hash(employee.getPassword()));
            employee.setPassword(null);
            employee.setLegacyPassword(null);
        }
        return repository.save(employee);
    }

    public Employee authenticate(long id, String password) {
        Employee employee = getById(id);
        if (employee == null || password == null) {
            return null;
        }
        if (PasswordHasher.matches(password, employee.getPasswordHash())) {
            return employee;
        }
        if (employee.getPasswordHash() == null && password.equals(employee.getLegacyPassword())) {
            employee.setPasswordHash(PasswordHasher.hash(password));
            employee.setLegacyPassword(null);
            return repository.save(employee);
        }
        return null;
    }

    public Employee update(long id, Employee updated) {
        Employee employee = getById(id);

        if (employee == null) {
            return null;
        }

        employee.setName(updated.getName());
        employee.setEmail(updated.getEmail());
        employee.setDepartment(updated.getDepartment());
        employee.setDesignation(updated.getDesignation());
        employee.setStack(updated.getStack());

        if (updated.getPassword() != null &&
                !updated.getPassword().isBlank()) {
            employee.setPasswordHash(PasswordHasher.hash(updated.getPassword()));
            employee.setLegacyPassword(null);
        }

        return repository.save(employee);
    }

    public boolean delete(long id) {
        if (!repository.existsById(id)) {
            return false;
        }

        repository.deleteById(id);
        return true;
    }
}
