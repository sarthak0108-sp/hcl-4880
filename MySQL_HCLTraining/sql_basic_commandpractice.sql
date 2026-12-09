CREATE DATABASE startersql;
USE startersql;
CREATE TABLE users(
id INT PRIMARY key auto_increment,
name VARCHAR(100) NOT NULL,
email VARCHAR(100) UNIQUE NOT NULL,
gender enum('MALE','FEMALE','Other'),
date_of_birth DATE,
created_at timestamp DEFAULT current_timestamp
);
SELECT * FROM users;
SELECT 	name,email from users;
RENAME table users to myuser;
RENAME table myuser to users;
ALTER table users 
ADD column is_active BOOLEAN DEFAULT True;
ALTER table users
MODIFY column name VARCHAR(150);
ALTER table users
MODIFY column email VARCHAR(100)  not null after id;
SELECT * from users;

INSERT INTO users (email, name, gender, date_of_birth)
VALUES
('rahul.sharma@gmail.com', 'Rahul', 'MALE', '2003-05-15'),
('priya.verma@gmail.com', 'Priya', 'FEMALE', '2004-08-22'),
('amit.kumar@gmail.com', 'Amit', 'MALE', '2002-11-10'),
('neha.singh@gmail.com', 'Neha', 'FEMALE', '2003-03-18');

SELECT * FROM users;



