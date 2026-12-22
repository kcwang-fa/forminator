// ===== §5.4 申請流程導引（跑關順序）=====

import { Steps, Card, Tag, Space, Typography } from 'antd';
import { MailOutlined, PhoneOutlined, FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { DOC_NAMES, type DocId } from '../../data/defaults';
import { resolveActivePlan } from '../../data/planConfigs';
import { useFormStore } from '../../hooks/useFormStore';

const { Text, Link } = Typography;

export default function WorkflowGuide() {
  const { watch } = useFormStore();
  const reviewType = watch('review_type');
  const outputCategories = watch('output_categories') ?? [];
  const databaseRoute = watch('db_access_route');
  const consentDesign = watch('expedited_consent_design');
  const active = resolveActivePlan(reviewType, outputCategories, databaseRoute);

  // 跑關流程依勾選的成果類別過濾：整關文件都沒被選到就整關隱藏，保留的關卡內也只留會產出的文件。
  const activeDocSet = new Set<string>(active.docs);
  const workflowSteps = active.planConfig.workflowSteps
    .map((step) => {
      const documents = step.documents.filter((doc) => activeDocSet.has(doc));
      const refDocuments = [...(step.refDocuments ?? [])];
      const isIrbSubmissionStep = documents.includes('DOC-12');

      if (
        isIrbSubmissionStep
        && consentDesign === 'provide'
        && !refDocuments.some((ref) => ref.label === 'IRB-005 研究對象說明暨同意書')
      ) {
        refDocuments.push({ label: 'IRB-005 研究對象說明暨同意書' });
      }

      return { ...step, documents, refDocuments };
    })
    .filter((step) => step.documents.length > 0);

  if (workflowSteps.length === 0) {
    return (
      <div style={{ marginTop: 32 }}>
        <Card title="📋 申請流程導引（跑關順序）" style={{ borderColor: '#d9d4cc' }}>
          <Text type="secondary">此計畫類型的申請流程說明尚在準備中。</Text>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 32 }}>
      <Card title="📋 申請流程導引（跑關順序）" style={{ borderColor: '#1677ff' }}>
        <div style={{ background: '#e6f4ff', border: '1px solid #91caff', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
          <Text strong style={{ color: '#0958d9' }}>💡 署內研究計畫書（DOC-2）目錄頁碼更新方式</Text>
          <div style={{ marginTop: 6, fontSize: 13, color: '#333' }}>
            下載後以 Word 開啟，全選後按下快捷鍵更新欄位即可自動帶入正確頁碼：
          </div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, fontSize: 13 }}>
            <li><Text strong>Windows：</Text>Ctrl + A → F9</li>
            <li><Text strong>Mac：</Text>⌘ Command + A → fn + F9（或右鍵目錄 → 更新欄位）</li>
          </ul>
        </div>

        <Steps
          orientation="vertical"
          current={-1}
          items={workflowSteps.map((step) => ({
            title: (
              <Text strong style={{ fontSize: 16 }}>
                {step.title}
              </Text>
            ),
            description: (
              <div style={{ paddingBottom: 16 }}>
                <p style={{ margin: '8px 0' }}>{step.description}</p>

                <Space wrap style={{ marginBottom: 8 }}>
                  <Text type="secondary">所需文件：</Text>
                  {step.refDocuments?.map((ref) => (
                    <Tag key={ref.label} icon={<FileTextOutlined />} color="default">
                      {ref.label}
                    </Tag>
                  ))}
                  {step.documents.map((doc) => (
                    <Tag key={doc} icon={<FileTextOutlined />} color="blue">
                      {DOC_NAMES[doc as DocId] || doc}
                    </Tag>
                  ))}
                </Space>

                {step.contact && (
                  <div style={{ background: '#f6f8fa', borderRadius: 8, padding: 12, marginTop: 8 }}>
                    <Text strong>聯絡人：{step.contact.unit} {step.contact.name}</Text>
                    <br />
                    <Space style={{ marginTop: 4 }}>
                      <MailOutlined />
                      <Link href={`mailto:${step.contact.email}`}>{step.contact.email}</Link>
                    </Space>
                    <br />
                    <Space style={{ marginTop: 4 }}>
                      <PhoneOutlined />
                      <Text>{step.contact.phone}</Text>
                    </Space>
                  </div>
                )}

                {step.signatureNotes && step.signatureNotes.length > 0 && (
                  <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 8, padding: 12, marginTop: 8 }}>
                    <Text strong>簽章提醒</Text>
                    <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
                      {step.signatureNotes.map((note) => <li key={note}>{note}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ),
            icon: <CheckCircleOutlined />,
          }))}
        />
      </Card>
    </div>
  );
}
