package task1;

public class UserService {
    public void register(String name, String email) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("A valid email is required");
        }

        System.out.println("Saving user: " + name + " (" + email + ")");
        System.out.println("Sending welcome email to: " + email);
    }
}
