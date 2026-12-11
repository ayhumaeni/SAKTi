import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../video/node_modules/playwright-core/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = path.resolve(__dirname, '.export_tmp');

const VIEWPORT = { width: 1600, height: 900 };
const DEVICE_SCALE = 2;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Google Chrome atau Microsoft Edge tidak ditemukan.');
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = decodeURIComponent(cleanUrl).replace(/^\/+/, '') || 'index.html';
      const fullPath = path.resolve(rootDir, rel);
      if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath)) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function waitForAllIframes(page) {
  await page.evaluate(async () => {
    const iframes = Array.from(document.querySelectorAll('iframe'));
    await Promise.all(
      iframes.map(
        (iframe) =>
          new Promise((resolve) => {
            const checkReady = async () => {
              try {
                const doc = iframe.contentDocument;
                if (!doc || !doc.body || doc.readyState !== 'complete') return false;
                if (doc.fonts && doc.fonts.ready) {
                  await doc.fonts.ready;
                }
                const imgs = Array.from(doc.images || []);
                await Promise.all(
                  imgs.map((img) =>
                    img.complete
                      ? Promise.resolve()
                      : new Promise((r) => {
                          img.addEventListener('load', r, { once: true });
                          img.addEventListener('error', r, { once: true });
                          setTimeout(r, 4000);
                        })
                  )
                );
                // Wait briefly for Tailwind CDN to inject runtime <style>
                const startWait = Date.now();
                while (Date.now() - startWait < 3000) {
                  const hasTw = Array.from(doc.head.querySelectorAll('style')).some(
                    (s) => s.textContent && s.textContent.includes('--tw-')
                  );
                  if (hasTw) break;
                  await new Promise((r) => setTimeout(r, 80));
                }
                // Hide scrollbars inside iframe
                if (!doc.getElementById('export-hide-scrollbars')) {
                  const st = doc.createElement('style');
                  st.id = 'export-hide-scrollbars';
                  st.textContent = `
                    ::-webkit-scrollbar { display: none !important; }
                    * { scrollbar-width: none !important; }
                  `;
                  doc.head.appendChild(st);
                }
                return true;
              } catch {
                return true;
              }
            };

            checkReady().then((ok) => {
              if (ok) {
                resolve();
                return;
              }
              const onLoad = async () => {
                await checkReady();
                resolve();
              };
              iframe.addEventListener('load', onLoad, { once: true });
              setTimeout(resolve, 6000);
            });
          })
      )
    );
  });
}

