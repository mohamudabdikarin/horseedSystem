import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Function to find Chrome executable
export const findChromeExecutable = async () => {
  console.log('🔍 Searching for Chrome executable...');
  
  // Possible Chrome paths
  const possiblePaths = [
    // Environment variable
    process.env.PUPPETEER_EXECUTABLE_PATH,
    
    // Common system paths
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    
    // Puppeteer cache paths (try to find dynamically)
    '/opt/render/.cache/puppeteer/chrome/linux-143.0.7499.169/chrome-linux64/chrome',
  ];

  // Try to find Chrome in Puppeteer cache directory dynamically
  try {
    const cacheDir = '/opt/render/.cache/puppeteer';
    if (fs.existsSync(cacheDir)) {
      console.log('📁 Puppeteer cache directory found, searching...');
      
      const chromeDir = path.join(cacheDir, 'chrome');
      if (fs.existsSync(chromeDir)) {
        // Look for chrome directories
        const chromeVersions = fs.readdirSync(chromeDir).filter(dir => 
          dir.startsWith('linux-')
        );
        
        for (const version of chromeVersions) {
          const chromePath = path.join(chromeDir, version, 'chrome-linux64', 'chrome');
          possiblePaths.push(chromePath);
          console.log(`🔍 Found Chrome version: ${version}`);
        }
      }
    }
  } catch (error) {
    console.warn('⚠️ Could not scan Puppeteer cache directory:', error.message);
  }

  // Try to get Puppeteer's default path
  try {
    const puppeteer = await import('puppeteer');
    const defaultPath = puppeteer.default.executablePath();
    possiblePaths.unshift(defaultPath);
    console.log(`🎯 Puppeteer default path: ${defaultPath}`);
  } catch (error) {
    console.warn('⚠️ Could not get Puppeteer default path:', error.message);
  }

  // Check each path
  for (const chromePath of possiblePaths) {
    if (chromePath && fs.existsSync(chromePath)) {
      try {
        // Verify it's executable
        fs.accessSync(chromePath, fs.constants.X_OK);
        console.log(`✅ Found executable Chrome at: ${chromePath}`);
        return chromePath;
      } catch (error) {
        console.warn(`❌ Chrome found but not executable: ${chromePath}`);
      }
    }
  }

  // Try using 'which' command as last resort
  try {
    const whichResult = execSync('which google-chrome-stable || which google-chrome || which chromium-browser || which chromium', { encoding: 'utf8' }).trim();
    if (whichResult) {
      console.log(`✅ Found Chrome via 'which': ${whichResult}`);
      return whichResult;
    }
  } catch (error) {
    console.warn('⚠️ Could not find Chrome via which command');
  }

  console.error('❌ No Chrome executable found!');
  return null;
};

// If run directly, test the function
if (import.meta.url === `file://${process.argv[1]}`) {
  findChromeExecutable();
}