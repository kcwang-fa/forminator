// 資料取得方式分流 smoke test：
//   1. 一般申請產 DOC-7~11、自行下載只產 DOC-14，三種審查類型都一樣，且不影響研究計畫／IRB 文件。
//   2. 跑關說明跟著文件切換。
//   3. DOC-14 能完整渲染，切結與審核欄保持未勾選。
//   4. 自行下載的 IRB 草稿與範例不得宣稱「由資訊室／提供單位去識別化」。
//   5. 舊草稿沒有新欄位時，視為一般申請。
//   6. DOC-8 的論文寫作件數與「5.其他」跟著表單走，欄位名稱與官方附件2 一致。

import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Docxtemplater from 'docxtemplater';
import ImageModule from 'docxtemplater-image-module-free';
import PizZip from 'pizzip';
import fixDocPrCorruption from 'docxtemplater/js/modules/fix-doc-pr-corruption.js';
import { resolveActivePlan } from '../src/data/planConfigs';
import { prepareCommonData } from '../src/utils/docgen';
import { normalizeFormData } from '../src/utils/formNormalization';
import { buildPrivacyDraftFromScreening } from '../src/utils/exemptIrbText';
import { assessPrivacyExample, PRIVACY_EXAMPLES } from '../src/components/wizard/Step4IRB/privacyExamples';
import { fixtureExemptFunded } from './fixtures/fixture-exempt-funded';
import type { FormData } from '../src/types/form';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── 1 + 2：文件清單與跑關 ──
const IT_DOCS = ['DOC-7', 'DOC-8', 'DOC-9', 'DOC-10', 'DOC-11'];
for (const reviewType of ['exempt', 'expedited', 'full'] as const) {
  assert.deepEqual(resolveActivePlan(reviewType, ['database'], 'it_request').docs, IT_DOCS);
  assert.deepEqual(resolveActivePlan(reviewType, ['database'], 'self_download').docs, ['DOC-14']);

  // 沒勾資料庫時，取得方式不該造成任何差別
  assert.deepEqual(
    resolveActivePlan(reviewType, ['research_plan', 'irb'], 'it_request').docs,
    resolveActivePlan(reviewType, ['research_plan', 'irb'], 'self_download').docs,
  );

  // 模擬 WorkflowGuide 的過濾：只留文件有在產出清單內的關卡
  const visibleTitles = (route: FormData['db_access_route']) => {
    const plan = resolveActivePlan(reviewType, ['database'], route);
    const docs = new Set<string>(plan.docs);
    return plan.planConfig.workflowSteps
      .filter((step) => step.documents.some((doc) => docs.has(doc)))
      .map((step) => step.title);
  };
  assert.deepEqual(visibleTitles('it_request'), ['資料庫申請上簽', '送資訊室去識別化']);
  assert.deepEqual(visibleTitles('self_download'), ['單位內部第三方審核']);
}

// ── 3：DOC-14 渲染 ──
const selfDownload: FormData = {
  ...fixtureExemptFunded,
  db_access_route: 'self_download',
  research_folder_path: 'D:\\研究專用\\測試計畫',
};

// 兩份模板的渲染方式相同，只差檔名；測試資料都沒有簽名，所以真的去取圖就代表有錯
function renderTemplate(docId: 'DOC-8' | 'DOC-14', data: FormData) {
  const zip = new PizZip(readFileSync(resolve(__dirname, `../public/templates/${docId}.docx`)));
  const imageModule = new ImageModule({
    centered: false,
    getImage: () => { throw new Error(`${docId} 測試資料沒有簽名，不應嵌入簽名圖`); },
    getSize: () => [120, 40],
  });
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    delimiters: { start: '{', end: '}' },
    modules: [imageModule, fixDocPrCorruption],
  });
  doc.render(prepareCommonData(data));
  const xml = doc.getZip().file('word/document.xml')!.asText();
  return { zip: doc.getZip(), text: xml.replace(/<[^>]+>/g, ''), xml };
}

