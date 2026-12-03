import { language } from '../../../shared/i18n'

export const TOUR_KEY = 'bemo.tourDone'
export const TOUR_EVENT = 'bemo:tour'

export type TourStep = { target?: string; title: string; body: string }

/** Bé Mõ speaks Vietnamese and English only: the tour keeps its own two tables, not the 32-language one */
const STEPS: Record<'vi' | 'en', TourStep[]> = {
  vi: [
    { title: 'Chào mừng đến Bé Mõ', body: 'Bé Mõ ghi âm cuộc họp, chép lời và viết biên bản ngay trên máy bạn. Xem nhanh 4 bước nhé.' },
    { target: '[data-testid="recording-choices"], [data-testid="home"]', title: '1. Ghi âm', body: 'Bấm ghi khi cuộc họp bắt đầu. Cuộc gọi Teams cũng được: Bé Mõ nghe cả tiếng bạn lẫn tiếng người kia.' },
    { target: '[data-testid="past-note"], [data-testid="home"]', title: '2. Bản chép lời', body: 'Sau khi dừng, mở cuộc họp để xem lời được chép theo từng người nói. Nếu chữ sai nhiều, kiểm tra loa/mic đang chọn.' },
    { title: '3. Tóm tắt', body: 'Bấm "Viết tóm tắt" để có biên bản gồm ý chính, quyết định và việc cần làm. Chọn model trên máy hoặc dùng API key (Claude, ChatGPT, Gemini).' },
    { title: '4. Máy yếu thì sao?', body: 'Vào Cài đặt → AI để xem máy có đủ sức chạy model không, bật/tắt GPU, hoặc chuyển sang API key cho nhanh. Bạn có thể xem lại hướng dẫn này trong Cài đặt.' },
  ],
  en: [
    { title: 'Welcome to Bé Mõ', body: 'Bé Mõ records meetings, transcribes them and writes the minutes on your own computer. Four quick steps.' },
    { target: '[data-testid="recording-choices"], [data-testid="home"]', title: '1. Record', body: 'Start recording when the meeting begins. Teams calls work too: Bé Mõ hears both you and the other side.' },
    { target: '[data-testid="past-note"], [data-testid="home"]', title: '2. Transcript', body: 'After you stop, open the meeting to read the transcript by speaker. If the text is wrong, check the speaker and microphone chosen.' },
    { title: '3. Summary', body: 'Press "Write summary" for the main points, decisions and tasks. Use the model on this computer or an API key (Claude, ChatGPT, Gemini).' },
    { title: '4. Weak computer?', body: 'Settings → AI shows whether this computer can run the model, lets you turn the GPU on or off, or switch to an API key. You can replay this tour in Settings.' },
  ],
}
export const tourSteps = (): TourStep[] => STEPS[language() === 'en' ? 'en' : 'vi']
export const tourWords = () => language() === 'en'
  ? { next: 'Next', back: 'Back', skip: 'Skip', done: 'Done', replay: 'Replay the tour', of: (i: number, n: number) => `${i} of ${n}` }
  : { next: 'Tiếp', back: 'Quay lại', skip: 'Bỏ qua', done: 'Xong', replay: 'Xem lại hướng dẫn', of: (i: number, n: number) => `${i}/${n}` }

export function tourSeen(): boolean { try { return window.localStorage.getItem(TOUR_KEY) === '1' } catch { return true } }
export function markTourSeen() { try { window.localStorage.setItem(TOUR_KEY, '1') } catch { /* it just shows again next time */ } }
