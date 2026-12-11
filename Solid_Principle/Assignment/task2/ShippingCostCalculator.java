package task2;

public class ShippingCostCalculator {
    public double calculate(String method, double packageWeightKg) {
        if ("standard".equalsIgnoreCase(method)) {
            return 5.00 + packageWeightKg * 1.25;
        } else if ("express".equalsIgnoreCase(method)) {
            return 12.00 + packageWeightKg * 2.50;
        } else if ("overnight".equalsIgnoreCase(method)) {
            return 25.00 + packageWeightKg * 4.00;
        }
        throw new IllegalArgumentException("Unknown Shipping Method:"+ method);
    }
}
