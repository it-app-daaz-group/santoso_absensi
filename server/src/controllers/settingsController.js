const prisma = require('../utils/prisma');

const getSettings = async (req, res) => {
  try {
    let settings = await prisma.attendanceSettings.findFirst();

    if (!settings) {
      settings = await prisma.attendanceSettings.create({
        data: {
          officeStartTime: '08:00',
          officeEndTime: '17:00',
          lateToleranceMinutes: 15,
          overtimeMinMinutes: 60
        }
      });
    }

    res.json({ data: settings });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateSettings = async (req, res) => {
  try {
    const { officeStartTime, officeEndTime, lateToleranceMinutes, overtimeMinMinutes } = req.body;

    // Find existing to get ID
    const existing = await prisma.attendanceSettings.findFirst();

    let settings;
    if (existing) {
      settings = await prisma.attendanceSettings.update({
        where: { id: existing.id },
        data: {
          officeStartTime,
          officeEndTime,
          lateToleranceMinutes: Number(lateToleranceMinutes),
          overtimeMinMinutes: Number(overtimeMinMinutes)
        }
      });
    } else {
      settings = await prisma.attendanceSettings.create({
        data: {
          officeStartTime,
          officeEndTime,
          lateToleranceMinutes: Number(lateToleranceMinutes),
          overtimeMinMinutes: Number(overtimeMinMinutes)
        }
      });
    }

    res.json({ message: 'Settings updated successfully', data: settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
