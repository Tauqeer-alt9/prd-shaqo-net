FROM php:8.2-apache

# Install required extensions for PDO MySQL and Composer
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    && docker-php-ext-install pdo pdo_mysql zip

# Enable Apache mod_rewrite for routing
RUN a2enmod rewrite

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /var/www/html

# Copy application files
COPY . .

# Install dependencies without failing on audit
RUN composer install --no-dev --optimize-autoloader || true

# Adjust permissions
RUN chown -R www-data:www-data /var/www/html

# Configure Apache DocumentRoot and allow overrides
RUN echo "<VirtualHost *:80>\n\
    DocumentRoot /var/www/html\n\
    <Directory /var/www/html>\n\
        AllowOverride All\n\
        Require all granted\n\
    </Directory>\n\
</VirtualHost>" > /etc/apache2/sites-available/000-default.conf

# Restart apache in foreground
CMD ["apache2-foreground"]
