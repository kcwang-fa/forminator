// ===== 研究資料使用審核表（DOC-14）模板產生腳本 =====
// 輸出：public/templates/DOC-14.docx
//
// ⚠️ 這支和其他 inject-docN.cjs 不同：其他腳本是「打開官方 Word 檔 → 塞 placeholder」，
//    但附件4 目前只拿得到 PDF（《防疫資料庫員工研究計畫使用申請作業說明》1151112 修訂），
//    沒有官方 Word 檔，所以這裡照 PDF 的版面「從零畫一份」。
//    之後若拿到官方 .docx，請改回「讀範本 → 注入」的做法，placeholder 名稱沿用即可，
//    docgen（src/utils/docgen/doc14.ts）不必動。
//
// 哪些格子自動填、哪些刻意留白：
//   - 自動填：一、計畫基本資料，以及「資料夾路徑」（使用者有填才帶）。
//   - 留白 □：二、三、四的所有勾選與簽章。這些是「做完去識別化／審核之後」的切結，
//     系統不能替人先打勾，否則文件會宣稱一件還沒發生的事。
//
// 執行：node scripts/inject-doc14.cjs  或  npm run inject-doc14

'use strict';
const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');

const OUT = path.join(__dirname, '../public/templates/DOC-14.docx');

// ── 版面常數（單位 twip，1 公分 ≈ 567 twip；數值由 PDF 量測換算）──
const TABLE_WIDTH = 8770;
const BODY_SIZE = 24;   // w:sz 的單位是「半點」，24 = 12pt
const TITLE_SIZE = 36;  // 18pt

