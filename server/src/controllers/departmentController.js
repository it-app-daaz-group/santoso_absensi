const prisma = require('../utils/prisma');

const getAllDepartments = async (req, res) => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { employees: true }
        }
      }
    });
    res.json({ data: departments });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const department = await prisma.department.findUnique({
      where: { id: parseInt(id) }
    });

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.json({ data: department });
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Department name is required' });
    }

    const existing = await prisma.department.findFirst({
      where: { name }
    });

    if (existing) {
      return res.status(400).json({ message: 'Department already exists' });
    }

    const department = await prisma.department.create({
      data: { name }
    });

    res.status(201).json({
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Department name is required' });
    }

    const existing = await prisma.department.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check if name conflict with other department
    const nameConflict = await prisma.department.findFirst({
      where: {
        name,
        NOT: { id: parseInt(id) }
      }
    });

    if (nameConflict) {
      return res.status(400).json({ message: 'Department name already exists' });
    }

    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: { name }
    });

    res.json({
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if department exists
    const existing = await prisma.department.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: { employees: true }
        }
      }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Department not found' });
    }

    if (existing._count.employees > 0) {
      return res.status(400).json({
        message: 'Cannot delete department with assigned employees'
      });
    }

    await prisma.department.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
