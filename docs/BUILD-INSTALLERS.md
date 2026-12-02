# Bộ cài Bé Mõ (Mac + Windows)

Cả hai bộ cài đều **không ký chính thức** (dùng cá nhân): Mac ký bằng chứng chỉ tự tạo, Windows không ký.

## Mac (Apple Silicon, macOS 14.4+) — build trên chính máy Mac

1. Một lần duy nhất: Keychain Access → menu Keychain Access → Certificate Assistant → *Create a Certificate…*
   Name: `BeMo Local` · Identity Type: *Self Signed Root* · Certificate Type: *Code Signing* → Create.
2. Cần có Xcode Command Line Tools (`xcode-select --install`), Node, pnpm, và `brew install cmake`.
3. Trong thư mục `app-src/app`:
   ```
   pnpm install
   sh scripts/release-mac.sh
   ```
   Kết quả: `dist/BeMo-mac-arm64.dmg` (kèm `dist/mac-arm64/Bé Mõ.app`).
4. Kéo `Bé Mõ.app` vào Applications. Lần đầu mở: chuột phải → Open (máy khác sẽ cảnh báo vì chưa notarize).

## Windows (x64) — build bằng GitHub Actions

Máy Mac không build được bộ cài Windows. Cách dễ nhất:
1. Đẩy repo lên GitHub của bạn (private cũng được).
2. Actions → **Preview builds** → *Run workflow*.
3. Khi xong, tải artifact `BeMo-windows-x64.exe` (bộ cài NSIS, hỏi thư mục cài và thư mục chứa model AI).
4. Windows SmartScreen sẽ cảnh báo vì chưa ký: *More info → Run anyway*.

Trên Windows mục iPhone trong Settings tự ẩn (chỉ hiện trên Mac).

## Sau khi cài
- Cài xong, Bé Mõ ở chế độ nhẹ: model viết tóm tắt chỉ tải khi bạn bấm trong tab Tóm tắt.
- MCP: trong Bé Mõ bật Settings → AI apps, rồi trỏ Claude tới `Bé Mõ.app/Contents/Resources/bin/be-mo-mcp` (Mac).
