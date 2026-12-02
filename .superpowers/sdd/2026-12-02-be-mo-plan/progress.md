# SDD ledger — plan: /Users/hoadm/SunGroup/projects/Bé-Mõ/docs/superpowers/plans/2026-12-02-be-mo-plan.md

Spec: /Users/hoadm/SunGroup/projects/Bé-Mõ/docs/superpowers/specs/2026-12-02-be-mo-design.md
Working tree: /home/claude/work/be-mo (container), nhánh be-mo, BASE 933b9a1, upstream = frigadehq/yogurt

Setup: Ruling: không tạo fork trên GitHub — kế hoạch Task 1 Step 1 ghi `gh repo fork`, việc đó tạo repo công khai dưới tài khoản GitHub của người dùng, là tác động ra ngoài worktree. Dùng clone cục bộ với remote `upstream`; đạt đúng mục tiêu "fork đứng độc lập" của spec mục 6D. — Cost nếu sai: thêm remote và push, vài phút.
Setup: Ruling: working tree nằm trong container, không nằm trong thư mục dự án trên máy người dùng. Lý do: mỗi lệnh device_bash bị cắt ở 120s, không đủ để tải binary Electron (~100MB qua proxy) nên 8 file test import electron hỏng; container đã có cài đặt chạy được cả suite. Chuyển giao bằng `git bundle` (một file) vào thư mục dự án. — Cost nếu sai: người dùng phải clone từ bundle thay vì dùng thẳng thư mục app-src đã có.
Setup: Ruling: test chạy trên Linux, không phải macOS. `npm run build`, `e2e` và chạy thử app phải do người dùng làm trên máy Mac. — Cost nếu sai: lỗi riêng macOS lọt tới lúc build.
Setup: Mốc nền (container, BASE 933b9a1): 321 file / 3932 test → 317 file đạt, 1 hỏng (test/systemCerts.test.ts), 3 bỏ qua; 3913 test đạt, 18 bỏ qua. Lỗi systemCerts là do container có thêm CA của agent proxy (122 vs 121 chứng thư) — lỗi môi trường, không phải lỗi code. Mốc dùng để so: 3913 đạt / 1 hỏng.

Pre-flight (quét Interfaces giữa các task):
- Task 2 (respell) × Task 3 (activeTerms): không xung đột, là phụ thuộc. Task 3 đổi *nguồn* của `w.jargon`, Task 2 đổi *cách dùng*. Kế hoạch xếp Task 2 trước Task 3 — đúng.
- Task 3 × Task 4: `spellingLine` cũng đọc `w.jargon`; test Task 4 không được giả định jargon là danh sách phẳng.
- Task 5/6/8: chỉ dùng API sẵn có (`modelsInUse`, `tooSlow`, `ChatRequest`), không chạm output task khác.

Task 1: Ruling: kế hoạch viết test theo API không tồn tại — `settings.ts` không có hàm `defaults()`; ngôn ngữ giao diện do `localeOf(s, system)` quyết, mặc định trả về locale của máy. Viết lại test theo API thật. — Cost nếu sai: không, chỉ là test sai tên hàm.
Task 1: Ruling: đặt mặc định tiếng Việt bằng cách đổi fallback của `localeOf` từ locale của máy sang hằng `DEFAULT_LOCALE = 'vi'`, tham số `system` thành không dùng (đổi tên `_system`). Spec mục 7.5 nói thẳng "chỉ cần đặt làm mặc định". — Cost nếu sai: người dùng máy đặt ngôn ngữ khác sẽ thấy tiếng Việt cho tới khi tự chọn lại trong Settings, một lần.
Task 1: complete (commits 933b9a1..76ac851, tests: npx vitest run → 318 file đạt / 3916 test đạt, 1 hỏng = test/systemCerts.test.ts đúng bằng mốc nền, lỗi môi trường container)
