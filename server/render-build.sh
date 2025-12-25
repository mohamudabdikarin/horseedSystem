#!/bin/bash

# Render build script for Puppeteer Chrome installation
echo "Installing Chrome for Puppeteer..."

# Install Chrome browser for Puppeteer
npx puppeteer browsers install chrome

echo "Chrome installation completed!"
echo "Starting application..."