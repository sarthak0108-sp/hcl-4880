# SOLID Refactoring Lab — Part A

Refactor each starter in its own task folder. Keep the public behavior working while improving the design. The `TODO` comments mark the work; these files intentionally show the starting design, not the completed refactor.

## Requirements and running

- JDK 17 or newer
- PowerShell on Windows to use the included runner
- Maven 3.9 or newer and JUnit Jupiter (declared in `pom.xml`) only if you want to use Maven or add automated checks

In PowerShell, run `./run-all-tasks.ps1` from this folder to compile all source files and launch each task demo. It requires `javac` and `java` on `PATH`, but does not require Maven. To use Maven instead, run `mvn test` from this folder. `Assignment` is the Java source root, and each task directory matches its Java package (`task1` through `task4`).

## Task 1 — SRP

Split the responsibilities in `UserService`: input validation, persistence, and email delivery should be independently changeable.

**Principle sentence:** I applied the Single Responsibility Principle by giving each class one reason to change.

## Task 2 — OCP

Replace the shipping method's `if/else` selection with a design that accepts new shipping rules without editing the existing calculator.

**Principle sentence:** I applied the Open/Closed Principle by allowing new shipping methods through extension.

## Task 3 — LSP + ISP

Refactor the bird hierarchy so callers do not assume every bird flies. Refactor the machine interface so a printer is not required to implement operations it cannot support.

**Principle sentence:** I applied Liskov Substitution and Interface Segregation by modeling supported behavior explicitly and keeping interfaces focused.

## Task 4 — DIP

Make `AlertService` depend on the `Notifier` abstraction through its constructor. Add a small fake notifier and use it to check that the alert is sent without relying on a real notification service.

**Principle sentence:** I applied the Dependency Inversion Principle by injecting the notifier abstraction and substituting a fake in the check.

## Completion check

After refactoring, demonstrate that you can add a notification channel and a shipping rule without editing existing service/calculator classes. Keep one commit per task when you submit, and include the matching principle sentence in each task's commit description or submission note.
