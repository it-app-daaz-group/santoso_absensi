const prisma = require('../utils/prisma');
const argon2 = require('argon2');

const getEmployees = async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      include: {
        department: true
      },
      orderBy: { fullName: 'asc' }
    });
    
    // Remove password from response
    const safeEmployees = employees.map(emp => {
      const { password, ...rest } = emp;
      return rest;
    });

    res.json({ data: safeEmployees });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { employeeCode, fullName, email, password, departmentId, role, joinDate } = req.body;

    // Check existing
    const existing = await prisma.employee.findFirst({
      where: {
        OR: [{ email }, { employeeCode }]
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'Email or Employee Code already exists' });
    }

    const hashedPassword = await argon2.hash(password);

    const employee = await prisma.employee.create({
      data: {
        employeeCode,
        fullName,
        email,
        password: hashedPassword,
        departmentId: Number(departmentId),
        role: role || 'EMPLOYEE',
        joinDate: new Date(joinDate),
      }
    });

    const { password: _, ...rest } = employee;
    res.status(201).json({ message: 'Employee created', data: rest });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { employeeCode, fullName, email, departmentId, role, isActive, joinDate, password } = req.body;

    const dataToUpdate = {
      employeeCode,
      fullName,
      email,
      departmentId: Number(departmentId),
      role,
      isActive: Boolean(isActive),
      joinDate: new Date(joinDate)
    };

    if (password) {
      dataToUpdate.password = await argon2.hash(password);
    }

    const employee = await prisma.employee.update({
      where: { id },
      data: dataToUpdate
    });

    const { password: _, ...rest } = employee;
    res.json({ message: 'Employee updated', data: rest });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.employee.delete({ where: { id } });
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee
};
