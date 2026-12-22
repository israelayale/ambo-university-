-- ========================================================
-- Database Name: library_management
-- Project: Web-Based Library Management System for Ambo University Woliso Campus
-- Group: Group 5
-- ========================================================

CREATE DATABASE IF NOT EXISTS library_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE library_management;

-- 1. Users Table (Administrators, Librarians, Students, Staff)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'librarian', 'student', 'staff') NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    department VARCHAR(100) DEFAULT NULL,
    student_id VARCHAR(50) DEFAULT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Books Table
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(50) UNIQUE NOT NULL,
    category_id INT NOT NULL,
    publisher VARCHAR(150) DEFAULT NULL,
    publication_year INT DEFAULT NULL,
    total_quantity INT NOT NULL DEFAULT 1,
    available_quantity INT NOT NULL DEFAULT 1,
    shelf_location VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 4. Borrowers Table (Linked to users or external borrowers)
CREATE TABLE IF NOT EXISTS borrowers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    borrower_type ENUM('student', 'staff') NOT NULL,
    identification_number VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 5. Borrowings Table (Transactions for Borrowing and Returning)
CREATE TABLE IF NOT EXISTS borrowings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    borrower_id INT NOT NULL,
    book_id INT NOT NULL,
    borrow_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE DEFAULT NULL,
    status ENUM('borrowed', 'returned', 'overdue') DEFAULT 'borrowed',
    fine_amount DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (borrower_id) REFERENCES borrowers(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- 6. Activity Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ========================================================
-- SEED DATA FOR DEMONSTRATION & INITIAL TESTING
-- ========================================================

-- Insert Default Users (Password: password123 hashed or plain demo)
INSERT INTO users (id, name, email, password, role, phone, department, student_id, status) VALUES
(1, 'System Administrator', 'admin@ambowoliso.edu.et', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '+251911223344', 'ICT Directorate', NULL, 'active'),
(2, 'Abebe Kebede (Librarian)', 'librarian@ambowoliso.edu.et', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'librarian', '+251922334455', 'University Library', NULL, 'active'),
(3, 'Chala Tadesse (Student)', 'student@ambowoliso.edu.et', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', '+251933445566', 'Software Engineering', 'AUW/SWE/0123/14', 'active'),
(4, 'Dr. Alemayehu Bekele (Staff)', 'staff@ambowoliso.edu.et', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', '+251944556677', 'Computer Science Dept', NULL, 'active');

-- Insert Categories
INSERT INTO categories (id, name, description) VALUES
(1, 'Computer Science & IT', 'Books related to programming, databases, AI, and software engineering'),
(2, 'Engineering & Technology', 'Civil, Electrical, Mechanical, and Chemical Engineering books'),
(3, 'Business & Economics', 'Accounting, Management, Economics, and Finance'),
(4, 'Mathematics & Statistics', 'Calculus, Linear Algebra, Probability, and Applied Statistics'),
(5, 'General Research & Reference', 'Dictionaries, encyclopedias, and research methodology guides');

-- Insert Books
INSERT INTO books (id, title, author, isbn, category_id, publisher, publication_year, total_quantity, available_quantity, shelf_location) VALUES
(1, 'Database System Concepts', 'Abraham Silberschatz, Henry F. Korth', '978-0073523323', 1, 'McGraw-Hill Education', 2019, 10, 8, 'Shelf A1'),
(2, 'Introduction to Algorithms', 'Thomas H. Cormen, Charles E. Leiserson', '978-0262033848', 1, 'MIT Press', 2022, 6, 5, 'Shelf A2'),
(3, 'Software Engineering: A Practitioner''s Approach', 'Roger S. Pressman', '978-1259253771', 1, 'McGraw-Hill', 2020, 8, 7, 'Shelf A3'),
(4, 'Engineering Mechanics: Statics', 'R.C. Hibbeler', '978-0133918922', 2, 'Pearson', 2021, 5, 5, 'Shelf B1'),
(5, 'Principles of Economics', 'N. Gregory Mankiw', '978-1305585126', 3, 'Cengage Learning', 2020, 12, 10, 'Shelf C1'),
(6, 'Applied Numerical Methods with MATLAB', 'Steven C. Chapra', '978-0073401103', 4, 'McGraw-Hill', 2018, 4, 3, 'Shelf D1');

-- Insert Borrowers
INSERT INTO borrowers (id, user_id, full_name, email, phone, borrower_type, identification_number) VALUES
(1, 3, 'Chala Tadesse', 'student@ambowoliso.edu.et', '+251933445566', 'student', 'AUW/SWE/0123/14'),
(2, 4, 'Dr. Alemayehu Bekele', 'staff@ambowoliso.edu.et', '+251944556677', 'staff', 'AUW/STF/0089');

-- Insert Borrowing Transactions
INSERT INTO borrowings (id, borrower_id, book_id, borrow_date, due_date, return_date, status, fine_amount) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY), NULL, 'borrowed', 0.00),
(2, 2, 5, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), NULL, 'overdue', 50.00),
(3, 1, 2, DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), 'returned', 0.00);

-- Insert Activity Logs
INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES
(1, 'System Initialization', 'Database tables and initial records seeded successfully.', '127.0.0.1'),
(2, 'Book Added', 'Added Database System Concepts to Computer Science category.', '127.0.0.1'),
(3, 'Book Borrowed', 'Chala Tadesse borrowed Database System Concepts.', '127.0.0.1');
