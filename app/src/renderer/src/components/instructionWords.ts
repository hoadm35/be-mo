import { language } from '../../../shared/i18n'

const W = {
  vi: {
    globalTitle: 'Chỉ dẫn viết tóm tắt (cho mọi cuộc họp)',
    globalHint: 'Dặn AI cách viết: giọng văn, mục cần có, từ giữ nguyên, ai là người phụ trách… Áp dụng cho mọi bản tóm tắt mới.',
    globalPlaceholder: 'Ví dụ: Giữ nguyên từ mượn như claim, không dịch. Chỉ ghi người phụ trách khi lời nói nêu rõ ai làm.',
    saved: 'Đã lưu',
    tplTitle: 'Mẫu biên bản mặc định (tiếng Việt)',
    tplHint: 'Đây là chỉ dẫn gốc Bé Mõ dùng để viết biên bản tiếng Việt. Sửa thoải mái; bản sửa áp dụng cho mọi bản tóm tắt mới.',
    tplReset: 'Khôi phục mặc định',
    blockTitle: 'Từ khóa lời ảo cần loại bỏ',
    blockHint: 'Khi không có tiếng nói, Whisper hay bịa ra câu quen thuộc (ví dụ "La La School", "Ghiền Mì Gõ"). Mỗi dòng một cụm; dòng nào ngắn mà chứa cụm đó sẽ bị bỏ. Đã chặn sẵn các cụm phổ biến; áp dụng cho bản chép lời mới.',
    blockPlaceholder: 'Mỗi dòng một cụm, ví dụ:\nla la school\nghiền mì gõ',
    meetingLabel: 'Chỉ dẫn riêng cho cuộc họp này (được lưu, ưu tiên hơn chỉ dẫn chung)',
    meetingPlaceholder: 'Ví dụ: Cuộc này chỉ cần danh sách việc cần làm.',
  },
  en: {
    globalTitle: 'Summary instructions (all meetings)',
    globalHint: 'Tell the AI how to write: tone, sections, words to keep, who is responsible… Applies to every new summary.',
    globalPlaceholder: 'Example: Keep loanwords like claim as they are. Name an owner only when it was clearly said who does it.',
    saved: 'Saved',
    tplTitle: 'Default minutes template (Vietnamese)',
    tplHint: 'This is the built-in instruction used to write Vietnamese minutes. Edit it freely; your version applies to every new summary.',
    tplReset: 'Restore default',
    blockTitle: 'Made-up phrases to drop',
    blockHint: 'Over silence Whisper makes up familiar lines (e.g. "La La School"). One phrase per line; a short line containing one is dropped. Common ones are blocked already; applies to new transcripts.',
    blockPlaceholder: 'One phrase per line, e.g.\nla la school',
    meetingLabel: 'Instructions for this meeting only (kept, and they win over the general ones)',
    meetingPlaceholder: 'Example: This one only needs the list of tasks.',
  },
}
export const instructionWords = () => (language() === 'en' ? W.en : W.vi)
