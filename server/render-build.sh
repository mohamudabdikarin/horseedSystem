#!/bin/bash

# Render build script for Puppeteer Chrome installation
echo "Installing Chrome for Puppeteer..."

# Install Chrome browser for Puppeteer
npx puppeteer browsers install chrome

# Find and log the Chrome installation path
echo "Searching for Chrome installation..."
find /opt/render/.cache/puppeteer -name "chrome" -type f 2>/dev/null | head -5
find /opt/render/.cache/puppeteer -name "chrome-linux64" -type d 2>/dev/null | head -5

# List the contents of the cache directory
echo "Puppeteer cache contents:"
ls -la /opt/render/.cache/puppeteer/ 2>/dev/null || echo "Cache directory not found"

echo "Chrome installation completed!"
echo "Starting application..."