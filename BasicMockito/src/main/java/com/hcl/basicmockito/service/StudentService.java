package com.hcl.basicmockito.service;

import com.hcl.basicmockito.entity.Student;
import com.hcl.basicmockito.repository.StudentRepository;
import org.springframework.stereotype.Service;

@Service
public class StudentService {
    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }

    public Student getStudentByEmail(String email) {
        return studentRepository.existByEmail(email).orElse(null);
    }

    public boolean deleteStudentById(Long id) {
        return studentRepository.deleteById(id);
    }
}
