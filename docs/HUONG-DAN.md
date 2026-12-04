# Hướng dẫn sử dụng Bé Mõ

Bé Mõ ghi âm cuộc họp, chép thành chữ, rồi viết biên bản tóm tắt ngay trên máy của bạn. Không có bot tham gia cuộc gọi.

> Các ảnh trong tài liệu dùng dữ liệu mẫu hư cấu (người, công ty, nội dung đều là bịa).

**Có gì mới ở bản 0.1.0-beta.2**

- Khi có cuộc gọi đang dùng micrô, nút **Ghi âm** đổi thành **Ghi cuộc gọi Teams** (hoặc Zoom…), bấm một lần là ghi cuộc gọi đó. Menu ở thanh menu (Mac) hoặc khay hệ thống (Windows) cũng có mục này. Xem mục 3.
- Cuộc gọi Teams bị ngắt khi bạn thêm người (1-1 thành nhóm) mà quay lại trong 2 phút thì Bé Mõ ghi tiếp vào **cùng ghi chú**, giữ tên người nói.
- Sau khi tạm dừng rồi tiếp tục, Bé Mõ đọc lại tên người trong cuộc gọi.
- Bản phát hành chính thức nay luôn là bản **Latest**, link tải trong README không còn báo lỗi 404.
- Nhật ký (`main.log`) ghi rõ lý do dừng, tiếp tục và bỏ qua gợi ý ghi, để dễ tìm lỗi (dòng bắt đầu bằng `CALL`).

**Mục lục**

