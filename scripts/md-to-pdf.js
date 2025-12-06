const fs = require('fs');
const path = require('path');
const marked = require('marked');
const puppeteer = require('puppeteer');

async function mdToPdf(mdPath, outPdf) {
  const md = fs.readFileSync(mdPath, 'utf8');
  const html = `<!doctype html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Assignment</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; margin: 40px; line-height: 1.6; color: #111; }
      pre { background: #f6f8fa; padding: 12px; overflow: auto; }
      code { background: #f6f8fa; padding: 2px 4px; }
      h1, h2, h3 { color: #222; }
      table { border-collapse: collapse; }
      table, th, td { border: 1px solid #aaa; padding: 6px 8px; }
    </style>
  </head>
  <body>
  ${marked.parse(md)}
  </body>
  </html>`;

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: outPdf, format: 'A4', printBackground: true, margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' } });
  await browser.close();
}

const mdPath = path.join(__dirname, '..', 'ASSIGNMENT.md');
const outPdf = path.join(__dirname, '..', 'Assignment_Integer_Overflow_Underflow.pdf');

mdToPdf(mdPath, outPdf)
  .then(() => console.log('PDF generated at', outPdf))
  .catch(err => {
    console.error('Failed to generate PDF:', err);
    process.exit(1);
  });
