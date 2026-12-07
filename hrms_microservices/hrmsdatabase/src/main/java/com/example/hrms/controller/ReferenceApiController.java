package com.example.hrms.controller;

import com.example.hrms.model.Employee;
import com.example.hrms.service.EmployeeService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Compatibility endpoints used by the Hrms-project React client. */
@RestController
@RequestMapping("/v1/user")
public class ReferenceApiController {
    private final EmployeeService employees;

    public ReferenceApiController(EmployeeService employees) {
        this.employees = employees;
    }

    @PostMapping("/api/addemp")
    public ResponseEntity<String> register(@RequestBody Map<String, Object> body) {
        Long id = longValue(body.get("empId"));
        String password = stringValue(body.get("password"));
        if (id == null || id <= 0 || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body("A valid employee ID and password are required");
        }
        if (employees.getById(id) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Employee ID already exists");
        }
        Employee employee = fromBody(body);
        employee.setId(id);
        employees.add(employee);
        return ResponseEntity.status(HttpStatus.CREATED).body("Employee is added successfully");
    }

    @PostMapping("/api/login")
    public ResponseEntity<?> login(
            @RequestParam(value = "empid", required = false) Long employeeId,
            @RequestParam(value = "admission_no", required = false) Long admissionNo,
            @RequestParam(value = "password", required = false) String password,
            @RequestBody(required = false) Map<String, Object> body) {
        if (body != null) {
            if (employeeId == null) employeeId = longValue(body.get("empId"));
            if (password == null) password = stringValue(body.get("password"));
        }
        long id = employeeId != null ? employeeId : admissionNo == null ? -1 : admissionNo;
        Employee employee = id <= 0 ? null : employees.authenticate(id, password);
        return employee == null
                ? ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid employee ID or password")
                : ResponseEntity.ok(toMap(employee));
    }

    @GetMapping({"/api", "/api/", "/api/getall"})
    public List<Map<String, Object>> getAll() {
        return employees.getAll().stream().map(ReferenceApiController::toMap).toList();
    }

    @GetMapping("/api/findbyid/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable long id) {
        Employee employee = employees.getById(id);
        return employee == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(toMap(employee));
    }

    @PutMapping("/api/updatebyid/{id}")
    public ResponseEntity<String> update(@PathVariable long id, @RequestBody Map<String, Object> body) {
        Employee updated = employees.update(id, fromBody(body));
        return updated == null ? ResponseEntity.notFound().build()
                : ResponseEntity.ok("Employee updated successfully");
    }

    @DeleteMapping("/api/deletebyid/{id}")
    public ResponseEntity<String> delete(@PathVariable long id) {
        return employees.delete(id) ? ResponseEntity.ok("Employee deleted successfully")
                : ResponseEntity.notFound().build();
    }

    private static Employee fromBody(Map<String, Object> body) {
        Employee employee = new Employee();
        employee.setName(stringValue(body.get("empName")));
        employee.setEmail(stringValue(body.get("email")));
        employee.setDepartment(stringValue(body.get("department")));
        employee.setDesignation(stringValue(body.get("designation")));
        employee.setStack(stringValue(body.get("stack")));
        employee.setPassword(stringValue(body.get("password")));
        return employee;
    }

    private static Map<String, Object> toMap(Employee employee) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("empId", employee.getId());
        result.put("id", employee.getId());
        result.put("empName", employee.getName());
        result.put("name", employee.getName());
        result.put("email", employee.getEmail());
        result.put("department", employee.getDepartment());
        result.put("designation", employee.getDesignation());
        result.put("stack", employee.getStack());
        return result;
    }

    private static Long longValue(Object value) {
        if (value instanceof Number number) return number.longValue();
        try { return value == null ? null : Long.valueOf(value.toString()); }
        catch (NumberFormatException ignored) { return null; }
    }

    private static String stringValue(Object value) {
        return value == null ? null : value.toString();
    }
}
