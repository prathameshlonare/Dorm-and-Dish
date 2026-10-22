const fs = require('fs');
const path = require('path');

const buildDir = path.join(__dirname, '..', 'build');
const indexPath = path.join(buildDir, 'index.html');

if (!fs.existsSync(indexPath)) {
    console.error('build/index.html not found! Run build first.');
    process.exit(1);
}

const htmlContent = fs.readFileSync(indexPath, 'utf8');

const routes = [
    'homepage',
    'login',
    'signup',
    'forgot-password',
    'rooms',
    'mess',
    'about',
    'help',
    'contact',
    'profile/edit',
    'profile/view',
    'settings',
    'dashboard/bookings',
    'owner/rooms',
    'owner/mess',
    'dashboard/create-room',
    'dashboard/create-mess',
    'student/bookings',
    'admin/dashboard',
    'admin/listings',
    'admin/users',
    'admin/bookings',
    'admin/owners',
    'dashboard',
    'rooms/d1',
    'rooms/d2',
    'rooms/d3',
    'rooms/d4',
    'mess/m1',
    'mess/m2',
    'mess/m3',
    'mess/m4'
];

routes.forEach(route => {
    const routeDir = path.join(buildDir, route);
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), htmlContent);
});

console.log(`Generated static route shells for ${routes.length} routes in build/`);
