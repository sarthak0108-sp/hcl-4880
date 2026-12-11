package task4;

// A dependency-free check using a fake notifier (no email is sent).
public class AlertServiceCheck {
    public static void main(String[] args) {
        FakeNotifier fake = new FakeNotifier();
        AlertService service = new AlertService(fake);
        service.sendAlert("Disk space is low");

        if (!"Disk space is low".equals(fake.lastMessage)) {
            throw new AssertionError("AlertService did not forward the message");
        }
        System.out.println("Notifier check passed");
    }

    private static final class FakeNotifier implements Notifier {
        private String lastMessage;

        @Override
        public void send(String message) {
            lastMessage = message;
        }
    }
}
