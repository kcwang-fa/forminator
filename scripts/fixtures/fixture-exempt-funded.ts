// Phase 0 fixture — 免審 + 有經費 + 多資料庫系統
//
// 目的：提供一份「代表性」FormData，涵蓋 prepareCommonData() 的主要分支：
//   - 4 種人員角色（PI / co-PI / researcher / contact）
//   - 有經費（needs_funding=true）含人事費、業務費、資本門、管理費
//   - 2 個 database_requests（warehouse + other）
//   - 完整 gantt_chart、education、work_history、projects、publications
//   - apply_year_start/end（DOC-9 scope text 依賴）
//   - execution_start/end（DOC-8 資料使用期限依賴）
//
// 不追求覆蓋所有分支，只求產出的 placeholder 快照能在 Phase 1/2 重構時抓出行為漂移。

import type { FormData } from '../../src/types/form';

export const fixtureExemptFunded: FormData = {
  // 基本資訊
  project_title_zh: '本土麴黴菌感染症之流行病學分析',
  project_title_en: 'Epidemiological Analysis of Domestic Aspergillosis',
  project_year: '114',
  project_id: 'MOHW114-CDC-C-315-000001',
  project_type: 'new_1yr',
  execution_start: '2025-07-01',
  execution_end: '2026-06-30',
  responsible_unit: '疫情中心第三科',
  filing_date: '2025-05-15',
  research_focus: '傳染病流行病學',
  has_questionnaire: false,
  experiment_types: [],
  needs_funding: true,
  apply_amount: '500000',

  personnel: [
    {
      role: 'pi',
      name_zh: '王大明',
      name_en: 'Wang, Da-Ming',
      title: '研究員',
      unit: '疫情中心第三科',
      phone: '02-23959825 分機 1234',
      fax: '02-23959825',
      email: 'daming.wang@cdc.gov.tw',
      address: '10050 臺北市中正區林森南路 6 號',
      gender: 'male',
      birth_date: '1975-03-15',
      id_number: 'A123456789',
      official_phone: '02-23959825 分機 1234',
      irb_training_cert: 'A-114-0001',
      work_description: '計畫統籌、資料分析與論文撰寫',
      education: [
        { degree: '博士', degree_other: '', school: '國立臺灣大學', department: '流行病學與預防醫學研究所', grad_year: '98' },
        { degree: '碩士', degree_other: '', school: '國立陽明大學', department: '公共衛生研究所', grad_year: '91' },
      ],
      expertise: '傳染病流行病學、統計分析',
      irb_training_hours: 8,
      work_history: [
        { institution: '衛生福利部疾病管制署', title: '研究員', start_ym: '107/08', end_ym: '迄今' },
        { institution: '衛生福利部疾病管制署', title: '副研究員', start_ym: '100/01', end_ym: '107/07' },
      ],
      projects: [
        { status: 'completed', project_name: '登革熱境外移入風險評估', role: '主持人', funder: '疾管署', budget: '300,000', start_ym: '112/01', end_ym: '112/12', summary: '分析近五年境外移入個案分布與風險因子。' },
        { status: 'ongoing', project_name: '新興傳染病監測系統', role: '共同主持人', funder: '國科會', budget: '1,200,000', start_ym: '113/07', end_ym: '115/06', summary: '' },
      ],
      publications: '王大明, 李小華 (2024). 臺灣麻疹流行病學分析. 台灣公共衛生雜誌, 43(2), 145-160.',
    },
    {
      role: 'co_pi',
      name_zh: '李小華',
      name_en: 'Li, Xiao-Hua',
      title: '副研究員',
      unit: '疫情中心第三科',
      phone: '02-23959825 分機 1235',
      fax: '',
      email: 'xiaohua.li@cdc.gov.tw',
      address: '10050 臺北市中正區林森南路 6 號',
      gender: 'female',
      birth_date: '1982-08-20',
      id_number: 'B223456789',
      official_phone: '02-23959825 分機 1235',
      irb_training_cert: 'A-114-0002',
      work_description: '文獻回顧、資料品質查核',
      education: [
        { degree: '碩士', degree_other: '', school: '國立臺灣大學', department: '公共衛生學系', grad_year: '97' },
      ],
      expertise: '感染管制、實驗室診斷',
      irb_training_hours: 6,
      work_history: [
        { institution: '衛生福利部疾病管制署', title: '副研究員', start_ym: '105/01', end_ym: '迄今' },
      ],
      projects: [],
      publications: '',
    },
    {
      role: 'researcher',
      name_zh: '陳研究',
      name_en: 'Chen, Yan-Jiu',
      title: '助理研究員',
      unit: '疫情中心第三科',
      phone: '02-23959825 分機 1236',
      fax: '',
      email: 'yanjiu.chen@cdc.gov.tw',
      address: '10050 臺北市中正區林森南路 6 號',
      gender: 'female',
      birth_date: '1990-11-05',
      id_number: 'C323456789',
      official_phone: '02-23959825 分機 1236',
      irb_training_cert: 'A-114-0003',
      work_description: '資料處理、統計分析輔助',
      education: [
        { degree: '碩士', degree_other: '', school: '國立陽明交通大學', department: '公共衛生研究所', grad_year: '104' },
      ],
      expertise: '生物統計',
      irb_training_hours: 6,
      work_history: [
        { institution: '衛生福利部疾病管制署', title: '助理研究員', start_ym: '110/03', end_ym: '迄今' },
      ],
      projects: [],
      publications: '',
    },
    {
      role: 'contact',
      name_zh: '張聯絡',
      name_en: 'Chang, Lian-Luo',
      title: '技佐',
      unit: '疫情中心第三科',
      phone: '02-23959825 分機 1237',
      fax: '02-23959825',
      email: 'lianluo.chang@cdc.gov.tw',
      address: '10050 臺北市中正區林森南路 6 號',
      gender: 'female',
      birth_date: '1988-05-12',
      id_number: 'D423456789',
      official_phone: '02-23959825 分機 1237',
      irb_training_cert: '',
      work_description: '行政聯絡窗口',
      education: [],
      expertise: '',
      irb_training_hours: 0,
      work_history: [],
      projects: [],
      publications: '',
    },
  ],

  // 研究內容
  purpose: '本研究旨在分析臺灣本土麴黴菌感染症之流行病學特徵。',
  background: '麴黴菌感染症於免疫功能低下病人具高度致死率，近年本土通報數逐年上升。',
  // 此 fixture 為一年期（new_1yr），故 docgen 會把 summary_of_results 覆蓋為「不適用」；
  // 此值僅供型別完整，不影響一年期快照輸出。
  summary_of_results: '',
  methodology: '本研究採用次級資料分析，透過疾管署防疫資料庫擷取確定個案資料，以描述性統計及迴歸分析探討風險因子。',
  expected_outcome: '預期產出至少一篇 SCI 期刊論文，並提供疾管署作為防治策略參考。',
  abstract_zh: '本研究以疾管署防疫資料庫為資料來源，分析 113 至 114 年本土麴黴菌感染確定個案之人口學與臨床特徵。',
  abstract_en: 'This study uses CDC surveillance database to analyze demographic and clinical characteristics of domestic aspergillosis cases from 2024 to 2025.',
  keywords_zh: '麴黴菌感染症、流行病學、次級資料分析',
  keywords_en: 'Aspergillosis, Epidemiology, Secondary data analysis',
  outcome_type: ['paper_publish', 'report'],
  outcome_type_detail: [
    { type: 'paper_publish', count: 1, note: 'SCI 期刊', publish_date: '2026-12-31' },
    { type: 'report', count: 1, note: '結案報告', publish_date: '2026-06-30' },
  ],
  references: '1. Smith J, et al. (2023). Aspergillosis epidemiology. Clin Infect Dis.\n2. 衛生福利部疾病管制署 (2024). 傳染病監測年報。',
  // 一年期：單一年度，rows 為該年工作項目（months 長度 12）。
  gantt_chart: [
    {
      rows: [
        { task_name: '文獻回顧', months: [true, true, false, false, false, false, false, false, false, false, false, false] },
        { task_name: '資料申請與清理', months: [false, true, true, true, false, false, false, false, false, false, false, false] },
        { task_name: '統計分析', months: [false, false, false, true, true, true, true, false, false, false, false, false] },
        { task_name: '結果撰寫', months: [false, false, false, false, false, false, true, true, true, false, false, false] },
        { task_name: '論文投稿', months: [false, false, false, false, false, false, false, false, true, true, false, false] },
        { task_name: '結案報告', months: [false, false, false, false, false, false, false, false, false, false, true, true] },
        { task_name: '成果發表', months: [false, false, false, false, false, false, false, false, false, false, false, true] },
      ],
    },
  ],

  // IRB 審查
  review_type: 'exempt',
  is_multicenter: false,
  multicenter_type: '',
  multicenter_sites: [],
  exempt_category: ['public_info'],
  expedited_category: [],   // 此 fixture 為免審，簡審研究類別留空（irb003_* 皆 □）
  expedited_other_detail: '',
  exempt_reason: '本研究為次級資料研究，資料皆已去識別化，符合免審條件。',
  data_source: '本研究使用疾管署防疫資料庫，僅取得去識別化後之群體統計資料。',
  inclusion_criteria: '2018 至 2025 年通報之確定病例。',
  exclusion_criteria: '通報資料關鍵欄位缺漏無法分析者。',
  recruit_subjects: false,
  recruit_method: '',
  interact_subjects: false,
  interact_detail: '',
  privacy_during: '資料儲存於符合 ISMS 規範之加密環境。',
  privacy_after: '分析資料於計畫結束後保留三年，届滿後銷毀。',
  privacy_withdrawal: '本研究使用次級資料庫，無法回溯識別個別對象，無中途退出情形。',

  // 經費
  // 一年期 fixture：year_amounts 長度 1，等同 [amount]（多年期才會有多格）
  budget_items: [
    { id: 'consumable',  name: '消耗品',     category: '業務費', is_custom: false, year_amounts: ['30000'],  amount: '30000',  note: '試劑耗材' },
    { id: 'maintenance', name: '設備養護費', category: '業務費', is_custom: false, year_amounts: [''],       amount: '',       note: '' },
    { id: 'office',      name: '一般事務費', category: '業務費', is_custom: false, year_amounts: ['20000'],  amount: '20000',  note: '文具影印' },
    { id: 'travel',      name: '差旅費',     category: '業務費', is_custom: false, year_amounts: ['40000'],  amount: '40000',  note: '學術研討會' },
    { id: 'hardware',    name: '軟硬體設備費', category: '資本門', is_custom: false, year_amounts: ['80000'],  amount: '80000',  note: '統計軟體授權' },
    { id: 'pi_fee',      name: '計畫主持人費', category: '人事費', is_custom: false, year_amounts: ['240000'], amount: '240000', note: '2 萬×12 月' },
    { id: 'co_pi_fee',   name: '協同主持人費', category: '人事費', is_custom: false, year_amounts: ['180000'], amount: '180000', note: '1.5 萬×12 月' },
    { id: 'ra_fee',      name: '研究人力費',   category: '人事費', is_custom: false, year_amounts: [''],       amount: '',       note: '' },
    { id: 'mgmt',        name: '管理費',       category: '管理費', is_custom: false, year_amounts: [''],       amount: '', note: '自動計算' },
  ],

  has_coordination: false,

  // 資料庫申請
  db_access_route: 'it_request',
  research_folder_path: '',
  apply_unit: '疫情中心第三科',
  research_purpose_type: 'no_fund_research',
  research_purpose_other_detail: '',
  analysis_deadline: '2026-06-30',
  retention_deadline: '2029-06-30',
  delivery_format: 'digital',
  analysis_location: ['office', 'personal_pc'],
  pi_same_as_applicant: true,
  cross_link_data_center: false,
  apply_date: '2025-06-01',
  apply_year_start: '2024-01-01',
  apply_year_end: '2025-12-31',
  irb_number: 'IRB114-0123',
  db_apply_purpose: '分析本土麴黴菌感染症之人口學與臨床特徵。',
  database_requests: [
    {
      apply_system: 'warehouse',
      apply_system_other: '',
      apply_condition: '113至114年 aspergillosis 確定個案',
      data_fields: ['case_id', 'gender', 'residence', 'onset_date', 'main_symptom', 'is_dead', 'other'],
      data_fields_other: ['年齡', '實驗室檢驗結果'],
      doc8_field_purposes: [
        { field_name: '傳染病報告單電腦編號', apply_purpose: '個案識別' },
        { field_name: '性別', apply_purpose: '人口學分析' },
        { field_name: '居住縣市', apply_purpose: '地理分布分析' },
        { field_name: '發病日期(西元-yyyymmdd)', apply_purpose: '時序分析' },
        { field_name: '主要症狀', apply_purpose: '臨床表現分析' },
        { field_name: '是否死亡', apply_purpose: '致死率計算' },
        { field_name: '年齡', apply_purpose: '年齡層分析' },
        { field_name: '實驗室檢驗結果', apply_purpose: '確診標準比對' },
      ],
      db_usage_scope_item: '113至114年 aspergillosis 確定個案基本人口學與臨床資料',
      db_usage_scope_item_manual: false,
    },
    {
      apply_system: 'other',
      apply_system_other: '全國法定傳染病通報系統',
      apply_condition: '113至114年侵襲性真菌感染通報',
      data_fields: [],
      data_fields_other: [],
      doc8_field_purposes: [],
      db_usage_scope_item: '113至114年侵襲性真菌感染通報資料',
      db_usage_scope_item_manual: true,
    },
  ],
};
