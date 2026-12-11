package task3;

// Starter: implementers must provide operations they may not support.
interface Machine {
    void print();
    void scan();
    void fax();
}

class OfficePrinter implements Machine {
    public void print() {
        System.out.println("Printing");
    }

    public void scan() {
        // TODO: split the interface so unsupported features are not required.
        throw new UnsupportedOperationException("Scanning is not supported");
    }

    public void fax() {
        throw new UnsupportedOperationException("Faxing is not supported");
    }
}

class MultiFunctionPrinter implements Machine {
    public void print() { System.out.println("Printing"); }
    public void scan() { System.out.println("Scanning"); }
    public void fax() { System.out.println("Faxing"); }
}

class MachineExample {
    public static void main(String[] args) {
        new OfficePrinter().print();
        MultiFunctionPrinter multiFunctionPrinter = new MultiFunctionPrinter();
        multiFunctionPrinter.print();
        multiFunctionPrinter.scan();
        multiFunctionPrinter.fax();
    }
}
