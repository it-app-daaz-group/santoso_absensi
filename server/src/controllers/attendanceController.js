const prisma = require('../utils/prisma');
const { format, parse, differenceInMinutes, isAfter, addMinutes } = require('date-fns');
const { getTodayDate } = require('../utils/dateUtils');

const getMyAttendance = async (req, res) => {
  try {
    const employeeId = req.user.userId;
    const today = getTodayDate();

    // Get today's record
    const todayRecord = await prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    // Get history (last 30 days)
    const history = await prisma.attendanceRecord.findMany({
      where: {
        employeeId
      },
      orderBy: {
        date: 'desc'
      },
      take: 30
    });

    // Handle BigInt serialization
    const serializedHistory = history.map(record => ({
      ...record,
      id: record.id.toString()
    }));

    const serializedToday = todayRecord ? {
      ...todayRecord,
      id: todayRecord.id.toString()
    } : null;

    res.json({
      data: {
        today: serializedToday,
        history: serializedHistory
      }
    });
  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const clockIn = async (req, res) => {
  try {
    const employeeId = req.user.userId;
    const today = getTodayDate();
    const now = new Date();

    // Check if already clocked in
    const existingRecord = await prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    if (existingRecord) {
      return res.status(400).json({ message: 'Already clocked in for today' });
    }

    // Get settings for late calculation
    let settings = await prisma.attendanceSettings.findFirst();
    if (!settings) {
      // Create default settings if not exists
      settings = await prisma.attendanceSettings.create({
        data: {}
      });
    }

    // Calculate Late Status
    // officeStartTime format "HH:mm"
    const [officeHour, officeMinute] = settings.officeStartTime.split(':').map(Number);
    const officeTime = new Date(now);
    officeTime.setHours(officeHour, officeMinute, 0, 0);

    // Add tolerance
    const lateThreshold = addMinutes(officeTime, settings.lateToleranceMinutes);

    let status = 'PRESENT';
    let lateDuration = 0;

    if (isAfter(now, lateThreshold)) {
      status = 'LATE';
      lateDuration = differenceInMinutes(now, officeTime);
    }

    const record = await prisma.attendanceRecord.create({
      data: {
        employeeId,
        date: today,
        clockIn: now,
        status,
        lateDuration
      }
    });

    res.status(201).json({
      message: 'Clock in successful',
      data: {
        ...record,
        id: record.id.toString()
      }
    });
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const clockOut = async (req, res) => {
  try {
    const employeeId = req.user.userId;
    const today = getTodayDate();
    const now = new Date();

    const record = await prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    if (!record) {
      return res.status(400).json({ message: 'No clock in record found for today' });
    }

    if (record.clockOut) {
      return res.status(400).json({ message: 'Already clocked out for today' });
    }

    // Get settings for overtime calculation
    const settings = await prisma.attendanceSettings.findFirst();
    
    // Calculate Overtime
    let overtimeDuration = 0;
    if (settings) {
      const [endHour, endMinute] = settings.officeEndTime.split(':').map(Number);
      const officeEndTime = new Date(now);
      officeEndTime.setHours(endHour, endMinute, 0, 0);

      if (isAfter(now, officeEndTime)) {
        const diff = differenceInMinutes(now, officeEndTime);
        if (diff >= settings.overtimeMinMinutes) {
          overtimeDuration = diff;
        }
      }
    }

    const updatedRecord = await prisma.attendanceRecord.update({
      where: {
        id: record.id
      },
      data: {
        clockOut: now,
        overtimeDuration
      }
    });

    res.json({
      message: 'Clock out successful',
      data: {
        ...updatedRecord,
        id: updatedRecord.id.toString()
      }
    });
  } catch (error) {
    console.error('Clock out error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getMyAttendance,
  clockIn,
  clockOut
};
