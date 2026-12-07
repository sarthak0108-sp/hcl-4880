package com.example.hrms.controller;

import com.example.hrms.model.Attendance;
import com.example.hrms.service.AttendanceService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Compatibility attendance endpoints used by the Hrms-project React client. */
@RestController
@RequestMapping("/v1/user/api/attendance")
public class ReferenceAttendanceController {
    private final AttendanceService attendance;

    public ReferenceAttendanceController(AttendanceService attendance) {
        this.attendance = attendance;
    }

    @GetMapping("/by-employee/{employeeId}")
    public List<Map<String, Object>> byEmployee(@PathVariable long employeeId) {
        return attendance.getAll(employeeId, null).stream().map(ReferenceAttendanceController::toMap).toList();
    }

    @GetMapping("/employee/{employeeId}/monthly")
    public Map<String, Object> monthly(@PathVariable long employeeId,
                                       @RequestParam int month,
                                       @RequestParam int year) {
        long presentDays = attendance.getAll(employeeId, null).stream()
                .filter(row -> row.getDate() != null
                        && row.getDate().getMonthValue() == month
                        && row.getDate().getYear() == year)
                .count();
        return Map.of("empId", employeeId, "month", month, "year", year,
                "presentDays", presentDays);
    }

    @PostMapping("/markattendance")
    public ResponseEntity<?> mark(@RequestBody Map<String, Object> body) {
        Long employeeId = asLong(body.get("empId"));
        if (employeeId == null) return ResponseEntity.badRequest().body("Employee ID is required");

        Attendance result;
        if (body.containsKey("checkOutTime")) {
            Attendance today = attendance.getAll(employeeId, LocalDate.now()).stream().findFirst().orElse(null);
            result = today == null ? null : attendance.checkOut(today.getId());
        } else {
            result = attendance.checkIn(employeeId);
        }
        if (result == null) return ResponseEntity.status(HttpStatus.CONFLICT).body("Attendance could not be recorded");
        return ResponseEntity.ok(toMap(result));
    }

    private static Map<String, Object> toMap(Attendance row) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", row.getId());
        result.put("empId", row.getEmployeeId());
        result.put("attendancedate", row.getDate());
        result.put("status", "PRESENT");
        result.put("checkInTime", row.getCheckIn() == null ? null : row.getCheckIn().toLocalTime());
        result.put("checkOutTime", row.getCheckOut() == null ? null : row.getCheckOut().toLocalTime());
        return result;
    }

    private static Long asLong(Object value) {
        if (value instanceof Number number) return number.longValue();
        try { return value == null ? null : Long.valueOf(value.toString()); }
        catch (NumberFormatException ignored) { return null; }
    }
}
