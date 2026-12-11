package task2;

public class ShippingCostDemo {
    public static void main(String[] args) {
        ShippingCostCalculator calculator = new ShippingCostCalculator();
        System.out.println("Standard: $" + calculator.calculate("standard", 2.0));
        System.out.println("Express: $" + calculator.calculate("express", 2.0));
        System.out.println("Overnight: $" + calculator.calculate("overnight", 2.0));
    }
}
