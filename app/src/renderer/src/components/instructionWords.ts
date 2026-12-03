import { language } from '../../../shared/i18n'

const W = {
  vi: {
    globalTitle: 'Chỉ dẫn viết tóm tắt (cho mọi cuộc họp)',
    globalHint: 'Dặn AI cách viết: giọng văn, mục cần có, từ giữ nguyên, ai là người phụ trách… Áp dụng cho mọi bản tóm tắt mới.',
    globalPlaceholder: 'Ví dụ: Giữ nguyên từ mượn như claim, không dịch. Chỉ ghi người phụ trách khi lời nói nêu rõ ai làm.',
    saved: 'Đã lưu',
    meetingLabel: 'Chỉ dẫn riêng cho cuộc họp này (được lưu, ưu tiên hơn chỉ dẫn chung)',
    meetingPlaceholder: 'Ví dụ: Cuộc này chỉ cần danh sách việc cần làm.',
  },
  en: {
    globalTitle: 'Summary instructions (all meetings)',
    globalHint: 'Tell the AI how to write: tone, sections, words to keep, who is responsible… Applies to every new summary.',
    globalPlaceholder: 'Example: Keep loanwords like claim as they are. Name an owner only when it was clearly said who does it.',
    saved: 'Saved',
    meetingLabel: 'Instructions for this meeting only (kept, and they win over the general ones)',
    meetingPlaceholder: 'Example: This one only needs the list of tasks.',
  },
}
export const instructionWords = () => (language() === 'en' ? W.en : W.vi)
