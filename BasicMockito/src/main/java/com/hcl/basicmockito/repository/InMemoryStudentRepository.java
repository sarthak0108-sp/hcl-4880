package com.hcl.basicmockito.repository;

import com.hcl.basicmockito.entity.Student;
import org.springframework.stereotype.Repository;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class InMemoryStudentRepository implements StudentRepository {
    private final Map<Long, Student> students = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    @Override
    public Student save(Student student) {
        if (student.getId() == null) {
            student.setId(nextId.getAndIncrement());
        }
        students.put(student.getId(), student);
        return student;
    }

    @Override
    public Optional<Student> existByEmail(String email) {
        return students.values().stream()
                .filter(student -> email.equals(student.getEmail()))
                .findFirst();
    }

    @Override
    public boolean deleteById(Long id) {
        return students.remove(id) != null;
    }
}
