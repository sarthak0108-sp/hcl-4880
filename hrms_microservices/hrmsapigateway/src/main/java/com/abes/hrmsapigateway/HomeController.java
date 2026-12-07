package com.abes.hrmsapigateway;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {
    @GetMapping("/")
    public Map<String, String> status() {
        return Map.of(
                "service", "hrmsapigateway",
                "status", "UP",
                "routes", "/api/v1/**, /v1/user/**, /api/payroll/**"
        );
    }
}
