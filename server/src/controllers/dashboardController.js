const prisma = require('../utils/prisma');
const { getTodayDate } = require('../utils/dateUtils');

const getDashboardStats = async (req, res) => {
  try {
    const today = getTodayDate();

    // 1. Total Active Employees
    const totalEmployees = await prisma.employee.count({
      where: { isActive: true }
    });

    // 2. Attendance Records for Today
    const todayRecords = await prisma.attendanceRecord.findMany({
      where: {
        date: today
      }
    });

    const presentCount = todayRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
    const lateCount = todayRecords.filter(r => r.status === 'LATE').length;
    const leaveCount = todayRecords.filter(r => r.status === 'LEAVE').length;

    // 3. Recent Activity (Latest 5 records updated today)
    const recentActivity = await prisma.attendanceRecord.findMany({
      where: {
        date: today
      },
      take: 5,
      orderBy: {
        updatedAt: 'desc'
      },
      include: {
        employee: {
          select: {
            fullName: true,
            email: true
          }
        }
      }
    });

    const serializedActivity = recentActivity.map(record => ({
      id: record.id.toString(),
      employeeName: record.employee.fullName,
      type: record.clockOut && record.clockOut > record.updatedAt ? 'Clock Out' : 'Clock In', 
      // Simple logic: if clockOut exists, it might be the latest action. 
      // Better logic: check if clockOut is close to updatedAt. 
      // Or just display "Updated" status. 
      // Let's keep it simple: if clockOut is present, assume they are done, but for "Recent Activity" stream, 
      // we usually want to know what JUST happened.
      // If we sort by updatedAt, we catch the latest change.
      // If clockOut is not null, it could be a clock out.
      time: record.clockOut && record.updatedAt.getTime() === record.clockOut.getTime() ? record.clockOut : record.clockIn,
      status: record.status
    }));
    
    // Refined activity type logic
    const refinedActivity = recentActivity.map(record => {
      const isClockOut = record.clockOut && Math.abs(record.clockOut.getTime() - record.updatedAt.getTime()) < 1000;
      return {
        id: record.id.toString(),
        employeeName: record.employee.fullName,
        type: isClockOut ? 'Check-out' : 'Check-in',
        time: isClockOut ? record.clockOut : record.clockIn,
        status: record.status
      };
    });

    res.json({
      stats: {
        totalEmployees,
        present: presentCount,
        late: lateCount,
        leave: leaveCount
      },
      recentActivity: refinedActivity
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getDashboardStats };