function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 一小段同樣式的文字（Word 的 run）。字型一律標楷體，與其他官方表單一致。
function run(text, { size = BODY_SIZE, italic = false } = {}) {
  return '<w:r><w:rPr>'
    + '<w:rFonts w:ascii="DFKai-SB" w:eastAsia="DFKai-SB" w:hAnsi="DFKai-SB" w:cs="DFKai-SB" w:hint="eastAsia"/>'
    + (italic ? '<w:i/>' : '')
    + `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`
    + `</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

// 一個段落。hanging = 凸排：第一行從左邊開始、第二行起縮排，
// 讓「□ 很長的文字」換行後能對齊文字，而不是對齊方框。
function p(text, { align = 'left', hanging = 0, left = 0, before = 0, after = 0, line = 340, pageBreakBefore = false, ...style } = {}) {
  const indent = hanging || left
    ? `<w:ind w:left="${left + hanging}"${hanging ? ` w:hanging="${hanging}"` : ''}/>`
    : '';
  return `<w:p><w:pPr>${pageBreakBefore ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="atLeast"/>`
    + `${indent}<w:jc w:val="${align}"/></w:pPr>${text ? run(text, style) : ''}</w:p>`;
}

// 勾選項：凸排一個全形字寬（12pt = 240 twip）
const box = (text, opts = {}) => p(text, { hanging: 240, ...opts });

function cell(width, paragraphs) {
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>${paragraphs.join('')}</w:tc>`;
}

// 兩欄表格。rows 每筆是 [最小列高, 左格段落陣列, 右格段落陣列]。
function table(leftWidth, rows) {
  const rightWidth = TABLE_WIDTH - leftWidth;
  const border = (side) => `<w:${side} w:val="single" w:sz="6" w:space="0" w:color="auto"/>`;
  return '<w:tbl><w:tblPr>'
    + `<w:tblW w:w="${TABLE_WIDTH}" w:type="dxa"/>`
    + `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders>`
    + '<w:tblLayout w:type="fixed"/>'
    + '<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>'
    + `</w:tblPr><w:tblGrid><w:gridCol w:w="${leftWidth}"/><w:gridCol w:w="${rightWidth}"/></w:tblGrid>`
    + rows.map(([height, left, right]) =>
      // cantSplit：同一列不要被切到兩頁
      `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${height}" w:hRule="atLeast"/></w:trPr>`
      + `${cell(leftWidth, left)}${cell(rightWidth, right)}</w:tr>`).join('')
    + '</w:tbl>';
}

console.log('📄 Processing DOC-14: 研究資料使用審核表');

const body = [
  p('衛生福利部疾病管制署', { align: 'center', size: TITLE_SIZE, line: 480 }),
  p('研究計畫－研究資料使用審核表', { align: 'center', size: TITLE_SIZE, line: 480 }),
  p('填表日期：{doc14_fill_date}', { align: 'right', before: 80 }),

  p('一、計畫基本資料（由研究人員填寫）', { before: 60, after: 80 }),
  table(2760, [
    [480, [p('研究計畫名稱')], [p('{project_title_zh}')]],
    [840, [p('計畫主持人／研究人員'), p('（職稱／姓名）')], [p('{doc14_members_text}')]],
    [840, [p('核定／核准文號'), p('（IRB編號）')], [p('{irb_number}')]],
    [580, [p('IRB核定研究期限')], [p('{doc14_irb_period_text}')]],
    [1800, [p('IRB核定使用防疫資料'), p('庫名稱及欄位')], [
      box('{doc14_owned_box}屬業務權責，具有系統權限之系統名稱及核定使用欄位：'),
      p('{doc14_systems_text}', { left: 240 }),
      box('□其他：________'),
    ]],
  ]),

  p('二、資料去識別化執行紀錄（由研究人員填寫）', { before: 200, after: 80 }),
  table(1815, [
    [460, [p('執行項目')], [p('執行說明與核對')]],
    [3100, [p('資料串聯勾稽處理之隱私保護控管程序')], [
      box('□原始唯一識別碼（ID）已轉換為無從辨識個資之「研究專用替代代碼（Study ID）」。'),
      box('□已確認刪除或遮蔽：姓名、身分證字號、生日、詳細住址、病歷號等直接識別碼。'),
      box('□資料提取範圍符合最小化原則。'),
      p('*相關規範請參閱本署C21-個人資料安全控管作業指導書、C23-個資檔案盤點清冊作業指導書等相關文件。', { hanging: 120, before: 160 }),
    ]],
    [1300, [p('資料存放路徑')], [
      box('□已將處理完畢之研究專用資料，另行存放於「研究專用資料夾」中，資料夾路徑：{doc14_folder_path}'),
      box('□檔案一律加密'),
    ]],
    [1100, [p('執行同仁簽章')], [p('（簽名/職稱）：'), p('執行日期：____年____月____日')]],
  ]),

  // 第三段起換頁，與 PDF 的分頁一致，讓審核人拿到的是完整的一頁。
  // 用「段落前分頁」而不是另外插一個分頁符段落：前一頁剛好滿版時，
  // 那個多出來的段落會自己被擠到下一頁再換頁，憑空多一張白紙（實際踩過）。
  p('三、內部第三方審核', { after: 80, pageBreakBefore: true }),
  table(2016, [
    [460, [p('評估項目')], [p('審核結果（請勾選）')]],
    [1210, [p('儲存路徑與權限')], [
      box('□符合：確認該資料已獨立存放於「研究」專用資料夾，且已加密完成並限制非計畫人員之存取權限。'),
    ]],
    [2200, [p('資料處理檢視')], [
      box('□符合：抽查產出之研究資料夾，確無包含任何直接辨識個人身分之欄位。'),
      box('□符合：確認研究人員資料提取範圍符合最小化原則。'),
    ]],
    [2900, [p('審核綜合意見')], [
      box('□通過，本案資料確已落實去識別化，無個資外洩風險，准予交付研究人員執行實料數據分析。'),
      box('□不通過，請退回修正。原因：'),
      p('____________________________________________', { before: 80 }),
    ]],
    [1140, [p('審核人簽章')], [p('（簽名/職稱）：'), p('審核日期：____年____月____日')]],
  ]),

  p('四、單位主管', { before: 200, after: 120 }),
  p('核決意見：', { left: 480, after: 200 }),
  p('本案已落實「權責單位即為安全第一線」精神，並經組內第三方審核無誤。', { left: 480, after: 200 }),
  p('□准予備查（正式授權本組研究人員於安全場域內使用該研究資料夾）。', { left: 480, after: 200 }),
  p('□退回修正。', { left: 480, after: 200 }),
  p('單位主管簽章：________________  核決日期：______年______月______日', { left: 480, after: 200 }),
  p('備註：本表單併同研究計畫留存備查。', { left: 480, italic: true }),
].join('');

const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
  + body
  + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'
  + '<w:pgMar w:top="1000" w:right="1420" w:bottom="900" w:left="1700" w:header="500" w:footer="500" w:gutter="0"/>'
  + '</w:sectPr></w:body></w:document>';

// ── 健檢：每個 placeholder 必須剛好出現一次；切結與核章區不得有任何 placeholder ──
// why：注入類腳本最怕「安靜地失敗」，所以不對就直接 throw，不只印警告。
const EXPECTED = [
  'doc14_fill_date', 'project_title_zh', 'doc14_members_text', 'irb_number',
  'doc14_irb_period_text', 'doc14_owned_box', 'doc14_systems_text', 'doc14_folder_path',
];
const found = [...documentXml.matchAll(/\{([a-z0-9_]+)\}/g)].map((m) => m[1]);
if (JSON.stringify([...found].sort()) !== JSON.stringify([...EXPECTED].sort())) {
  throw new Error(`DOC-14 placeholder 不符，實得：${found.join(', ')}`);
}
if (documentXml.slice(documentXml.indexOf('三、內部第三方審核')).includes('{')) {
  throw new Error('DOC-14 審核人／單位主管區被誤放 placeholder，必須留白');
}

// .docx 本質是 ZIP；以下三個檔案是 Word 能開啟的最小組合
const zip = new PizZip();
zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
  + '<Default Extension="xml" ContentType="application/xml"/>'
  + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
  + '</Types>');
zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
  + '</Relationships>');
// image module（docgen 每份文件都會掛）會讀 document.xml.rels，故一定要有這個檔，即使是空的
zip.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
zip.file('word/document.xml', documentXml);

const buf = zip.generate({ type: 'nodebuffer', compression: 'DEFLATE' });
fs.writeFileSync(OUT, buf);
console.log(`✅ DOC-14.docx (${(buf.length / 1024).toFixed(1)} KB)`);
