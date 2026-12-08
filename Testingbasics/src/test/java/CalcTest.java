import com.hcl.Testingbasics.Calc;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
public class CalcTest {

    @Test
    public void sumTest() {
        Calc obj=new Calc();
        int result=obj.sum(10,20);
        assertEquals(30, result);
    }

    @Test
    public void subtractTest() {
        Calc obj=new Calc();
        int result=obj.subtract(20,10);
        assertEquals(10, result);
    }

    @Test
    public void multiplyTest() {
        Calc obj=new Calc();
        int res=obj.multiply(10,20);
        assertEquals(200, res);
    }
}
