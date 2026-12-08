package com.hcl.basicmockito;

import com.hcl.basicmockito.entity.Student;
import com.hcl.basicmockito.repository.StudentRepository;
import com.hcl.basicmockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {
    @Mock
    StudentRepository studentRepository;
    @InjectMocks
    StudentService studentService;
    @Test
    void contextLoads() {
    }

    @Test
    void testAddEmp() {
        Student student = new Student(226L, "sarthak@example.com");
        when(studentRepository.save(student)).thenReturn(student);

        Student savedStudent = studentService.saveStudent(student);

        assertEquals(226L, savedStudent.getId());
        assertEquals("sarthak@example.com", savedStudent.getEmail());
        verify(studentRepository).save(student);
    }
}
