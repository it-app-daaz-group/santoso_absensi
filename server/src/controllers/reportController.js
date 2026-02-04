const prisma = require('../utils/prisma');
const { getTodayDate } = require('../utils/dateUtils');
const { startOfDay, endOfDay, parseISO } = require('date-fns');

const getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate, departmentId } = req.query;

    const whereClause = {};

    // Date Filter
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    // Department Filter
    if (departmentId && departmentId !== 'all') {
      whereClause.employee = {
        departmentId: Number(departmentId)
      };
    }

    const records = await prisma.attendanceRecord.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            employeeCode: true,
            fullName: true,
            department: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    // Calculate Summary Stats
    const stats = {
      total: records.length,
      present: records.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length,
      late: records.filter(r => r.status === 'LATE').length,
      absent: records.filter(r => r.status === 'ABSENT').length,
      leave: records.filter(r => r.status === 'LEAVE').length,
      overtime: records.filter(r => r.overtimeDuration > 0).length
    };

    const serializedRecords = records.map(record => ({
      ...record,
      id: record.id.toString(),
      employeeName: record.employee.fullName,
      employeeCode: record.employee.employeeCode,
      department: record.employee.department.name
    }));

    res.json({
      data: serializedRecords,
      stats
    });
  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAttendanceReport
};
