package task4;

// Concrete notification channel.
public class EmailNotifier implements Notifier {
    @Override
    public void send(String message) {
        System.out.println("Email alert: " + message);
    }
}
