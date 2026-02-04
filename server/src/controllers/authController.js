const prisma = require('../utils/prisma');
const argon2 = require('argon2');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {
    const { employeeCode, fullName, email, password, departmentId, role } = req.body;

    // Check if employee exists
    const existingEmployee = await prisma.employee.findFirst({
      where: {
        OR: [
          { email },
          { employeeCode }
        ]
      }
    });

    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee code or email already exists' });
    }

    // Hash password
    const hashedPassword = await argon2.hash(password);

    // Create employee
    const employee = await prisma.employee.create({
      data: {
        employeeCode,
        fullName,
        email,
        password: hashedPassword,
        departmentId: Number(departmentId),
        role: role || 'EMPLOYEE',
        joinDate: new Date(), // Default to today
      }
    });

    res.status(201).json({
      message: 'Employee registered successfully',
      data: {
        id: employee.id,
        email: employee.email,
        fullName: employee.fullName
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find employee
    const employee = await prisma.employee.findUnique({
      where: { email }
    });

    if (!employee || !employee.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or account inactive' });
    }

    // Verify password
    const validPassword = await argon2.verify(employee.password, password);

    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate Token
    const token = jwt.sign(
      { 
        userId: employee.id, 
        role: employee.role,
        departmentId: employee.departmentId 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: employee.id,
        fullName: employee.fullName,
        email: employee.email,
        role: employee.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        employeeCode: true,
        fullName: true,
        email: true,
        role: true,
        departmentId: true,
        joinDate: true,
        department: {
            select: { name: true }
        }
      }
    });

    if (!employee) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  register,
  login,
  getMe
};
