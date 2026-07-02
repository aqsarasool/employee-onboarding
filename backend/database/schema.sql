CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  username VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  joining_date DATE,
  department_id INT,
  manager_id INT,
  role ENUM('admin','employee') NOT NULL DEFAULT 'employee',
  status ENUM('pending','active','inactive') NOT NULL DEFAULT 'pending',
  employee_status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  onboarding_status ENUM('not_started','in_progress','review','approved','rejected') NOT NULL DEFAULT 'not_started',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS onboarding_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  is_required TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employee_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  task_id INT NOT NULL,
  completed TINYINT(1) DEFAULT 0,
  completed_date TIMESTAMP NULL,
  UNIQUE KEY uq_employee_task (employee_id, task_id),
  CONSTRAINT fk_employee_tasks_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_employee_tasks_task FOREIGN KEY (task_id) REFERENCES onboarding_tasks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  document_name VARCHAR(150) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_documents_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

INSERT INTO departments (department_name, description) VALUES
('Engineering', 'Software engineering and product development'),
('HR', 'Human resources and administration'),
('Finance', 'Finance and compliance'),
('Operations', 'Daily business operations')
ON DUPLICATE KEY UPDATE department_name=department_name;

INSERT INTO onboarding_tasks (title, description, is_required) VALUES
('Complete personal information', 'Fill in your personal information and emergency contacts.', 1),
('Upload resume', 'Upload your latest resume.', 1),
('Upload educational documents', 'Upload degree and certificate files.', 1),
('Accept company policies', 'Review and accept the onboarding handbook.', 1),
('Submit CNIC or passport', 'Upload identification documents for compliance.', 1)
ON DUPLICATE KEY UPDATE title=title;

INSERT INTO employees (employee_id, first_name, last_name, email, username, password, phone, joining_date, department_id, role, status, employee_status, onboarding_status)
VALUES ('EMP-1001', 'System', 'Admin', 'admin@onboarding.dev', 'admin', '$2b$10$96oZZuZtulOik0xsZiwWo.dH3iWE8U86RsatKd1zBzFxumRuUV7rS', '08001234567', '2026-01-15', 1, 'admin', 'active', 'active', 'approved')
ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role), status = VALUES(status), employee_status = VALUES(employee_status), onboarding_status = VALUES(onboarding_status), username = VALUES(username);
