# 🦆 Duck Race Game 🏁

Trò chơi đua vịt offline với nhiều tính năng thú vị!

## ✨ Tính năng

### Cơ bản
- 🎮 Chơi hoàn toàn offline (không cần internet)
- 🦆 Tùy chỉnh tên người chơi (nhập danh sách)
- ⏱️ Chọn thời gian đua (5-30 giây)
- 🎨 Mỗi vịt có màu sắc ngẫu nhiên
- 🏆 Người thắng được chọn ngẫu nhiên
- 🎆 Hiệu ứng pháo hoa khi kết thúc
- 🔊 Âm thanh vịt kêu và nhạc chiến thắng

### Nâng cao
- 🔀 **Xáo trộn danh sách**: Sắp xếp ngẫu nhiên người chơi
- 🔤 **Sắp xếp A-Z/Z-A**: Sắp xếp danh sách theo alphabet
- 📜 **Lịch sử chiến thắng**: Lưu trữ người thắng kèm thời gian (localStorage)
- 🏃 **Logic đua thực tế**: Vượt nhau mượt mà, người thắng về đích trước

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Node.js (phiên bản 14 trở lên)
- npm hoặc yarn

### Các bước

1. **Clone/Download project**
```bash
git clone <repository-url>
cd duck-race-game
```

2. **Cài đặt dependencies**
```bash
npm install
```

3. **Chạy server local**
```bash
npm start
```

Hoặc chế độ development (tắt cache):
```bash
npm run dev
```

Game sẽ tự động mở tại: `http://localhost:8080`

## 📖 Hướng dẫn sử dụng

### 1. Nhập danh sách người chơi
- Mỗi tên trên một dòng
- Có thể dùng button:
  - 🔀 **Xáo trộn**: Sắp xếp ngẫu nhiên
  - 🔤 **A-Z**: Sắp xếp tăng/giảm dần hoặc khôi phục

### 2. Chọn thời gian đua
- 5, 10, 15, 20 hoặc 30 giây

### 3. Bắt đầu đua
- Click "Start Race!"
- Xem các vịt đua và vượt nhau
- Người thắng sẽ về đích trước

### 4. Xem kết quả
- Hiển thị người chiến thắng
- Pháo hoa ăn mừng
- Lịch sử chiến thắng được lưu tự động

## 🎯 Tính năng kỹ thuật

### Logic đua
- **Wave-based movement**: Tạo chuyển động tự nhiên
- **Dynamic overtaking**: Vượt nhau mượt mà với tần số khác nhau
- **Rubber banding**: Giữ các vịt gần nhau cho đến 85% đường đua
- **Winner guarantee**: Người thắng luôn về đích trước
- **Dynamic finish line**: Vạch đích tự động điều chỉnh theo thời gian đua

### Lưu trữ
- localStorage cho lịch sử chiến thắng
- Tối đa 50 entries gần nhất
- Hiển thị ngày giờ theo định dạng Việt Nam

### Audio
- Web Audio API
- Synthesized sounds (không cần file âm thanh)
- Tiếng vịt kêu ngẫu nhiên trong đua
- Nhạc fanfare khi chiến thắng

## 📁 Cấu trúc file

```
duck-race-game/
├── index.html          # HTML chính
├── style.css           # Styles & animations
├── script.js           # Game logic
├── duck.svg            # SVG vịt
├── package.json        # Dependencies
├── README.md           # Documentation
└── user_data.txt       # Sample data (tùy chọn)
```

## 🛠️ Development

### Chỉnh sửa

- **HTML**: `index.html` - Cấu trúc trang
- **CSS**: `style.css` - Giao diện, màu sắc, animations
- **JavaScript**: `script.js` - Logic game, audio, lưu trữ

### Tùy chỉnh

**Thay đổi tốc độ vượt:**
```javascript
// Trong script.js, dòng ~350
const waveFrequency = 1.0 + (duckIndex * 0.2); // Giảm để chậm hơn
const surgeAmplitude = trackWidth * 0.06; // Giảm để ít vượt hơn
```

**Thay đổi màu sắc:**
```css
/* Trong style.css */
:root {
    --accent-color: #ff9800; /* Màu chính */
    --water-color: #4fc3f7;  /* Màu nước */
}
```

## 📝 License

MIT License - Sử dụng tự do cho mục đích cá nhân và thương mại.

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Hãy tạo issue hoặc pull request.

## 📧 Liên hệ

Nếu có vấn đề hoặc câu hỏi, vui lòng tạo issue trên GitHub.

---

**Chúc bạn chơi vui vẻ! 🎉**
