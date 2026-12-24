import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

interface ErrorCollector {
  assertZeroErrors: () => void;
}

function attachErrorCollector(page: Page): ErrorCollector {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const badResponses: string[] = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      badResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertZeroErrors() {
      expect(badResponses, `HTTP >=400 responses: ${badResponses.join(' | ')}`).toEqual([]);
      expect(pageErrors, `pageerrors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
    },
  };
}

async function getBrowserLocalToday(page: Page): Promise<string> {
  return page.evaluate(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
}

test('1. Quick selector (/), exports, custom JSON round-trip & A4 print media', async ({
  page,
}, testInfo) => {
  const errors = attachErrorCollector(page);
  await page.goto('/');

  await expect(page.locator('header')).toContainText('24');
  await expect(page.locator('header')).toContainText('92');

  // Switch across all 3 language modes and verify copy + /clients link attributes
  await page.getByRole('button', { name: '香港繁中' }).click();
  await expect(page.getByRole('button', { name: '+ 加入' }).first()).toBeVisible();
  const clientsLink = page.locator('header a[href="/clients"]');
  await expect(clientsLink).toHaveAttribute('title', '客戶管理工作流程');
  await expect(clientsLink).toHaveAttribute('aria-label', '客戶管理工作流程');

  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: '+ Add' }).first()).toBeVisible();
  await expect(clientsLink).toHaveAttribute('title', 'Client workflow');
  await expect(clientsLink).toHaveAttribute('aria-label', 'Client workflow');

  await page.getByRole('button', { name: '中英雙語' }).click();
  await expect(page.getByRole('button', { name: '+ 加入 / + Add' }).first()).toBeVisible();

  // Switch to HK Chinese to verify localized sheet wording cleanly
  await page.getByRole('button', { name: '香港繁中' }).click();

  // Add 1st exercise via quick-add
  await page.getByRole('button', { name: '+ 加入' }).first().click();

  // Add 2nd exercise via Adjust modal
  await page.getByRole('button', { name: '調校數量' }).nth(1).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Increase 組數' }).click();
  await dialog.getByRole('button', { name: 'Increase 次數' }).click();
  await dialog.getByRole('button', { name: 'Increase 維持秒數' }).click();
  await dialog.getByRole('button', { name: /加入處方圖表/ }).click();

  const sheetTab = page.getByRole('button', { name: /2\. 處方圖表/ });
  await expect(sheetTab).toContainText('2');
  await sheetTab.click();

  // Verify blank defaults (no pre-filled patient/therapist sample names)
  await expect(page.locator('input[aria-label="病人姓名"]')).toHaveValue('');
  await expect(page.locator('input[aria-label="診所名稱"]')).toHaveValue('');
  await expect(page.locator('input[aria-label="物理治療師"]')).toHaveValue('');

  // Fill clinic branding & upload test SVG logo
  await page.locator('input[aria-label="診所名稱"]').fill('Harbour Physio Clinic');
  await page.locator('input[aria-label="物理治療師"]').fill('Chan Wing Sze, RPT');
  const testLogoPath = testInfo.outputPath('clinic-logo.svg');
  fs.writeFileSync(
    testLogoPath,
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="32"><rect width="80" height="32" fill="#00288E"/></svg>',
    'utf8',
  );
  await page.locator('input[type="file"][accept*="image/png"]').setInputFiles(testLogoPath);
  await expect(page.locator('#pic-amount-print-sheet')).toContainText('Harbour Physio Clinic');
  await expect(page.locator('#pic-amount-print-sheet')).toContainText('Chan Wing Sze, RPT');
  await expect(page.locator('#pic-amount-print-sheet img')).toHaveCount(1);

  // Verify local date, localized buttons, and 2 <-> 3 column toggle
  const expectedDate = await getBrowserLocalToday(page);
  await expect(page.locator('input[aria-label="日期"]')).toHaveValue(expectedDate);
  await expect(page.getByRole('button', { name: '編輯' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: '← 繼續選擇運動' })).toBeVisible();

  await expect(page.getByRole('button', { name: '2 欄排版' })).toBeVisible();
  await page.getByRole('button', { name: '2 欄排版' }).click();
  await expect(page.getByRole('button', { name: '3 欄排版' })).toBeVisible();

  // Export patient HTML
  const [exportHtmlDl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '匯出 HTML' }).click(),
  ]);
  expect(exportHtmlDl.suggestedFilename()).toBe('kinera_exercise_sheet.html');
  const exportHtmlPath = await exportHtmlDl.path();
  expect(exportHtmlPath).toBeTruthy();
  const exportHtmlContent = fs.readFileSync(exportHtmlPath!, 'utf8');
  expect(exportHtmlContent).not.toMatch(/<script/i);
  expect(exportHtmlContent).not.toMatch(/(?:src|href)=["']https?:\/\//i);
  expect(exportHtmlContent).not.toMatch(/url\(\s*["']?https?:\/\//i);
  expect(exportHtmlContent.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(/https?:\/\//i);
  expect(exportHtmlContent).toContain('<svg');
  expect(exportHtmlContent).toContain('Harbour Physio Clinic');
  expect(exportHtmlContent).toContain('Chan Wing Sze, RPT');
  expect(exportHtmlContent).toContain('data:image/svg+xml');

  // Export JSON database
  const [jsonDl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'JSON', exact: true }).click(),
  ]);
  expect(jsonDl.suggestedFilename()).toBe('kinera_exercise_database.json');
  const jsonPath = await jsonDl.path();
  expect(jsonPath).toBeTruthy();
  const jsonRaw = fs.readFileSync(jsonPath!, 'utf8');
  expect(jsonRaw).not.toMatch(/https?:\/\//i);
  const parsedJson = JSON.parse(jsonRaw) as {
    protocols: Array<{ id: string; exerciseIds: string[] }>;
    exercises: Array<{ id: string; protocolIds: string[] }>;
  };
  expect(parsedJson.protocols).toHaveLength(24);
  expect(parsedJson.exercises).toHaveLength(92);

  // Round-trip custom 2-exercise / 1-protocol JSON -> Load JSON -> Offline HTML
  const firstTwoIds = parsedJson.exercises.slice(0, 2).map((e) => e.id);
  const customDb = {
    ...parsedJson,
    protocols: [
      {
        ...parsedJson.protocols[0],
        id: 'qa-custom-proto',
        code: 'QA-01',
        nameZh: '測試方案',
        nameEn: 'QA Custom Protocol',
        exerciseIds: firstTwoIds,
      },
    ],
    exercises: parsedJson.exercises.slice(0, 2).map((ex) => ({
      ...ex,
      protocolIds: ['qa-custom-proto'],
    })),
  };
  const customDbPath = testInfo.outputPath('custom_db.json');
  fs.writeFileSync(customDbPath, JSON.stringify(customDb, null, 2), 'utf8');

  await page.locator('input[type="file"][accept*=".json"]').setInputFiles(customDbPath);
  await expect(page.getByText(/1 方案 \/ 2 運動/)).toBeVisible();

  const [offlineHtmlDl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '離線 HTML' }).click(),
  ]);
  expect(offlineHtmlDl.suggestedFilename()).toBe('kinera_exercise_sheet_standalone.html');
  const offlineHtmlPath = await offlineHtmlDl.path();
  expect(offlineHtmlPath).toBeTruthy();
  const offlineHtmlContent = fs.readFileSync(offlineHtmlPath!, 'utf8');
  expect(offlineHtmlContent).not.toMatch(/<script[^>]+src=/i);
  const dbMatch = offlineHtmlContent.match(
    /<script id="kinera-exercise-db" type="application\/json">([\s\S]*?)<\/script>/,
  );
  expect(dbMatch).toBeTruthy();
  const embeddedDb = JSON.parse(dbMatch![1].replace(/<\\\//g, '</')) as {
    protocols: unknown[];
    exercises: unknown[];
  };
  expect(embeddedDb.protocols).toHaveLength(1);
  expect(embeddedDb.exercises).toHaveLength(2);

  // Reload to restore default 92 exercises and verify branding persists (patient name stays blank)
  await page.reload();
  await page.getByRole('button', { name: '香港繁中' }).click();
  await page.getByRole('button', { name: '+ 加入' }).first().click();
  await page.getByRole('button', { name: '+ 加入' }).nth(1).click();
  await page.getByRole('button', { name: /2\. 處方圖表/ }).click();
  await expect(page.locator('input[aria-label="病人姓名"]')).toHaveValue('');
  await expect(page.locator('input[aria-label="診所名稱"]')).toHaveValue('Harbour Physio Clinic');
  await expect(page.locator('input[aria-label="物理治療師"]')).toHaveValue('Chan Wing Sze, RPT');
  await expect(page.locator('#pic-amount-print-sheet img')).toHaveCount(1);
  await page.getByRole('button', { name: '移除標誌' }).click();
  await expect(page.locator('#pic-amount-print-sheet img')).toHaveCount(0);

  await page.emulateMedia({ media: 'print' });
  const headerDisplay = await page.locator('header').evaluate((el) => getComputedStyle(el).display);
  expect(headerDisplay).toBe('none');
  const noPrintDisplays = await page
    .locator('.no-print')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).display));
  for (const d of noPrintDisplays) {
    expect(d).toBe('none');
  }
  await expect(page.locator('#pic-amount-print-sheet')).toBeVisible();
  await expect(page.locator('#pic-amount-print-sheet .print-avoid-break')).toHaveCount(2);

  errors.assertZeroErrors();
});

test('2. Standalone HTML (/kinera_exercise_sheet_standalone.html)', async ({ page }) => {
  const errors = attachErrorCollector(page);
  await page.goto('/kinera_exercise_sheet_standalone.html');

  expect(new URL(page.url()).pathname).toBe('/kinera_exercise_sheet_standalone.html');
  await expect(page.locator('#app-sub')).toContainText('24');
  await expect(page.locator('#app-sub')).toContainText('92');

  await page.locator('#lang-en').click();
  await expect(page.locator('#search-input')).toHaveAttribute('placeholder', 'Search…');

  await page.locator('#lang-zh').click();
  await expect(page.locator('#search-input')).toHaveAttribute('placeholder', '搜尋運動…');

  // Quick-add 1st exercise + adjust 2nd exercise
  await page.locator('#ex-grid [data-qadd]').first().click();
  await page.locator('#ex-grid article.kp-ex-card').nth(1).locator('button[data-open]').click();
  await expect(page.locator('#modal-bg')).not.toHaveClass(/hidden/);
  await page.locator('#m-save').click();
  await expect(page.locator('#sheet-count')).toHaveText('2');

  await page.locator('#tab-sheet').click();
  const expectedDate = await getBrowserLocalToday(page);
  await expect(page.locator('#meta-date')).toHaveValue(expectedDate);
  await expect(page.locator('#meta-patient')).toHaveValue('');
  await expect(page.locator('#meta-clinic')).toHaveValue('');
  await expect(page.locator('#meta-physio')).toHaveValue('');
  await expect(page.locator('#print-sheet button', { hasText: '編輯' }).first()).toBeVisible();

  await page.locator('#meta-clinic').fill('Peak Rehab HK');
  await page.locator('#meta-physio').fill('Wong Ka Fai, PT');

  const [exportDl] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#btn-export-html').click(),
  ]);
  expect(exportDl.suggestedFilename()).toBe('kinera_exercise_sheet.html');
  const exportContent = fs.readFileSync((await exportDl.path())!, 'utf8');
  expect(exportContent).not.toMatch(/<script/i);
  expect(exportContent).toContain('<svg');
  expect(exportContent).toContain('Peak Rehab HK');
  expect(exportContent).toContain('Wong Ka Fai, PT');

  await page.reload();
  await page.locator('#tab-sheet').click();
  await expect(page.locator('#meta-patient')).toHaveValue('');
  await expect(page.locator('#meta-clinic')).toHaveValue('Peak Rehab HK');
  await expect(page.locator('#meta-physio')).toHaveValue('Wong Ka Fai, PT');

  errors.assertZeroErrors();
});

test('3. Clinician 4-step workflow & /login', async ({ page }) => {
  const errors = attachErrorCollector(page);

  await page.goto('/clients');
  await expect(page.locator('main').getByText('Elena Chan').first()).toBeVisible();
  await page.reload();
  await expect(page.locator('main').getByText('Elena Chan').first()).toBeVisible();

  await page.goto('/clients/elena-chan/library');
  await expect(page.getByRole('button', { name: /Sports therapy/i })).toBeVisible();
  await expect(page.getByText('KP-01')).toBeVisible();
  await expect(page.getByText('KP-24')).toBeVisible();
  await page.getByRole('button', { name: /Sports therapy/i }).click();
  await page.getByRole('button', { name: /All specialties/i }).click();

  await page.goto('/clients/elena-chan/dosing');
  await expect(page.getByText(/3 sets × 10 reps/)).toBeVisible();
  await page.getByRole('button', { name: 'Increase Sets' }).first().click();
  await expect(page.getByText(/4 sets × 10 reps/)).toBeVisible();

  await page.goto('/clients/elena-chan/share');
  await expect(page.locator('svg[aria-label*="QR code"]')).toBeVisible();
  await expect(page.locator('a[href="/p/elena-w3"]').first()).toBeVisible();
  await page.getByRole('link', { name: /Quick sheet/i }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/login');
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
  await page.locator('a[href="/"]').first().click();
  await expect(page).toHaveURL(/\/$/);

  errors.assertZeroErrors();
});

test('4. Patient portal (/p/elena-w3) & reload persistence', async ({ page }) => {
  const errors = attachErrorCollector(page);
  await page.goto('/p/elena-w3');

  await expect(page.getByText('Bird-Dog Core Hold')).toBeVisible();
  await expect(page.getByText('鳥狗式對側手腳延伸')).toBeVisible();
  await expect(page.getByText('Stop if pain > 2/10')).toBeVisible();

  // Open & close demo modal
  await page.locator('article').first().locator('svg').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: /Close/i }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  // Mark done
  await page.getByRole('button', { name: 'Mark done' }).first().click();
  await expect(page.getByText('1 of 3 completed today')).toBeVisible();

  // Above pain limit warning
  await page.getByRole('radio', { name: '4' }).click();
  await expect(page.getByRole('alert')).toContainText('Above your pain limit (VAS 2/10)');

  // Submit check-in within limit
  await page.getByRole('radio', { name: '2' }).click();
  await page.locator('textarea').fill('Playwright QA note');
  await page.getByRole('button', { name: /Submit today’s check-in/i }).click();
  await expect(page.getByText('Check-in sent to Dr. Maya Lin (VAS 2/10)')).toBeVisible();

  // Reload and assert persistence
  await page.reload();
  await expect(page.getByText('1 of 3 completed today')).toBeVisible();
  await expect(page.getByText('Check-in sent to Dr. Maya Lin (VAS 2/10)')).toBeVisible();

  errors.assertZeroErrors();
});

test('5. Real browser localStorage v2 -> v3 migration', async ({ page }) => {
  const errors = attachErrorCollector(page);
  await page.goto('/clients');

  const legacyId = 'elena-' + 'rostova';
  await page.evaluate((oldId) => {
    localStorage.setItem(
      'kinera-physio-web-store',
      JSON.stringify({
        version: 2,
        state: {
          session: { role: 'patient', patientId: oldId },
          favoriteExerciseIds: ['cat-cow'],
          patients: [
            {
              id: oldId,
              name: 'Elena Old',
              email: 'old@example.com',
              phone: '+852 9000 0000',
              birthYear: 1988,
              condition: 'Lumbar stabilization',
              planCode: 'elena-w3',
              precaution: '',
              avgPain: 2,
              adherence: 80,
              painTrend: [3, 2],
              avatarColor: '#1E40AF',
              completions: {},
              checkIns: [],
              weekLog: ['done', 'done', 'pending', 'pending', 'pending', 'pending', 'pending'],
              plan: {
                title: 'Legacy v2 plan',
                week: 3,
                totalWeeks: 6,
                sessionsPerDay: 1,
                status: 'shared',
                hasUnsharedChanges: false,
                noteForPatient: '',
                items: [
                  {
                    id: 'item-1',
                    exerciseId: 'cat-cow',
                    dosing: { sets: 3, reps: 10, seconds: 0, timeMode: 'hold', painLimit: 3 },
                    cue: 'Move gently.',
                    schedule: 'Daily',
                  },
                ],
              },
            },
          ],
        },
      }),
    );
  }, legacyId);

  await page.reload();
  await expect(page.locator('main').getByText('Elena Chan').first()).toBeVisible();

  const migrated = await page.evaluate(() => {
    const raw = localStorage.getItem('kinera-physio-web-store');
    return raw ? JSON.parse(raw) : null;
  });
  expect(migrated?.version).toBe(3);
  expect(migrated?.state?.patients?.[0]?.id).toBe('elena-chan');
  expect(migrated?.state?.patients?.[0]?.name).toBe('Elena Chan');
  expect(migrated?.state?.patients?.[0]?.plan?.items?.[0]?.exerciseId).toBe('lumb-cat');
  expect(migrated?.state?.favoriteExerciseIds).toContain('lumb-cat');
  expect(migrated?.state?.session?.patientId).toBe('elena-chan');

  errors.assertZeroErrors();
});

test('6. Mobile viewport (390x844) has no horizontal overflow', async ({ page }) => {
  const errors = attachErrorCollector(page);
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ['/', '/clients', '/p/elena-w3']) {
    await page.goto(route);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      metrics.scrollWidth,
      `${route}: scrollWidth (${metrics.scrollWidth}) exceeded innerWidth (${metrics.innerWidth})`,
    ).toBeLessThanOrEqual(metrics.innerWidth);
  }

  errors.assertZeroErrors();
});

test('7. Clinical review sheet (/clinical_review_sheet.html)', async ({ page }) => {
  const errors = attachErrorCollector(page);
  await page.goto('/clinical_review_sheet.html');

  expect(new URL(page.url()).pathname).toBe('/clinical_review_sheet.html');
  await expect(page.locator('.rv-card')).toHaveCount(92);
  const svgCount = await page.locator('.rv-card svg').count();
  expect(svgCount).toBeGreaterThanOrEqual(184);

  // Filter to elbow/wrist/hand region (13 exercises)
  await page.locator('#rv-region').selectOption('elbow');
  await expect(page.locator('.rv-card:not(.hidden)')).toHaveCount(13);

  // Filter to the 4 highlighted wrist poses
  await page.locator('#rv-status').selectOption('wrist');
  await expect(page.locator('.rv-card:not(.hidden)')).toHaveCount(4);

  // Reset filters, mark first exercise approved with a note, reload and verify persistence
  await page.locator('#rv-region').selectOption('all');
  await page.locator('#rv-status').selectOption('all');
  const firstCard = page.locator('.rv-card').first();
  await firstCard.locator('[data-set-status="approved"]').click();
  await firstCard.locator('.rv-note').fill('HK wording verified');
  await expect(page.locator('#stat-reviewed')).toContainText('1 / 92');

  await page.reload();
  await expect(page.locator('#stat-reviewed')).toContainText('1 / 92');
  await expect(page.locator('.rv-card').first().locator('.rv-note')).toHaveValue(
    'HK wording verified',
  );
  await expect(page.locator('.rv-card').first()).toHaveClass(/status-approved/);

  errors.assertZeroErrors();
});