const rendered = renderTemplate('DOC-14', selfDownload);
assert.ok(!/\{[#/%]?[A-Za-z0-9_]+\}/.test(rendered.xml), 'DOC-14 不應殘留 placeholder');
assert.ok(!rendered.text.includes('undefined'), 'DOC-14 不應出現 undefined');
assert.ok(rendered.text.includes(selfDownload.project_title_zh));
assert.ok(rendered.text.includes('IRB114-0123'));
assert.ok(rendered.text.includes('倉儲系統（113至114年 aspergillosis 確定個案）：傳染病報告單電腦編號、性別'));
assert.ok(rendered.text.includes('D:\\研究專用\\測試計畫'));
// 唯一自動勾選的是「屬業務權責」；其餘 13 個都是事後切結／審核，必須留給人勾
assert.equal(rendered.text.match(/■/g)?.length, 1, '只有「屬業務權責」可自動勾選');
assert.equal(rendered.text.match(/□/g)?.length, 13, '其餘勾選格必須留白');

// 空表單也要能產出，日期與路徑退回可手寫的底線
const blank = renderTemplate('DOC-14', normalizeFormData({ personnel: fixtureExemptFunded.personnel }));
assert.ok(blank.text.includes('自____年____月____日起至____年____月____日止'));
assert.ok(blank.text.includes('資料夾路徑：____'));

// ── 4：IRB 文字 ──
const screening = {
  ...fixtureExemptFunded.review_screening,
  data_use_types: ['deidentified_database' as const],
  specimen_use_types: [],
  data_identifiability: 'provider_deidentified_unidentifiable' as const,
};
const draft = (route: FormData['db_access_route']) =>
  buildPrivacyDraftFromScreening({ ...fixtureExemptFunded, review_screening: screening, db_access_route: route }).privacy_during;
assert.match(draft('it_request'), /提供單位完成去識別化/);
assert.match(draft('self_download'), /自行下載，下載之資料已去識別化/);
assert.doesNotMatch(draft('self_download'), /提供單位完成去識別化|資訊室/);

for (const route of ['it_request', 'self_download'] as const) {
  for (const example of PRIVACY_EXAMPLES.filter((item) => item.requiresDatabaseRoute)) {
    const { level } = assessPrivacyExample(example, { review_screening: screening, recruit_subjects: false, db_access_route: route });
    assert.equal(level, example.requiresDatabaseRoute === route ? 'recommended' : 'caution');
  }
}

// ── 5：舊草稿 ──
const { db_access_route: _route, research_folder_path: _path, ...legacy } = fixtureExemptFunded;
void _route; void _path;
const migrated = normalizeFormData(legacy);
assert.equal(migrated.db_access_route, 'it_request');
assert.equal(migrated.research_folder_path, '');

// ── 6：DOC-8 對齊官方附件2 ──
// 底稿曾殘留別人手填的「1」，導致件數永遠印 1 件；用 2 件與「沒勾選」兩種情況守住
const doc8 = (outcomes: FormData['outcome_type_detail']) =>
  renderTemplate('DOC-8', { ...fixtureExemptFunded, db_access_route: 'it_request', outcome_type_detail: outcomes });
const doc8Checked = doc8([
  { type: 'paper_writing', count: 2, note: '', publish_date: '' },
  { type: 'other', count: 3, note: '衛教單張', publish_date: '' },
]);
assert.ok(doc8Checked.text.includes('■3.論文寫作2件'), '論文寫作填 2 件就要印 2 件');
const doc8Unchecked = doc8([]);
assert.ok(doc8Unchecked.text.includes('□3.論文寫作___件'), '沒勾論文寫作時件數必須留底線');
assert.ok(doc8Checked.text.includes('■5.其他3件(請簡要說明衛教單張)'), '「其他」的勾選、件數、說明都要帶入');
assert.ok(doc8Unchecked.text.includes(`□5.其他___件(請簡要說明${'_'.repeat(22)})`), '沒勾「其他」時維持官方空白格式');
// 勾了「其他」卻沒寫說明：件數照帶，說明留底線可手寫
assert.ok(doc8([{ type: 'other', count: 1, note: ' ', publish_date: '' }]).text
  .includes(`■5.其他1件(請簡要說明${'_'.repeat(22)})`));
assert.equal(doc8Checked.text.match(/申請年度/g)?.length, 3, '三個資料庫區塊都用官方欄名「申請年度」');
assert.ok(!doc8Checked.text.includes('資料期間'));
if (process.env.DOC8_OUT) {
  writeFileSync(process.env.DOC8_OUT, doc8Checked.zip.generate({ type: 'nodebuffer' }));
}

// 需要人工看版面時（DOC-8 同理用 DOC8_OUT）：DOC14_OUT=/某路徑/x.docx npm run smoke:database-route
if (process.env.DOC14_OUT) {
  writeFileSync(process.env.DOC14_OUT, rendered.zip.generate({ type: 'nodebuffer' }));
}

console.log('[database-route-smoke] ✓ 文件分流、跑關、DOC-14 渲染、IRB 文字、舊草稿相容與 DOC-8 對齊附件2');
