// ===== DOC-14 研究資料使用審核表（附件4）placeholder 準備 =====
//
// 只在「資料取得方式 = 自行下載」時產出（見 planConfigs.ts 的 resolveActivePlan）。
// 這裡只準備「一、計畫基本資料」與資料夾路徑；去識別化切結、第三方審核、主管核決
// 都是事後才成立的事實，模板固定留白 □，不由系統代勾。

import type { FormData } from '../../types/form';
import { toRocDate } from '../date';
import { getApplySystemText, getDataFieldNames, hasDatabaseRequestContent } from '../databaseScope';

// 沒填日期時印出可手寫的底線，而不是留一片空白讓人不知道要寫什麼
const BLANK_DATE = '____年____月____日';

export function prepareDoc14Data(data: FormData) {
  // 主持人排第一，接著協同主持人、研究人員；聯絡人等行政角色不列入
  const members = (['pi', 'co_pi', 'researcher'] as const)
    .flatMap((role) => data.personnel.filter((person) => person.role === role))
    .filter((person) => person.name_zh.trim())
    // 表單要求「職稱／姓名」；沒填職稱就只印姓名，避免出現孤零零的「／」
    .map((person) => [person.title.trim(), person.name_zh.trim()].filter(Boolean).join('／'));

  // 每個申請系統一行：「倉儲系統（擷取條件）：欄位A、欄位B」
  const systems = (data.database_requests || [])
    .filter((request) => hasDatabaseRequestContent(request))
    .map((request) => {
      const condition = request.apply_condition.trim();
      const fields = getDataFieldNames(request).map((name) => name.trim()).filter(Boolean).join('、');
      return `${getApplySystemText(request)}${condition ? `（${condition}）` : ''}：${fields}`;
    });

  // 期限沿用全程計畫期間（與 DOC-8 的計畫期間同源）；實際以 IRB 許可書為準，畫面上會提醒核對
  const start = toRocDate(data.full_execution_start || data.execution_start) || BLANK_DATE;
  const end = toRocDate(data.full_execution_end || data.execution_end) || BLANK_DATE;

  return {
    doc14_fill_date: toRocDate(data.apply_date || data.filing_date) || BLANK_DATE,
    doc14_members_text: members.join('、'),
    doc14_irb_period_text: `自${start}起至${end}止`,
    // 能走自行下載，前提就是「屬業務權責且有系統權限」，所以有填系統就勾
    doc14_owned_box: systems.length > 0 ? '■' : '□',
    doc14_systems_text: systems.join('\n'),
    doc14_folder_path: data.research_folder_path.trim() || '________________________',
  };
}
