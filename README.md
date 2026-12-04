# Bé Mõ

**Tiếng Việt** · [English](#english)

🌐 [hoadm.cloud](https://www.hoadm.cloud/)

## Tiếng Việt

**Biên bản họp tự động, chạy ngay trên máy bạn, không có bot trong cuộc gọi.**

> Bé Mõ là bản fork cá nhân của [Yogurt](https://github.com/FrigadeHQ/yogurt) (© 2026 Frigade, MIT) do **Đào Mạnh Hoà** chỉnh sửa. Dự án cá nhân, không thương mại, không liên kết với Frigade.

![Danh sách cuộc họp](docs/images/01-danh-sach.jpg)

![Biên bản tóm tắt](docs/images/02-tom-tat.jpg)

*Ảnh dùng dữ liệu mẫu hư cấu.* 📖 **[Hướng dẫn sử dụng chi tiết](docs/HUONG-DAN.md)**

### Tính năng

- **Chép lời trực tiếp** từ micro và tiếng bên kia cuộc gọi, trên máy bạn.
- **Theo cuộc gọi Teams, Zoom…:** nút **Ghi âm** và menu bar tự đổi thành "Ghi cuộc gọi Teams" khi có cuộc gọi; lấy tên người nói từ cửa sổ cuộc gọi; cuộc gọi bị ngắt khi thêm người (chuyển 1-1 sang nhóm) quay lại trong 2 phút thì ghi tiếp vào cùng một ghi chú.
- **Biên bản tiếng Việt** 4 mục: Nội dung chính, Quyết định, Việc cần làm, Vấn đề còn treo.
- **Chọn AI viết tóm tắt:** model Gemma chạy trên máy, hoặc API key Claude, ChatGPT, Gemini.
- **Chỉ dẫn tóm tắt riêng**, chung hoặc theo từng cuộc họp.
- **Xuất** Markdown, `.vtt` (có tên người nói), file âm thanh.
- **Hỏi đáp qua nhiều cuộc họp** và **MCP cục bộ** cho Claude, Cursor…

### Tải về

- **Windows 64-bit:** [BeMo-windows-x64.exe](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-windows-x64.exe)
- **macOS (Apple Silicon, 14.4 trở lên):** [BeMo-mac-arm64.dmg](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-mac-arm64.dmg)
- Tất cả bản: [Releases](https://github.com/hoadm35/be-mo/releases)

Cần RAM từ 8 GB. Bộ cài chưa ký: Mac chuột phải → Open; Windows SmartScreen → More info → Run anyway. Máy yếu nên dùng API key.

### Quyền riêng tư

Dữ liệu cuộc họp nằm trên máy (`~/Library/Application Support/BeMo` hoặc `%APPDATA%\BeMo`). Chỉ chữ của bản chép lời được gửi đi, và chỉ khi bạn chọn API key.

### Phát triển

```bash
cd app && pnpm install && pnpm dev
```
Build và phát hành: [docs/BUILD-INSTALLERS.md](docs/BUILD-INSTALLERS.md), `app/scripts/bemo-release.sh`. Đóng góp: [CONTRIBUTING.md](CONTRIBUTING.md).

### Ghi công và giấy phép

- **Bé Mõ:** Đào Mạnh Hoà.
- **Yogurt:** © 2026 Frigade, [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt), MIT. Phần lớn mã nền tảng là của họ.
- Thư viện bên thứ ba: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Nhận diện người nói: TitaNet Large (NVIDIA, CC BY 4.0) qua sherpa-onnx.

Giấy phép MIT, xem [LICENSE](LICENSE).

---

## English

**Private AI meeting notes that run on your computer, with no bot in your call.**

> Bé Mõ is a personal fork of [Yogurt](https://github.com/FrigadeHQ/yogurt) (© 2026 Frigade, MIT) by **Đào Mạnh Hoà**. A personal, non-commercial project, not affiliated with Frigade.

![Meeting list](docs/images/01-danh-sach.jpg)

![Summary](docs/images/02-tom-tat.jpg)

*Screenshots use fictional sample data.* 📖 **[Detailed user guide (Vietnamese)](docs/HUONG-DAN.md)** · [Install and troubleshooting (English)](docs/README.md)

### Features

- **Live transcription** of your mic and the call audio, on your computer.
- **Follows Teams, Zoom… calls:** while a call is on, **Record** and the menu bar become "Record Teams call"; speaker names come from the call window; a call that drops when people are added (1:1 to group) and comes back within 2 minutes goes on in the same note.
- **Vietnamese minutes** in 4 sections: main points, decisions, action items, open issues.
- **Pick the AI that writes the summary:** a local Gemma model, or your own Claude, ChatGPT or Gemini key.
- **Your own summary instructions**, global or per meeting.
- **Export** Markdown, `.vtt` (with speaker names) and audio.
- **Ask across meetings**, and a **local MCP server** for Claude, Cursor…

### Download

- **Windows 64-bit:** [BeMo-windows-x64.exe](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-windows-x64.exe)
- **macOS (Apple Silicon, 14.4 or later):** [BeMo-mac-arm64.dmg](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-mac-arm64.dmg)
- All versions: [Releases](https://github.com/hoadm35/be-mo/releases)

8 GB of RAM or more. Installers are unsigned: on Mac right-click → Open; on Windows SmartScreen → More info → Run anyway. Weak machines should use an API key.

### Privacy

Meeting data stays on your computer (`~/Library/Application Support/BeMo` or `%APPDATA%\BeMo`). Only transcript text is sent, and only if you choose an API key.

### Development

```bash
cd app && pnpm install && pnpm dev
```
Build and release: [docs/BUILD-INSTALLERS.md](docs/BUILD-INSTALLERS.md), `app/scripts/bemo-release.sh`. Contributing: [CONTRIBUTING.md](CONTRIBUTING.md).

### Credits and license

- **Bé Mõ:** Đào Mạnh Hoà.
- **Yogurt:** © 2026 Frigade, [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt), MIT. Most of the base code is theirs.
- Third-party: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Speaker ID: TitaNet Large (NVIDIA, CC BY 4.0) via sherpa-onnx.

MIT license, see [LICENSE](LICENSE).
