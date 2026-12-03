# Bé Mõ

**Biên bản họp tự động, chạy ngay trên máy bạn, không có bot trong cuộc gọi.**
**Private AI meeting notes that run on your computer, with no bot in your call.**

🌐 [hoadm.cloud](https://www.hoadm.cloud/)

> Bé Mõ là bản fork cá nhân của [Yogurt](https://github.com/FrigadeHQ/yogurt) (© 2026 Frigade, MIT) do **Đào Mạnh Hoà** chỉnh sửa. Dự án cá nhân, không thương mại, không liên kết với Frigade.
> *Bé Mõ is a personal fork of [Yogurt](https://github.com/FrigadeHQ/yogurt) (© 2026 Frigade, MIT) by **Đào Mạnh Hoà**. A personal, non-commercial project, not affiliated with Frigade.*

## Tính năng / Features

- **Chép lời trực tiếp** từ micro và tiếng bên kia cuộc gọi, trên máy bạn. / *Live transcription of your mic and the call audio, on your computer.*
- **Biên bản tiếng Việt** 4 mục: Nội dung chính, Quyết định, Việc cần làm, Vấn đề còn treo. / *Vietnamese minutes in 4 sections: main points, decisions, action items, open issues.*
- **Chọn AI viết tóm tắt:** model Gemma chạy trên máy, hoặc API key Claude, ChatGPT, Gemini. / *Pick the AI: a local Gemma model, or your own Claude, ChatGPT or Gemini key.*
- **Chỉ dẫn tóm tắt riêng**, chung hoặc theo từng cuộc họp. / *Your own summary instructions, global or per meeting.*
- **Xuất** Markdown, `.vtt` (có tên người nói), file âm thanh. / *Export Markdown, `.vtt` (with speaker names) and audio.*
- **Hỏi đáp qua nhiều cuộc họp** và **MCP cục bộ** cho Claude, Cursor… / *Ask across meetings, and a local MCP server for Claude, Cursor…*

## Tải về / Download

- **Windows 64-bit:** [BeMo-windows-x64.exe](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-windows-x64.exe)
- **macOS (Apple Silicon, 14.4+):** [BeMo-mac-arm64.dmg](https://github.com/hoadm35/be-mo/releases/latest/download/BeMo-mac-arm64.dmg)
- Tất cả bản / *All versions:* [Releases](https://github.com/hoadm35/be-mo/releases)

Cần RAM từ 8 GB. Bộ cài chưa ký: Mac chuột phải → Open; Windows SmartScreen → More info → Run anyway. Máy yếu nên dùng API key. / *8 GB RAM or more. Installers are unsigned: on Mac right-click → Open; on Windows SmartScreen → More info → Run anyway. Weak machines should use an API key.*

## Quyền riêng tư / Privacy

Dữ liệu cuộc họp nằm trên máy (`~/Library/Application Support/BeMo` hoặc `%APPDATA%\BeMo`). Chỉ chữ của bản chép lời được gửi đi, và chỉ khi bạn chọn API key. / *Meeting data stays on your computer. Only transcript text is sent, and only if you choose an API key.*

## Phát triển / Development

```bash
cd app && pnpm install && pnpm dev
```
Build, bản phát hành: [docs/BUILD-INSTALLERS.md](docs/BUILD-INSTALLERS.md), `app/scripts/bemo-release.sh`. Đóng góp / *Contributing:* [CONTRIBUTING.md](CONTRIBUTING.md).

## Ghi công và giấy phép / Credits and license

- **Bé Mõ:** Đào Mạnh Hoà.
- **Yogurt:** © 2026 Frigade, [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt), MIT. Phần lớn mã nền tảng là của họ. / *Most of the base code is theirs.*
- Thư viện bên thứ ba / *Third-party:* [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Nhận diện người nói / *Speaker ID:* TitaNet Large (NVIDIA, CC BY 4.0) qua sherpa-onnx.

MIT, xem / *see* [LICENSE](LICENSE).
