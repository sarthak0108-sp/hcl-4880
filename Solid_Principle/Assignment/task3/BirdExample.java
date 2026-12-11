package task3;

// Starter: callers of Bird may assume every bird can fly.
class Bird {
    public void eat() {
        System.out.println("Bird eats");
    }

    public void fly() {
        System.out.println("Bird flies");
    }
}

class Sparrow extends Bird {
}

class Penguin extends Bird {
    @Override
    public void fly() {
        // TODO: redesign so a penguin can be used wherever a Bird is expected.
        throw new UnsupportedOperationException("Penguins cannot fly");
    }
}

class BirdExample {
    public static void main(String[] args) {
        makeBirdFly(new Sparrow());
        new Penguin().eat();
    }

    static void makeBirdFly(Bird bird) {
        bird.fly();
    }
}
