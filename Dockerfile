FROM php:8.2-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public

RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

WORKDIR /var/www/html

COPY src/ /var/www/html/src/
COPY public/ /var/www/html/public/

RUN printf '%s\n' \
    'ServerTokens Prod' \
    'ServerSignature Off' \
    '<IfModule mod_headers.c>' \
    '    Header always set X-Content-Type-Options "nosniff"' \
    '    Header always set X-Frame-Options "SAMEORIGIN"' \
    '    Header always set Referrer-Policy "strict-origin-when-cross-origin"' \
    '</IfModule>' \
    > /etc/apache2/conf-available/security-headers.conf \
    && a2enconf security-headers \
    && chown -R root:www-data /var/www/html \
    && chmod -R u=rwX,g=rX,o=rX /var/www/html
