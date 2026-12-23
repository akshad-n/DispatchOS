const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

async function capture() {
  const outputDir = path.resolve(__dirname, '../../docs/internship_report');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const baseUrl = 'http://localhost:5173';
  console.log(`Connecting to ${baseUrl}...`);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  // 1. Login Page
  console.log('1. Capturing Login Page...');
  await page.goto(`${baseUrl}/login`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('#login-email', { timeout: 10000 });
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_login.png') });
  console.log('Saved fleetflow_login.png');

  // Fill credentials and click submit
  console.log('Filling login credentials...');
  await page.type('#login-email', 'admin@fleetflow.local');
  await page.type('#login-password', 'Admin@FleetFlow2026');
  await page.click('button[type="submit"]');

  // Wait for React router to transition to /dashboard
  console.log('Waiting for Dashboard redirection...');
  await page.waitForFunction(() => window.location.pathname === '/dashboard', { timeout: 15000 });
  console.log('Redirected to /dashboard!');
  await new Promise(r => setTimeout(r, 2500));
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_dashboard.png') });
  console.log('Saved fleetflow_dashboard.png');

  // 3. Booking Page
  console.log('3. Capturing Booking Page...');
  await page.goto(`${baseUrl}/book-shipment`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  try {
    const inputs = await page.$$('input[type="text"]');
    if (inputs.length >= 2) {
      await inputs[0].type('450 Tech Park, Hinjewadi Phase 1, Pune, MH 411057');
      await inputs[1].type('Container Terminal Hub, JNPT Port, Navi Mumbai, MH 400707');
    }
    const textarea = await page.$('textarea');
    if (textarea) {
      await textarea.type('Precision Industrial Sensors & Microcontroller Consignments (High Priority)');
    }
    const select = await page.$('select');
    if (select) {
      const options = await page.$$eval('select option', opts => opts.map(o => o.value));
      if (options.length > 1) {
        await page.select('select', options[1]);
      }
    }
  } catch (err) {
    console.warn('Booking form fill helper note:', err.message);
  }
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_booking.png') });
  console.log('Saved fleetflow_booking.png');

  // 4. Shipments Listing
  console.log('4. Capturing Shipments Listing...');
  await page.goto(`${baseUrl}/shipments`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_shipments.png') });
  console.log('Saved fleetflow_shipments.png');

  // 5. Vehicles Fleet List
  console.log('5. Capturing Vehicles List...');
  await page.goto(`${baseUrl}/vehicles`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_vehicles.png') });
  console.log('Saved fleetflow_vehicles.png');

  // 6. Public Tracking
  console.log('6. Capturing Tracking Interface...');
  await page.goto(`${baseUrl}/track`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(outputDir, 'fleetflow_tracking.png') });
  console.log('Saved fleetflow_tracking.png');

  await browser.close();
  console.log('ALL SCREENSHOTS CAPTURED PERFECTLY!');
}

capture().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
