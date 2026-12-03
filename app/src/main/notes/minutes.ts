/**
 * Mẫu biên bản họp tiếng Việt: bốn mục theo thứ tự cố định. Thay cho phần "chủ đề + Next steps" của enhancePrompt
 * khi người dùng ghi chú bằng tiếng Việt. Ngôn ngữ khác trả về chuỗi rỗng (dùng mẫu gốc).
 */
export function minutesPrompt(language: string, spelling: string): string {
  if (language !== 'vi') return ''
  return [
    '- Viết biên bản bằng tiếng Việt, đúng bốn mục dưới đây, theo đúng thứ tự, tiêu đề mục giữ nguyên. Mục nào không có nội dung thì ghi "Không có", không bỏ mục.',
    '- Mục Nội dung chính không bao giờ ghi "Không có": luôn viết ít nhất một dòng nói cuộc trò chuyện về gì, kể cả khi chỉ là chào hỏi hoặc thử âm thanh (ví dụ "Hai bên thử âm thanh và hỏi nhau có nghe rõ không"). Chỉ ba mục sau mới được ghi "Không có".',
    '- Chỉ dùng điều đã được nói hoặc đã gõ. Không bịa số liệu, tên, ngày.',
    '- Việc cần làm: mỗi dòng một việc, ghi "**Tên người phụ trách:** việc, hạn (nếu có nói)". Tên lấy từ danh sách người dự họp hoặc từ chính transcript; không đoán. Người phụ trách là người được giao việc hoặc tự nhận, không phải người vừa nói câu đó (ví dụ "A bảo B nên làm X" thì người phụ trách là B). Từ mượn tiếng Anh như claim, email, deadline giữ nguyên, không tự dịch. Chỗ nào transcript không rõ ai nhận thì ghi "chưa rõ người phụ trách".',
    ...(spelling ? [spelling] : []),
    '',
    'Khuôn biên bản (giữ nguyên các tiêu đề):',
    '## Nội dung chính',
    '- <ý chính, theo chủ đề, kèm số liệu cụ thể>',
    '## Quyết định đã thống nhất',
    '- <quyết định, nói rõ ràng>',
    '## Việc cần làm',
    '- **<Tên>:** <việc>, hạn <khi nào>',
    '## Vấn đề còn treo',
    '- <câu hỏi hoặc việc chưa chốt>',
  ].join('\n')
}