1. [Cài đặt và lần mở đầu tiên](#1-cài-đặt-và-lần-mở-đầu-tiên)
2. [Làm quen với giao diện](#2-làm-quen-với-giao-diện)
3. [Ghi âm một cuộc họp](#3-ghi-âm-một-cuộc-họp)
4. [Trang cuộc họp](#4-trang-cuộc-họp)
5. [Bản chép lời](#5-bản-chép-lời)
6. [Ghi chú của tôi](#6-ghi-chú-của-tôi)
7. [Tóm tắt (biên bản)](#7-tóm-tắt-biên-bản)
8. [Thư mục](#8-thư-mục)
9. [Tìm kiếm](#9-tìm-kiếm)
10. [Hỏi Bé Mõ](#10-hỏi-bé-mõ)
11. [Chia sẻ và xuất](#11-chia-sẻ-và-xuất)
12. [Nhập cuộc họp và âm thanh có sẵn](#12-nhập-cuộc-họp-và-âm-thanh-có-sẵn)
13. [Thùng rác, sao lưu và khôi phục](#13-thùng-rác-sao-lưu-và-khôi-phục)
14. [Kết nối ứng dụng AI (MCP)](#14-kết-nối-ứng-dụng-ai-mcp)
15. [Cài đặt](#15-cài-đặt)
16. [Phím tắt](#16-phím-tắt)
17. [Dữ liệu và quyền riêng tư](#17-dữ-liệu-và-quyền-riêng-tư)
18. [Xử lý sự cố](#18-xử-lý-sự-cố)

---

## 1. Cài đặt và lần mở đầu tiên

**Yêu cầu:** RAM từ 8 GB. Mac chip Apple Silicon, macOS 14.4 trở lên; hoặc Windows 10 (2004 trở lên) 64-bit. Còn trống khoảng **15 GB** ổ đĩa: bộ cài vài trăm MB, các mô hình AI tải về lần đầu thêm khoảng 5 đến 12 GB.

**Tải về** tại [Releases](https://github.com/hoadm35/be-mo/releases/latest):

- Mac: `BeMo-mac-arm64.dmg`
- Windows: `BeMo-windows-x64.exe`

Bộ cài chưa được ký số nên hệ điều hành có thể cảnh báo. Đây là bình thường, các bước dưới cho cách mở.

### Cài trên Mac

1. Mở file `BeMo-mac-arm64.dmg`, kéo **Bé Mõ** vào thư mục **Applications**.
2. Mở Bé Mõ từ Applications. Nếu macOS báo không mở được vì không xác minh được nhà phát triển:
   - Chuột phải vào Bé Mõ trong Applications → **Open** → **Open**; hoặc
   - Vào **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**, kéo xuống chỗ báo về Bé Mõ, bấm **Vẫn mở (Open Anyway)** (cách này dùng được trên macOS 15 trở lên, khi chuột phải không còn hiện nút Open).
3. Làm theo các bước cấp quyền khi app hỏi (xem phần "Cấp quyền trên Mac" bên dưới). Bật **Micrô** và **Ghi âm thanh hệ thống** là đủ để ghi; **Trợ năng (Accessibility)** cần nếu bạn muốn thấy tên người nói trong cuộc gọi Teams.

### Cài trên Windows

1. Chạy `BeMo-windows-x64.exe`. Nếu SmartScreen báo "Windows protected your PC": bấm **More info** → **Run anyway**.
2. Chọn thư mục cài đặt (mặc định là thư mục riêng của bạn, **không cần quyền quản trị**).
3. Trang tiếp theo hỏi **nơi lưu các mô hình AI** (khoảng 5 đến 12 GB). Nếu ổ C: nhỏ, chọn ổ khác còn trống. Câu hỏi này chỉ hiện ở lần cài đầu; khi cập nhật thì app giữ nguyên chỗ cũ.
4. Bấm cài đặt, rồi mở Bé Mõ.

### Cập nhật lên bản mới

Bé Mõ **không tự cập nhật**. Tải bản mới ở [Releases](https://github.com/hoadm35/be-mo/releases/latest) rồi cài đè lên bản cũ: Mac kéo vào Applications và chọn thay thế; Windows chạy lại file `.exe`. Cuộc họp, bản ghi âm, cài đặt và mô hình đã tải **được giữ nguyên**. Nên thoát Bé Mõ (kể cả biểu tượng ở thanh menu hoặc khay hệ thống) trước khi cài.

### Gỡ cài đặt

- **Mac:** kéo Bé Mõ trong Applications vào Thùng rác.
- **Windows:** Cài đặt → Ứng dụng → Bé Mõ → Gỡ cài đặt.

Gỡ cài đặt **không xoá dữ liệu** của bạn. Muốn xoá hết, tự xoá thư mục dữ liệu (xem mục 17) sau khi đã sao lưu những gì cần giữ.

**Lần mở đầu tiên** Bé Mõ dẫn bạn qua vài bước ngắn:

1. **Ghi lại nhé:** giới thiệu. Bấm **Bắt đầu**.
2. **Lịch của bạn** (chỉ Mac): cho phép đọc lịch để thấy cuộc họp sắp tới, tiêu đề và người tham dự. Bấm **Để sau** nếu chưa muốn.
3. **Chào mừng:** tour ngắn. Bấm **Tiếp** để xem hoặc **Bỏ qua**. Có thể xem lại tour trong Cài đặt.

Bé Mõ tải các mô hình chép lời về máy trong lần đầu (cần mạng). Ghi âm dùng được ngay khi bước thiết lập xong; mô hình viết tóm tắt tiếp tục tải ở nền. Có thể mất vài phút đến lâu hơn, tuỳ mạng và dung lượng mô hình bạn chọn.

### Cấp quyền trên Mac

Để nghe được cả hai phía cuộc họp, Bé Mõ cần:

- **Micrô:** chép giọng của bạn.
- **Ghi âm thanh hệ thống** (Screen & System Audio Recording): chép tiếng của người bên kia cuộc gọi, mà không cần tham gia cuộc gọi.

- **Trợ năng (Accessibility):** đọc tên người nói từ cửa sổ cuộc gọi Teams. Vào **Cài đặt hệ thống → Quyền riêng tư & Bảo mật → Trợ năng**, bật Bé Mõ rồi mở lại app. Không bật thì vẫn ghi và chép lời, chỉ không có tên.

Hai quyền tuỳ chọn: **Lịch** (hiện cuộc họp sắp tới) và **Thông báo** (gợi ý ghi khi cuộc gọi bắt đầu). Nếu một quyền đang tắt, vào **Cài đặt → Ghi âm và ghi chú**, bấm **Quản lý** ở dòng tương ứng để mở đúng mục trong Cài đặt hệ thống. Bé Mõ luôn chờ bạn bấm mới bắt đầu ghi.

---

## 2. Làm quen với giao diện

![Danh sách cuộc họp](images/01-danh-sach.jpg)

- **Thanh bên trái:**
  - **Tìm kiếm** (⌘K): tìm trong mọi cuộc họp.
  - **Cuộc họp:** danh sách theo ngày (Hôm nay, Hôm qua, Thứ Ba…).
  - **Hỏi:** hỏi đáp qua nhiều cuộc họp.
  - **Thư mục:** gom các cuộc họp theo dự án; con số bên phải là số cuộc họp trong thư mục.
  - **Thiết lập tùy chọn:** việc nên làm tiếp (ví dụ bật thông báo).
  - Biểu tượng dưới cùng mở menu **Phím tắt**, **Gửi ý kiến phản hồi**, **Cài đặt**, **Thùng rác**.
- **Giữa:** danh sách cuộc họp. Mỗi dòng có tiêu đề, người tham dự, thư mục, giờ bắt đầu và thời lượng.
- **Bên phải:** **Lịch trình** hôm nay (khi đã kết nối lịch). Nút ở góc trên phải ẩn hoặc hiện cột này.
- **Nút Ghi âm** màu cam ở góc trên phải để bắt đầu ghi.

---

## 3. Ghi âm một cuộc họp

1. Mở cuộc họp trên Zoom, Teams, Google Meet… như bình thường.
2. Trong Bé Mõ bấm **Ghi âm** (góc trên phải, hoặc ở giữa màn hình khi danh sách trống). Khi có đúng một cuộc gọi đang dùng micrô, nút đổi thành **Ghi cuộc gọi Teams** (hoặc Zoom…): bấm một lần là ghi cuộc gọi đó. Mục cùng tên cũng có ở menu bar. Muốn ghi thường, bấm mũi tên cạnh nút rồi chọn **Bản ghi mới**. Có từ hai cuộc gọi trở lên thì nút mở menu để bạn chọn.
3. Bé Mõ ghi **micrô của bạn** và **âm thanh cuộc gọi** (người khác nói), rồi chép thành chữ.
4. Khi xong bấm **Dừng ghi âm**.

Trong lúc ghi bạn có thể:

- **Tạm dừng** và **Tiếp tục ghi**, hoặc **Tiếp tục ghi trong ghi chú này** để nối thêm vào một cuộc họp cũ.
- **Tạm dừng** xong bấm tiếp tục: Bé Mõ đọc lại tên người trong cuộc gọi đó.
- Gõ **Ghi chú của tôi** song song với bản chép lời.
- Nếu máy yếu, Bé Mõ vẫn ghi bình thường và **chép lời ngay sau khi bạn dừng**.

**Ghi tự động theo cuộc gọi.** Trong **Cài đặt → Thông báo**, bật **Tự động phát hiện cuộc họp** để Bé Mõ gợi ý ghi khi một cuộc gọi bắt đầu (cần quyền Thông báo). Trong **Cài đặt → Ghi âm và ghi chú**, bật **Dừng ghi âm khi cuộc gọi kết thúc** để tự dừng vài giây sau khi bạn gác máy.

**Cuộc gọi Teams bị ngắt khi thêm người.** Khi bạn thêm người để cuộc gọi 1-1 thành nhóm, Teams dựng lại cuộc gọi nên cửa sổ và micrô biến mất một lúc. Nếu cuộc gọi quay lại trong **2 phút**, Bé Mõ tự ghi tiếp vào **cùng ghi chú** (không tạo ghi chú mới) và giữ tên người nói.

**Tên người nói.** Bé Mõ lấy tên từ cửa sổ cuộc gọi, nên cửa sổ đó phải đang mở, không thu nhỏ. Trên Mac cần bật **Trợ năng (Accessibility)** cho Bé Mõ, xem mục dưới. Chưa có tên thì bản chép lời ghi **Người khác**.

Hãy báo cho mọi người trong cuộc họp biết là bạn đang ghi âm.

Muốn tạo ghi chú để tự gõ mà không ghi âm, dùng **Ghi chú mới** (⌘N khi đang ở trong một thư mục).

---

## 4. Trang cuộc họp

Bấm vào một cuộc họp trong danh sách để mở.

![Trang cuộc họp, tab Tóm tắt](images/02-tom-tat.jpg)

Phần đầu trang gồm:

- **Tiêu đề:** bấm vào để đổi tên.
- **Ngày:** ngày giờ của cuộc họp.
- **Người tham dự:** thêm hoặc sửa tên những người dự họp. Danh sách này giúp tóm tắt ghi đúng tên người phụ trách.
- **Thư mục:** thêm cuộc họp vào một hoặc nhiều thư mục.
- **Chia sẻ:** sao chép hoặc xuất (xem [mục 11](#11-chia-sẻ-và-xuất)).
- Nút **⋯** ở góc trên phải: các thao tác khác như chuyển vào Thùng rác.

Ba tab: **Bản chép lời**, **Ghi chú của tôi**, **Tóm tắt**.

Dòng dưới cùng cho biết bản ghi được **lưu trên máy này**, thời lượng, và nhắc rằng Bé Mõ có thể mắc lỗi, nên hãy đọc lại những chỗ quan trọng. Nút **Hỏi Bé Mõ** (⌘J) mở ô hỏi đáp ngay trong trang.

---

## 5. Bản chép lời

![Bản chép lời](images/03-ban-chep-loi.jpg)

- Mỗi lượt nói là một khung, kèm **tên người nói** (mỗi người một màu).
- Nếu cuộc họp có âm thanh lưu lại, thanh phát nổi ở dưới trang cho phép **nghe lại**. Bấm vào một đoạn chữ để nhảy tới đúng chỗ đó; đổi tốc độ 1×, 1,5×… ngay trên thanh phát.
- Biểu tượng kính lúp ở góc phải của tab dùng để **tìm trong bản chép lời**.
- Dùng phím ↑ ↓ để di chuyển giữa các đoạn, Enter hoặc phím cách để phát.

### Phân biệt người nói (Beta)

Bé Mõ có thể nhận ra từng giọng trong bản ghi và gắn tên **Người nói 1, Người nói 2…** thay vì chỉ "Bạn" và "Họ". Bật trong **Cài đặt → Beta → Phân biệt người nói**. Việc này chạy sau khi chép lời xong và cần thêm thời gian; xem [dòng tiến trình](#dòng-tiến-trình) ở dưới. Bạn có thể sửa tên người nói bằng tay nếu nhận sai.

### Từ riêng và cụm từ bị chặn

Mô hình chép lời đôi khi nghe sai tên riêng, thuật ngữ, hoặc "tự bịa" câu khi có tiếng ồn hay im lặng (ví dụ câu chào cuối video). Hai công cụ trong Cài đặt giúp sửa:

- **Từ riêng:** nhập tên người, tên dự án, thuật ngữ để Bé Mõ viết đúng.
- **Từ khóa lời ảo cần loại bỏ** (Cài đặt → Ghi âm và ghi chú): mỗi dòng một cụm. Dòng chép lời nào ngắn mà chứa cụm đó sẽ bị bỏ. Các cụm phổ biến đã được chặn sẵn; thay đổi chỉ áp dụng cho bản chép lời mới.

---

## 6. Ghi chú của tôi

Tab **Ghi chú của tôi** là chỗ bạn tự gõ trong hoặc sau cuộc họp. Hỗ trợ định dạng cơ bản (in đậm ⌘B, in nghiêng ⌘I, danh sách gạch đầu dòng).

Ghi chú của bạn luôn được **lưu riêng**, không bị tóm tắt ghi đè. Khi Bé Mõ viết tóm tắt, nó đọc cả ghi chú này để biết bạn quan tâm điều gì. Vì vậy nên gõ ngắn những thứ quan trọng: tên quyết định, con số, việc bạn muốn chắc chắn có trong biên bản.

---

## 7. Tóm tắt (biên bản)

Tab **Tóm tắt** là biên bản do Bé Mõ viết từ bản chép lời và ghi chú của bạn. Mặc định gồm bốn mục:

- **Nội dung chính**
- **Quyết định đã thống nhất**
- **Việc cần làm:** mỗi dòng một việc, dạng **Tên người phụ trách:** việc, hạn (nếu có nói).
- **Vấn đề còn treo**

Tóm tắt tự chạy sau khi chép lời xong (đổi thời điểm ở **Cài đặt → Ghi âm và ghi chú → Tóm tắt**).

### Dòng tiến trình

Khi một cuộc họp vừa kết thúc, đầu trang hiện **dòng tiến trình** gồm các bước: **Chép lời → Phân tích giọng nói → Tóm tắt**.

- Bước đang chạy có thanh tiến độ và thời gian còn lại ước tính. Ước tính chỉ hiện sau khi chạy được một đoạn, để tránh số sai.
- Nếu **Phân biệt người nói** đang chậm, bạn có thể bấm **Bỏ qua** để chuyển sang Tóm tắt luôn, và **Chạy lại** sau nếu cần.
- Khi một bước chạy quá lâu, Bé Mõ gợi ý mở Cài đặt để tắt tính năng đang làm chậm.
- Tóm tắt chờ **tới lượt** nó: nếu bước phân tích giọng nói còn đang chạy, tóm tắt đợi để dùng được tên người nói.

### Chọn AI viết tóm tắt

Bé Mõ cho bạn chọn AI nào viết tóm tắt:

- **Gemma chạy trên máy:** hoàn toàn riêng tư, không gửi gì ra ngoài, chạy được khi không có mạng. Cần máy đủ mạnh; lần đầu phải tải mô hình.
- **Claude, ChatGPT hoặc Gemini bằng khoá API của bạn:** nhanh và tốt hơn trên máy yếu. **Khi dùng cách này, chữ của bản chép lời được gửi tới nhà cung cấp** theo điều khoản của họ.

Chọn trong **Cài đặt → Ghi âm và ghi chú**, hoặc ngay trong hộp thoại **Tạo lại** ở dưới. Khoá API được lưu cố định trên máy và có nút kiểm tra kết nối.

### Tạo lại tóm tắt

Bản tóm tắt chưa vừa ý? Trong tab Tóm tắt bấm **Tạo lại tóm tắt**:

1. Dòng đầu cho biết **AI đang dùng**. Bấm **Thay đổi** để chọn AI khác.
2. Ô **Chỉ dẫn riêng cho cuộc họp này** để bạn dặn thêm, ví dụ "Cuộc này chỉ cần danh sách việc cần làm". Chỉ dẫn này được **lưu lại** cho cuộc họp và **ưu tiên hơn** chỉ dẫn chung.
3. Bấm **Tạo lại**.

Nếu bạn đã tự sửa tóm tắt, Bé Mõ **không tự viết đè** lên bản của bạn.

### Chỉ dẫn tóm tắt chung

**Cài đặt → Ghi âm và ghi chú** có các ô chỉ dẫn mở rộng được: **Chỉ dẫn viết tóm tắt (cho mọi cuộc họp)** (giọng văn, mục cần có, từ giữ nguyên) và:

- **Mẫu biên bản mặc định (tiếng Việt)**, có nút **Khôi phục mặc định**: sửa các mục và quy tắc (ví dụ thêm mục "Rủi ro", bỏ mục "Vấn đề còn treo"). Áp dụng cho mọi cuộc họp.
- **Yêu cầu riêng của từng cuộc họp** thì dặn trong hộp **Tạo lại** như trên; nó **ưu tiên hơn** mẫu chung khi hai bên khác nhau.

### Ngôn ngữ

**Ngôn ngữ nói** (trong cuộc họp) và **Ngôn ngữ tóm tắt** chọn riêng trong Cài đặt. Ví dụ họp tiếng Việt nhưng muốn tóm tắt tiếng Anh. Bé Mõ chép lời tiếng Việt, tiếng Anh và nhiều ngôn ngữ khác.

---

## 8. Thư mục

![Thư mục](images/08-thu-muc.jpg)

Thư mục gom các cuộc họp liên quan, ví dụ theo dự án hoặc khách hàng. Một cuộc họp có thể nằm trong nhiều thư mục.

- **Tạo thư mục:** bấm biểu tượng thư mục có dấu + cạnh chữ **Thư mục** ở thanh bên, đặt tên.
- **Thêm cuộc họp vào thư mục:** ở trang cuộc họp bấm **Thư mục**, hoặc trong trang thư mục bấm **Thêm cuộc họp**.
- **Ghi chú mới** (⌘N) trong một thư mục tạo ghi chú nằm sẵn trong thư mục đó.
- Bấm nút **⋯** cạnh tên thư mục để đổi tên, đổi biểu tượng, màu hoặc xoá thư mục. Xoá thư mục **không xoá** các cuộc họp bên trong.
- Có thể **hỏi riêng trong một thư mục**: chọn thư mục ở ô phạm vi của **Hỏi** (xem mục 10).

Bé Mõ đôi khi **gợi ý** thư mục phù hợp cho cuộc họp mới; bạn chấp nhận hoặc bỏ qua.

---

## 9. Tìm kiếm

![Tìm kiếm](images/04-tim-kiem.jpg)

Nhấn **⌘K** (hoặc bấm **Tìm kiếm**) rồi gõ từ khoá. Bé Mõ tìm trong **tiêu đề, người tham dự, bản chép lời, ghi chú và tóm tắt** của mọi cuộc họp, kể cả khi bạn gõ sai nhẹ.

- Mỗi kết quả hiện tiêu đề, người dự, đoạn có chứa từ khoá (được tô đậm) và thời điểm.
- ↑ ↓ để chọn, **Enter** mở ghi chú, **⌘ Enter** hỏi Bé Mõ về kết quả đó, **Esc** đóng.
- Ô tìm kiếm cũng chạy được các lệnh nhanh (ví dụ mở Cài đặt).

---

## 10. Hỏi Bé Mõ

![Hỏi Bé Mõ](images/06-hoi.jpg)

Hỏi bằng câu thường, Bé Mõ trả lời **từ chính các cuộc họp của bạn**, kèm **nguồn đánh số** [1], [2]… chỉ rõ cuộc họp và đoạn nào. Bấm nguồn để mở đúng chỗ.

- Mở bằng mục **Hỏi** (⌘2) hoặc nút **Hỏi Bé Mõ** (⌘J) ở bất kỳ trang nào.
- **Phạm vi:** ô **Tất cả cuộc họp** dưới ô nhập cho phép giới hạn trong một thư mục hoặc một số cuộc họp.
- Có sẵn vài **câu hỏi gợi ý**, ví dụ "Tuần này tôi cần làm gì tiếp?", "Tuần trước chúng ta đã quyết định gì?".
- **Gần đây** (góc phải trên) mở lại các cuộc hỏi đáp đã có.
- Hỏi ngay trong một cuộc họp (⌘J) thì phạm vi mặc định là cuộc họp đó.

Giống phần tóm tắt, câu trả lời viết bằng AI bạn đã chọn ([mục 7](#chọn-ai-viết-tóm-tắt)). Lần đầu dùng Gemma trên máy, Bé Mõ hỏi xác nhận trước khi tải mô hình và báo tốc độ dự kiến.

---

## 11. Chia sẻ và xuất

![Menu Chia sẻ](images/05-chia-se.jpg)

Nút **Chia sẻ** ở trang cuộc họp:

| Mục | Làm gì |
| --- | --- |
| **Sao chép tóm tắt** | Chép tóm tắt vào bộ nhớ tạm để dán vào email, chat, Notion… (⇧⌘C sao chép ghi chú đang xem) |
| **Sao chép ghi chú của tôi** | Chép phần ghi chú bạn tự gõ |
| **Sao chép bản chép lời** | Chép toàn bộ chữ, có tên người nói |
| **Lưu dưới dạng Markdown…** | Lưu một file `.md` gồm tóm tắt hoặc ghi chú |
| **Lưu bản chép lời (.vtt)…** | File phụ đề `.vtt` có mốc thời gian và tên người nói |
| **Lưu âm thanh…** | Lưu file ghi âm của cuộc họp |

Nếu tóm tắt còn đang viết dở, Bé Mõ báo "Đang viết tóm tắt" thay vì chép phần chưa xong. **Lưu âm thanh** chỉ dùng được với cuộc họp còn file âm thanh; muốn giữ âm thanh bật **Cài đặt → Ghi âm và ghi chú → Giữ bản ghi âm sau cuộc họp**.

---

## 12. Nhập cuộc họp và âm thanh có sẵn

Bạn không cần ghi trực tiếp mới dùng được Bé Mõ.

- **Từ ghi chú Granola** (và nguồn tương tự): trong **Cài đặt → Lưu trữ và sao lưu** (mục **Nhập ghi chú**), đăng nhập, dùng khoá API hoặc chọn file CSV mà họ gửi cho bạn. Bé Mõ nhập tiêu đề, người dự, bản chép lời và tóm tắt.
- **File âm thanh hoặc video** (ví dụ `.mp4`, `.mov` từ bản ghi Teams/Zoom): nhập vào, Bé Mõ chép lời rồi viết tóm tắt như cuộc họp bình thường.
- **File phụ đề hoặc bản chép sẵn** (`.vtt`, `.srt`): nhập thành cuộc họp có sẵn bản chép lời.

Mỗi cuộc họp nhập vào chỉ được nhập một lần, nhập lại không tạo bản trùng.

---

## 13. Thùng rác, sao lưu và khôi phục

**Thùng rác** (⌘3). Cuộc họp bạn xoá được chuyển vào Thùng rác và **giữ 30 ngày**, sau đó xoá hẳn cùng bản ghi âm. Trong 30 ngày bạn có thể **khôi phục**. **Dọn sạch Thùng rác** để xoá ngay. Cuộc họp trong Thùng rác không hiện trong danh sách, tìm kiếm hay Hỏi.

**Sao lưu.** **Cài đặt → Lưu trữ và sao lưu → Xuất bản sao lưu** gói cuộc họp, ghi chú, bản chép lời và âm thanh đã lưu vào **một file ZIP**. Nhớ dừng ghi âm trước, và lưu các thay đổi ghi chú mới nhất. Cuộc họp trong Thùng rác không được sao lưu.

**Khôi phục.** Cùng mục, chọn **Khôi phục** rồi trỏ tới file ZIP. Bé Mõ **chỉ thêm cuộc họp còn thiếu**, không đè lên cuộc họp đang có. Bản sao lưu dùng được qua lại giữa Mac và Windows, nên đây cũng là cách chuyển dữ liệu sang máy mới.

---

## 14. Kết nối ứng dụng AI (MCP)

Cho phép Claude, Cursor… (ứng dụng AI hỗ trợ MCP) **đọc cuộc họp của bạn** ngay trên máy:

1. Vào **Cài đặt → Kết nối → Ứng dụng AI**, bật **Cho phép ứng dụng AI đọc các cuộc họp của bạn**.
2. Chép **lệnh trợ giúp** hiển thị ở đó.
3. Trong ứng dụng AI, thêm nó như một **MCP server cục bộ** (Bé Mõ không tự sửa cấu hình của ứng dụng khác).

Mặc định **tắt**. Có công tắc riêng **Cho phép ứng dụng AI thay đổi** nếu bạn muốn ứng dụng đó được tạo hoặc sửa cuộc họp; hãy chỉ bật khi thật cần.

Lưu ý riêng tư: ứng dụng AI bạn kết nối **có thể gửi những gì nó đọc được tới mô hình trực tuyến của họ**. Tắt quyền trong Bé Mõ là chặn các lần đọc tiếp theo.

---

## 15. Cài đặt

Mở bằng **⌘,** hoặc menu ở góc dưới thanh bên.

![Cài đặt chung](images/07-cai-dat.jpg)

| Mục | Có gì |
| --- | --- |
| **Chung** | Giao diện sáng/tối, ngôn ngữ ứng dụng, mở Bé Mõ khi máy khởi động, hiển thị trên thanh menu và Dock, hiện cuộc họp tiếp theo, thanh ghi âm nổi, phím tắt, cập nhật |
| **Thông báo** | Thông báo hệ thống, tự động phát hiện cuộc họp |
| **Ghi âm và ghi chú** | Micrô, thời điểm chép lời và tóm tắt, tự dừng khi cuộc gọi kết thúc, tên của bạn, quyền truy cập, ngôn ngữ nói và ngôn ngữ tóm tắt, chọn AI, mẫu biên bản, từ riêng, cụm từ bị chặn, giữ bản ghi âm |
| **Kết nối** | Lịch, ứng dụng AI (MCP), khoá API |
| **Lưu trữ và sao lưu** | Mô hình đã tải (xem, xoá), nhập ghi chú, xuất/khôi phục sao lưu |
| **Beta** | Tính năng thử nghiệm, như Phân biệt người nói |

Có ô **Tìm trong cài đặt** ở đầu cột trái nếu bạn không nhớ một tuỳ chọn nằm đâu.

**Tên của bạn:** điền tên bạn dùng trong cuộc họp để Bé Mõ nhận ra bạn và không gắn nhãn "Bạn" cho người khác.

---

## 16. Phím tắt

Trên Windows thay ⌘ bằng Ctrl. Bấm **⌘/** để xem bảng đầy đủ và tìm kiếm trong đó.

| Phím | Việc |
| --- | --- |
| ⌘K | Tìm kiếm và lệnh |
| ⌘J | Hiện hoặc ẩn Hỏi Bé Mõ |
| ⌘1 / ⌘2 / ⌘3 | Cuộc họp / Hỏi / Thùng rác |
| ⌘, | Cài đặt |
| ⌘[ / ⌘] | Quay lại / Tiến |
| ⇧⌘C | Sao chép ghi chú |
| ⌘N | Ghi chú mới (trong thư mục) |
| ⌘/ | Bảng phím tắt |
| ⌃⌘S | Ẩn hoặc hiện thanh bên |
| ⌘Z / ⇧⌘Z | Hoàn tác / Làm lại |
| ⌘B / ⌘I | In đậm / In nghiêng |
| ⌘W / ⌘Q | Đóng cửa sổ / Thoát |

Khi đang ghi âm mà bạn thoát (⌘Q), Bé Mõ hỏi **Dừng và thoát** hay **Thoát không lưu** để bạn không mất bản ghi.

---

## 17. Dữ liệu và quyền riêng tư

- Âm thanh, bản chép lời, ghi chú và câu hỏi được xử lý **trên máy bạn**. Không có telemetry.
- Chỉ khi bạn chọn **Claude, ChatGPT hoặc Gemini bằng khoá API** thì **chữ của bản chép lời** mới được gửi tới nhà cung cấp đó để viết tóm tắt. Âm thanh thì không.
- Bé Mõ cần mạng để **tải mô hình** (Hugging Face) và, nếu bạn chọn, để gọi API AI. Bé Mõ **không tự cập nhật**; bản mới lấy từ trang Releases.
- Mọi dữ liệu nằm ở:

| Máy | Thư mục |
| --- | --- |
| Mac | `~/Library/Application Support/BeMo` |
| Windows | `%APPDATA%\BeMo` |

Gỡ ứng dụng **không xoá** dữ liệu. Muốn xoá hẳn, xuất sao lưu trước nếu cần, thoát Bé Mõ rồi xoá thư mục trên (xoá cả cuộc họp, bản ghi âm, cài đặt và mô hình).

---

## 18. Xử lý sự cố

**Bé Mõ không nghe thấy tiếng bên kia cuộc gọi.**
Kiểm tra quyền **Âm thanh cuộc gọi** (Mac: Screen & System Audio Recording) trong **Cài đặt → Ghi âm và ghi chú → Bé Mõ được dùng những gì**, bấm **Quản lý** để mở Cài đặt hệ thống, bật quyền rồi quay lại Bé Mõ.

**Bản chép lời chỉ ghi "Người khác", không có tên người nói trong Teams.**
Trên Mac kiểm tra quyền **Trợ năng** cho Bé Mõ (xem phần cấp quyền), rồi mở lại app. Ghi cuộc gọi bằng nút **Ghi cuộc gọi Teams** (không phải bản ghi thường) và để cửa sổ cuộc gọi Teams mở. Nếu vẫn không có tên, xem file log `main.log` trong thư mục dữ liệu, dòng `call names:`.

**Không nghe thấy tiếng của tôi.**
Chọn đúng **Micrô** trong Cài đặt → Ghi âm và ghi chú và bật quyền Micrô. Nếu dùng tai nghe Bluetooth, thử micrô trong máy.

**Bản chép lời có câu lạ không ai nói** (ví dụ lời chào cuối video, quảng cáo).
Do tiếng ồn hoặc im lặng bị mô hình "đoán" thành chữ. Thêm câu đó vào **Từ khóa lời ảo cần loại bỏ** để bỏ đi ở các lần sau.

**Sai tên riêng hoặc thuật ngữ.**
Thêm vào **Từ riêng**, hoặc chọn mô hình chép lời tốt hơn nếu máy đủ mạnh.

**Tóm tắt thiếu ý, sai người phụ trách.**
Điền **Người tham dự** đầy đủ, gõ vài dòng vào **Ghi chú của tôi**, rồi **Tạo lại tóm tắt** với yêu cầu cụ thể. Nếu dùng Gemma trên máy mà thấy yếu, thử đổi sang AI qua khoá API.

**Bước "Phân tích giọng nói" chạy quá lâu.**
Bấm **Bỏ qua** trên dòng tiến trình để có tóm tắt ngay, hoặc tắt tính năng ở Cài đặt → Beta.

**Máy chậm, quạt kêu to khi tóm tắt.**
Gemma chạy trên máy dùng nhiều tài nguyên. Chọn AI bằng khoá API, hoặc để tóm tắt chạy **Sau cuộc gọi** thay vì trong lúc họp.

**Báo lỗi.** Mở một [GitHub issue](https://github.com/hoadm35/be-mo/issues) kèm hệ điều hành, phiên bản Bé Mõ, bạn đã làm gì, mong đợi gì, và điều gì xảy ra. Đính kèm `main.log` trong thư mục `logs` của thư mục dữ liệu. Đừng gửi ảnh hoặc nội dung cuộc họp riêng tư.
