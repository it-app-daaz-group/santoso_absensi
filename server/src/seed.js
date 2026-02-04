const prisma = require('./utils/prisma');
const argon2 = require('argon2');

async function main() {
  try {
    const adminEmail = 'admin@santoso.com';
    const adminPassword = 'admin123';
    
    // Ensure Department exists
    let department = await prisma.department.findFirst({
      where: { name: 'IT' }
    });

    if (!department) {
      department = await prisma.department.create({
        data: { name: 'IT' }
      });
      console.log('Department IT created.');
    }

    // Check if admin exists
    const existingAdmin = await prisma.employee.findUnique({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('Admin user already exists.');
      return;
    }

    // Hash password
    const hashedPassword = await argon2.hash(adminPassword);

    // Create admin
    const admin = await prisma.employee.create({
      data: {
        employeeCode: 'ADM001',
        fullName: 'Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        joinDate: new Date(),
        departmentId: department.id
      }
    });

    console.log('Admin user created successfully:');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// I need to make sure Department exists first because departmentId is required in schema (or check schema).
// Let's check schema.prisma first to be safe.
main();
