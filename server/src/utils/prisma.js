const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

// Construct the database URL from individual environment variables
const dbUrl = `mysql://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}?sslaccept=strict`;

console.log('Prisma connecting to:', dbUrl.replace(/:[^:@]*@/, ':****@')); // Log connection URL for debugging

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: dbUrl,
    },
  },
  log: ['query', 'info', 'warn', 'error'],
});

module.exports = prisma;
