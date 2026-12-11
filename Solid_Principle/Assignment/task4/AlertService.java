package task4;

// AlertService depends on the notifier abstraction supplied by its caller.
public class AlertService {
    private final Notifier notifier;

    public AlertService(Notifier notifier) {
        this.notifier = notifier;
    }

    public void sendAlert(String message) {
        notifier.send(message);
    }
}
