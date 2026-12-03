# Bé Mõ

**Biên bản họp tự động, chạy ngay trên máy bạn, không có bot trong cuộc gọi.**

🌐 Trang chủ: **[hoadm.cloud](https://www.hoadm.cloud/)**

Bé Mõ ghi âm micro và âm thanh cuộc gọi, chép lời, rồi viết biên bản họp bằng tiếng Việt hoặc tiếng Anh. Mặc định mọi thứ xử lý trên máy. Muốn nhanh hơn, bạn có thể dùng API key của Claude, ChatGPT hoặc Gemini để viết tóm tắt.

> Bé Mõ là bản fork cá nhân của [Yogurt](https://github.com/FrigadeHQ/yogurt) (© 2026 Frigade, giấy phép MIT), do **Đào Mạnh Hoà** (Sun Group BCNTT) chỉnh sửa cho nhu cầu họp bằng tiếng Việt. Thông báo bản quyền gốc được giữ nguyên trong [LICENSE](LICENSE) và [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Dự án dùng cá nhân, không thương mại, không liên kết với Frigade.

## Bé Mõ làm được gì

- **Chép lời trực tiếp.** Ghi micro và tiếng của người bên kia, chuyển thành chữ ngay lúc họp (whisper.cpp, Parakeet).
- **Biên bản tiếng Việt.** Tóm tắt theo 4 mục: Nội dung chính, Quyết định đã thống nhất, Việc cần làm, Vấn đề còn treo. Người phụ trách là người được giao việc, không phải người đang nói.
- **Chọn AI viết tóm tắt.** Model Gemma 4 chạy trên máy, hoặc API key Claude, ChatGPT, Gemini. Key được mã hoá và lưu trên máy, chỉ chữ của bản chép lời được gửi đi, không gửi âm thanh.
- **Chỉ dẫn viết tóm tắt của riêng bạn.** Một chỉ dẫn chung trong Cài đặt, thêm chỉ dẫn riêng cho từng cuộc họp khi viết lại.
- **Kiểm tra phần cứng.** Thẻ "Phần cứng máy này" cho biết RAM, GPU, model phù hợp và tốc độ ước tính. Có công tắc bật/tắt GPU, và gợi ý dùng API key khi máy yếu.
- **Biết ai đang nói.** Đọc tên người nói từ cửa sổ Teams, Zoom hoặc Meet khi cửa sổ cuộc họp đang hiện.
- **Nhắc ghi âm khi có cuộc gọi.** Popup "Có cuộc gọi" ở lại cho đến khi bạn tự đóng. Bấm Ghi giữa chừng vẫn gắn được vào cuộc gọi Teams.
- **Lịch họp.** Mac đọc lịch Exchange/Outlook của macOS. Windows dán link iCal riêng tư (Cài đặt → Lịch).
- **Xuất ra ngoài.** Sao chép hoặc lưu Markdown, lưu bản chép lời `.vtt` (có tên người nói), lưu file âm thanh để công cụ khác phân tích.
- **Hỏi đáp qua nhiều cuộc họp**, có dẫn nguồn. Tìm theo thư mục, tiêu đề, ghi chú, bản chép lời.
- **MCP cục bộ.** Cho Claude, ChatGPT, Cursor… đọc biên bản và bản chép lời trên máy bạn khi bạn bật trong Cài đặt.
- **Tiếng Việt và tiếng Anh.** Có hướng dẫn từng bước khi mở app lần đầu, xem lại được trong Cài đặt.

## Tải về

- **Windows (64-bit):** [BeMo-windows-x64.exe](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-windows-x64.exe), trang tất cả bản: [Releases](https://github.com/hoadm35/be-mo/releases).
- **macOS (Apple Silicon):** [BeMo-mac-arm64.dmg](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-mac-arm64.dmg).

Hai liên kết chỉ hoạt động sau khi có bản phát hành (Release) đính kèm đúng tên file này và kho mã mở công khai. Bộ cài chưa ký chính thức, xem hướng dẫn bên dưới.

## Cài đặt

Tự build theo [docs/BUILD-INSTALLERS.md](docs/BUILD-INSTALLERS.md):

| Hệ điều hành | Yêu cầu | Cách có bộ cài |
|---|---|---|
| macOS | Apple Silicon, macOS 14.4 trở lên, RAM từ 8 GB | `sh scripts/release-mac.sh` trong `app/`, ra `dist/BeMo-mac-arm64.dmg` |
| Windows | Windows 10 (2004) trở lên, 64-bit, RAM từ 8 GB | GitHub Actions → **Preview builds**, tải `BeMo-windows-x64.exe` |

Bộ cài không ký chính thức. Mac: chuột phải → Open ở lần mở đầu. Windows: SmartScreen → More info → Run anyway.

Máy yếu (RAM thấp, không có GPU dùng được) nên dùng API key để viết tóm tắt nhanh hơn. Xem thẻ "Phần cứng máy này" trong Cài đặt → AI.

## Cách hoạt động

1. **Ghi âm.** Micro và âm thanh cuộc gọi, kèm ghi chú tay nếu bạn muốn.
2. **Chép lời.** whisper.cpp, Parakeet, trên máy bạn.
3. **Tóm tắt và hỏi đáp.** Model mở chạy qua llama.cpp trên máy, hoặc API key bạn chọn.

Dữ liệu cuộc họp nằm trên máy. Bé Mõ chỉ ra mạng để tải model, kiểm tra cập nhật và (nếu bạn chọn) gọi nhà cung cấp AI bằng key của bạn.

Dữ liệu và cài đặt nằm ở `~/Library/Application Support/BeMo` (Mac) hoặc `%APPDATA%\BeMo` (Windows). Nhật ký lỗi: `%APPDATA%\BeMo\logs\main.log`.

## Câu hỏi thường gặp

**Bé Mõ có vào cuộc họp không?** Không. Bé Mõ ghi micro và âm thanh phát ra từ máy bạn. Hãy báo cho mọi người trong cuộc họp là bạn đang ghi âm.

**Âm thanh có được lưu không?** Có, mặc định. Tắt được trong Cài đặt cho các cuộc họp sau.

**Có chạy offline không?** Có, sau khi tải model một lần. Dùng API key thì cần mạng khi viết tóm tắt.

**Tóm tắt bị sai người phụ trách hoặc dịch nhầm từ mượn?** Model nhỏ trên máy dễ nhầm. Thêm chỉ dẫn trong Cài đặt → AI, hoặc viết lại bằng API key.

## Phát triển

```bash
cd app
pnpm install
pnpm dev
pnpm typecheck
pnpm test
```

Lệnh build và deploy đầy đủ: xem `CACH-BUILD.md` và [docs/BUILD-INSTALLERS.md](docs/BUILD-INSTALLERS.md). Cách đóng góp: [CONTRIBUTING.md](CONTRIBUTING.md).

## Tác giả và ghi công

- **Bé Mõ**: Đào Mạnh Hoà, Sun Group BCNTT. Các phần thêm: biên bản họp tiếng Việt, chọn AI qua API key, kiểm tra phần cứng, chỉ dẫn tóm tắt, xuất `.vtt` và âm thanh, đổi tên MCP, sửa lỗi mở app trên macOS.
- **Yogurt**: © 2026 Frigade, [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt), giấy phép MIT. Phần lớn mã nguồn nền tảng là của họ.
- Các thư viện bên thứ ba: xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Nhận diện người nói bằng giọng dùng TitaNet Large (NVIDIA, CC BY 4.0) qua sherpa-onnx và ONNX Runtime.

## Giấy phép

MIT, xem [LICENSE](LICENSE).
