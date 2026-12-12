#!/bin/bash
set -e

# Default values from build time
DEFAULT_API_URL="http://localhost:5551/api"
DEFAULT_BACKEND_URL="http://localhost:5551"

# Determine backend URL for nginx configuration
# Priority: NGINX_BACKEND_URL > API_HOST > VITE_BACKEND_URL > default (backend:5551)
if [ ! -z "$NGINX_BACKEND_URL" ]; then
  # Direct override for nginx backend URL (useful for host network mode)
  NGINX_BACKEND="${NGINX_BACKEND_URL}"
  echo "Using NGINX_BACKEND_URL: $NGINX_BACKEND"
elif [ ! -z "$API_HOST" ]; then
  # Custom host configuration
  API_PORT="${API_PORT:-5551}"
  NGINX_BACKEND="http://${API_HOST}:${API_PORT}"
  echo "Using custom host configuration: $API_HOST:$API_PORT"
elif [ ! -z "$VITE_BACKEND_URL" ]; then
  # Use VITE_BACKEND_URL if provided
  NGINX_BACKEND="${VITE_BACKEND_URL}"
  echo "Using VITE_BACKEND_URL: $NGINX_BACKEND"
else
  # Default: use service name for bridge network
  NGINX_BACKEND="http://backend:5551"
  echo "Using default backend service name: backend:5551"
fi
# nginx.conf appends paths such as /api to this, so drop a trailing "/".
NGINX_BACKEND="${NGINX_BACKEND%/}"
# The app icon location is a regex location, where nginx refuses a proxy_pass
# that carries a path. It gets the origin, and puts any path in front of the
# request itself, so a backend behind a path prefix still works.
NGINX_BACKEND_ORIGIN=$(printf '%s' "$NGINX_BACKEND" | sed -E 's#^([A-Za-z][A-Za-z0-9+.-]*://[^/]+).*#\1#')
NGINX_BACKEND_PATH="${NGINX_BACKEND#"$NGINX_BACKEND_ORIGIN"}"

# Runtime values from docker-compose environment variables for JavaScript.
#
# These end up in the browser, so they default to same-origin paths rather than
# to the compose service name: nginx already proxies /api, /videos, /images,
# /images-small, /avatars and /subtitles to $NGINX_BACKEND, and "backend:5551"
# only resolves inside the container network. A stack that omits VITE_BACKEND_URL
# used to bake that unreachable origin into the bundle, which broke video covers
# (the only media addressed through it) while everything else kept working.
# Set them explicitly to serve media from a different host than the page.
DOCKER_API_URL="${VITE_API_URL-/api}"
DOCKER_BACKEND_URL="${VITE_BACKEND_URL-}"

# If API_HOST is provided, override JavaScript URLs
if [ ! -z "$API_HOST" ]; then
  API_PORT="${API_PORT:-5551}"
  DOCKER_API_URL="http://${API_HOST}:${API_PORT}/api"
  DOCKER_BACKEND_URL="http://${API_HOST}:${API_PORT}"
fi

echo "Configuring frontend with the following settings:"
echo "API URL (JS): $DOCKER_API_URL"
echo "Backend URL (JS): $DOCKER_BACKEND_URL"
echo "Backend URL (Nginx): $NGINX_BACKEND"

# Replace backend URL placeholder in nginx.conf
ESCAPED_NGINX_BACKEND=$(echo $NGINX_BACKEND | sed 's/\//\\\//g')
ESCAPED_NGINX_BACKEND_ORIGIN=$(echo $NGINX_BACKEND_ORIGIN | sed 's/\//\\\//g')
ESCAPED_NGINX_BACKEND_PATH=$(echo $NGINX_BACKEND_PATH | sed 's/\//\\\//g')
sed -i -e "s/__BACKEND_URL__/$ESCAPED_NGINX_BACKEND/g" \
  -e "s/__BACKEND_ORIGIN__/$ESCAPED_NGINX_BACKEND_ORIGIN/g" \
  -e "s/__BACKEND_PATH__/$ESCAPED_NGINX_BACKEND_PATH/g" /etc/nginx/conf.d/default.conf
echo "Updated nginx.conf with backend URL: $NGINX_BACKEND"

# Replace environment variables in the JavaScript files
# We need to escape special characters for sed
ESCAPED_DEFAULT_API_URL=$(echo $DEFAULT_API_URL | sed 's/\//\\\//g')
ESCAPED_API_URL=$(echo $DOCKER_API_URL | sed 's/\//\\\//g')
ESCAPED_DEFAULT_BACKEND_URL=$(echo $DEFAULT_BACKEND_URL | sed 's/\//\\\//g')
ESCAPED_BACKEND_URL=$(echo $DOCKER_BACKEND_URL | sed 's/\//\\\//g')

echo "Replacing $DEFAULT_API_URL with $DOCKER_API_URL in JavaScript files..."
echo "Replacing $DEFAULT_BACKEND_URL with $DOCKER_BACKEND_URL in JavaScript files..."
# The build leaves a .br and a .gz beside each script and nginx sends those in
# place of the script, so a copy made before the substitution would go on
# serving the build-time URL. Every script the substitution touches gets its
# copies made again. The API URL starts with the backend URL, so looking for
# the backend URL finds both.
find /usr/share/nginx/html -type f -name "*.js" -exec grep -lF "$DEFAULT_BACKEND_URL" {} + | while IFS= read -r file; do
  sed -i -e "s/$ESCAPED_DEFAULT_API_URL/$ESCAPED_API_URL/g" -e "s/$ESCAPED_DEFAULT_BACKEND_URL/$ESCAPED_BACKEND_URL/g" "$file"
  if [ -f "$file.gz" ]; then
    gzip -9 -c "$file" > "$file.gz"
  fi
  if [ -f "$file.br" ]; then
    # Without a fresh copy nginx falls back to the .gz, which is correct.
    brotli -q 11 -f -o "$file.br" "$file" || rm -f "$file.br"
  fi
done

echo "Environment variable substitution completed."

# Execute CMD
exec "$@" 