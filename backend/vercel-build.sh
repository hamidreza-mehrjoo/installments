
#!/bin/sh
set -e

composer install --no-dev --optimize-autoloader --no-scripts

php artisan package:discover --ansi

npm install
npm run build

php artisan config:cache
php artisan route:cache
php artisan view:cache
