require('dotenv').config();

console.log('--- Production Readiness Check ---');
const isProd = process.env.NODE_ENV === 'production';
console.log(`NODE_ENV: ${process.env.NODE_ENV} ${isProd ? '✅' : '❌ (Should be "production")'}`);

const jwtSecret = process.env.JWT_SECRET;
const isDefaultSecret = !jwtSecret || jwtSecret.includes('super-secret-key') || jwtSecret.includes('change');
console.log(`JWT_SECRET: ${isDefaultSecret ? '❌ Unsafe (Change this!)' : '✅'}`);

const jwtRefresh = process.env.JWT_REFRESH_SECRET;
const isDefaultRefresh = !jwtRefresh || jwtRefresh.includes('super-secret-key') || jwtRefresh.includes('change');
console.log(`JWT_REFRESH_SECRET: ${isDefaultRefresh ? '❌ Unsafe (Change this!)' : '✅'}`);

console.log('----------------------------------');
console.log('To run in production, ensure you use compiled files:');
console.log('1. Backend: npm run build -> node dist/app.js');
console.log('2. Frontend: npm run build -> Host "dist" folder using IIS or Nginx');
