# 📋 GAME RULES — The Control's Banana Tree

> File này ghi lại toàn bộ chỉ số & công thức của game.
> Khi muốn thay đổi cân bằng, chỉnh số trong `settings.html` rồi tải xuống file này.

---

## 🌱 Chu Kỳ Game

| Thông số | Giá trị |
|---|---|
| Số ngày mỗi tuần | 7 (Thứ 2 → Chủ Nhật) |
| EXP cần để đạt GD2 (EXP_THRESHOLD) | 1200 |

---

## 1️⃣ Rate (i) — Hệ số nhân theo Incoming

**Công thức:** `i = 1 + (Incoming − 90) × 0.01`
- Mốc chuẩn: **90 lịch = ×1.00**

| Incoming | Rate (i) |
|---|---|
| 70 | ×0.80 |
| 80 | ×0.90 |
| 90 ← mốc | ×1.00 |
| 100 | ×1.10 |
| 115 | ×1.25 |
| 140 | ×1.50 |

---

## 2️⃣ EXP Gốc (eG) — theo % Boom

- Mốc chuẩn: **12% = 300 eG**
- Dưới 12%: **+20 eG** mỗi 1% giảm
- Từ 13% đến 16%: **−20 eG** mỗi 1% tăng
- Từ 17% trở lên: **−35 eG** mỗi 1% tăng

| % Boom | eG |
|---|---|
| 0% | 540 |
| 1% | 520 |
| 2% | 500 |
| 3% | 480 |
| 4% | 460 |
| 5% | 440 |
| 6% | 420 |
| 7% | 400 |
| 8% | 380 |
| 9% | 360 |
| 10% | 340 |
| 11% | 320 |
| 12% | 300 ← mốc chuẩn |
| 13% | 280 |
| 14% | 260 |
| 15% | 240 |
| 16% | 220 |
| 17% | 185 |
| 18% | 150 |

---

## 3️⃣ EXP Bonus (eB) — Cố định theo % Boom

| % Boom | eB |
|---|---|
| >= 11% | 0 |
| 9 – 10% | 10 |
| 6 – 8% | 20 |
| 3 – 5% | 25 |
| 1 – 2% | 30 |
| 0% | 50 |

---

## 4️⃣ Công thức Tổng EXP (eT)

```
eT = (eG × i) + eB
```

---

## 5️⃣ Trái Chuối (c)

- Cây bắt đầu ra trái khi **Tổng eT tích lũy ≥ 1200**
- Cứ **6 eT dôi ra = 1 quả chuối**

```
c = ⌊(Tổng_eT − 1200) / 6⌋
```

---

## 📝 Ghi chú khi chỉnh sửa thủ công trong code

Cập nhật vào **`script.js`** và **`report.html`** tại:
- `calculateBaseExp()` / `calcEG()` — Công thức **eG**
- `calculateBonusExp()` / `calcEB()` — Công thức **eB**
- `calculateRate()` / `calcRate()` — số `90` (mốc Incoming)
- `EXP_THRESHOLD` — Ngưỡng vào GD2: `1200`
- Số chia banana — `6 eT = 1 🍌`