async function main() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const executablePath = findBrowser();
  const { server, port } = await startStaticServer(ROOT_DIR);

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: DEVICE_SCALE,
    });
    const page = await context.newPage();

    await page.goto(`http://127.0.0.1:${port}/index.html`, {
      waitUntil: 'load',
      timeout: 45000,
    });

    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });

    await waitForAllIframes(page);
    await page.waitForTimeout(800);

    // Inject static-slide export styles and counter badge
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.id = 'export-slide-overrides';
      style.textContent = `
        html, html.snap-enabled {
          scroll-snap-type: none !important;
          scroll-behavior: auto !important;
        }
        ::-webkit-scrollbar { display: none !important; }
        * { scrollbar-width: none !important; }

        .progress-track,
        .topbar-actions,
        .dot-rail,
        .deck-controls,
        .expand-btn,
        .expand-pill,
        #heroFullscreenBtn,
        [data-fullscreen-trigger] {
          display: none !important;
        }

        .slide {
          height: 900px !important;
          min-height: 900px !important;
          max-height: 900px !important;
          padding: 72px 64px 28px !important;
          --p: 0 !important;
        }

        [data-depth] {
          transform: none !important;
        }

        .tutorial-col {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }

        :root {
          --phone-scale: 0.79 !important;
        }

        .export-slide-counter {
          font-family: var(--font-mono);
          font-size: 0.82rem;
          font-weight: 600;
          padding: 6px 13px;
          border-radius: 999px;
          background: rgba(17, 112, 233, 0.10);
          color: var(--primary);
          white-space: nowrap;
        }

        .topbar.is-dark .export-slide-counter {
          background: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }
      `;
      document.head.appendChild(style);

      const topbarInner = document.querySelector('.topbar-inner');
      if (topbarInner && !document.getElementById('exportSlideCounter')) {
        const badge = document.createElement('div');
        badge.id = 'exportSlideCounter';
        badge.className = 'export-slide-counter';
        badge.textContent = '01 / 16';
        topbarInner.appendChild(badge);
      }

      document.querySelectorAll('.slide').forEach((s) => s.classList.add('is-visible'));
    });

    // Discover slides & their tabs
    const plan = await page.evaluate(() => {
      const slideEls = Array.from(document.querySelectorAll('.slide'));
      const items = [];
      const slideStartPage = {};

      slideEls.forEach((slideEl, slideIdx) => {
        const slideId = slideEl.id;
        const baseTitle = slideEl.getAttribute('data-title') || `Slide ${slideIdx + 1}`;
        const tabs = Array.from(slideEl.querySelectorAll('.switch-tab'));
        slideStartPage[slideId] = items.length;

        if (tabs.length === 0) {
          items.push({
            pageIndex: items.length,
            slideIdx,
            slideId,
            tabIdx: null,
            tabCount: 0,
            tabLabel: null,
            title: baseTitle,
          });
        } else {
          tabs.forEach((tab, tabIdx) => {
            const tabLabel = tab.textContent.trim();
            items.push({
              pageIndex: items.length,
              slideIdx,
              slideId,
              tabIdx,
              tabCount: tabs.length,
              tabLabel,
              title: `${baseTitle} (${tabIdx + 1}/${tabs.length}: ${tabLabel})`,
            });
          });
        }
      });

      return { items, slideStartPage, totalPages: items.length };
    });

    // Build quick lookup from (slideIdx, tabIdx) -> pageIndex
    const tabToPage = {};
    for (const item of plan.items) {
      if (item.tabIdx !== null) {
        tabToPage[`${item.slideIdx}:${item.tabIdx}`] = item.pageIndex;
      }
    }

    const exportedPages = [];

    for (const item of plan.items) {
      // Activate tab if applicable
      if (item.tabIdx !== null) {
        await page.evaluate(
          ({ slideIdx, tabIdx }) => {
            const slideEl = document.querySelectorAll('.slide')[slideIdx];
            const tabs = slideEl.querySelectorAll('.switch-tab');
            if (tabs[tabIdx]) {
              tabs[tabIdx].click();
            }
          },
          { slideIdx: item.slideIdx, tabIdx: item.tabIdx }
        );
        await waitForAllIframes(page);
        await page.waitForTimeout(500);
      }

      // Scroll slide cleanly to top & sync topbar UI
      await page.evaluate(
        ({ slideIdx, pageIndex, totalPages, title }) => {
          const slides = Array.from(document.querySelectorAll('.slide'));
          const slideEl = slides[slideIdx];
          slideEl.setAttribute('data-title', title);
          const topY = slideEl.offsetTop;
          window.scrollTo({ top: topY, behavior: 'instant' });

          const topbar = document.getElementById('topbar');
          const pill = document.getElementById('currentSlidePill');
          const counter = document.getElementById('exportSlideCounter');
          const isDark =
            slideEl.classList.contains('slide-hero') ||
            slideEl.classList.contains('slide-closing');
          if (topbar) {
            topbar.dataset.init = '1';
            topbar.classList.toggle('is-dark', isDark);
          }
          if (pill) pill.textContent = title;
          if (counter) {
            counter.textContent = `${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
          }
        },
        {
          slideIdx: item.slideIdx,
          pageIndex: item.pageIndex,
          totalPages: plan.totalPages,
          title: item.title,
        }
      );

      await page.waitForTimeout(250);

      // Extract bounding boxes of clickable links visible on this viewport
      const hotspots = await page.evaluate(
        ({ slideIdx, slideStartPage, tabToPage }) => {
          const links = [];
          const slides = Array.from(document.querySelectorAll('.slide'));
          const slideEl = slides[slideIdx];
          const vw = window.innerWidth;
          const vh = window.innerHeight;

          const pushRect = (el, targetPage, label) => {
            if (!el || targetPage === undefined || targetPage === null) return;
            const r = el.getBoundingClientRect();
            if (r.width <= 1 || r.height <= 1) return;
            if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
            links.push({
              x: Math.max(0, r.left),
              y: Math.max(0, r.top),
              w: Math.min(vw, r.right) - Math.max(0, r.left),
              h: Math.min(vh, r.bottom) - Math.max(0, r.top),
              targetPage,
              label,
            });
          };

          // Topbar brand -> slide 1 (page 0)
          const brand = document.querySelector('.topbar .brand');
          pushRect(brand, 0, 'Beranda Tutorial');

          // Switch tabs on this slide
          slideEl.querySelectorAll('.switch-tab').forEach((tab) => {
            const idx = tab.getAttribute('data-step-index');
            const target = tabToPage[`${slideIdx}:${idx}`];
            pushRect(tab, target, `Tab: ${tab.textContent.trim()}`);
          });

          // Interactive step cards on this slide
          slideEl.querySelectorAll('.step-card[data-switch-frame]').forEach((card) => {
            const idx = card.getAttribute('data-step-index');
            const target = tabToPage[`${slideIdx}:${idx}`];
            pushRect(card, target, `Langkah ${Number(idx) + 1}`);
          });

          // Internal anchor links inside this slide (#slide-1 .. #slide-9)
          slideEl.querySelectorAll('a[href^="#slide-"]').forEach((anchor) => {
            const targetId = anchor.getAttribute('href').slice(1);
            const target = slideStartPage[targetId];
            pushRect(anchor, target, anchor.textContent.trim());
          });

          return links;
        },
        {
          slideIdx: item.slideIdx,
          slideStartPage: plan.slideStartPage,
          tabToPage,
        }
      );

      const fileName = `slide_${String(item.pageIndex + 1).padStart(2, '0')}.png`;
      const outPath = path.join(TMP_DIR, fileName);
      await page.screenshot({ path: outPath, fullPage: false });

      exportedPages.push({
        ...item,
        image: outPath,
        hotspots,
      });

      console.log(`Captured [${String(item.pageIndex + 1).padStart(2, '0')}/${plan.totalPages}] ${item.title} (${hotspots.length} links)`);
    }

    const manifestPath = path.join(TMP_DIR, 'manifest.json');
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({ viewport: VIEWPORT, deviceScale: DEVICE_SCALE, pages: exportedPages }, null, 2),
      'utf-8'
    );
    console.log(`Manifest written to ${manifestPath}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
