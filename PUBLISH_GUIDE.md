# PUBLISH_GUIDE.md

把「從念頭到上線」的摩擦壓到 2 分鐘以內，同時守住隱私與口吻。

## 1. 發文位置與檔名規範

所有文章統一放在 `content/posts/`：

- **純文字短碎片／隨筆**：`content/posts/YYYY-MM-DD-<slug>.md`
- **含圖片的貼文（Page Bundle）**：`content/posts/YYYY-MM-DD-<slug>/index.md`，圖片放在同層 `images/`，並使用相對路徑引用：

```markdown
![圖片替代文字](./images/example.webp "簡短圖說（選填，會渲染為 figcaption）")
```

## 2. Frontmatter 最小範本

### 碎片 (`fragment`) — 50–250 字，免填 `title`

```yaml
---
date: 2027-01-01T18:00:00+08:00
type: "fragment"
topic: "漫遊"       # 漫遊 | 思緒 | 書頁 | 減法
draft: false
---
```

### 隨筆 (`note`) — 300–1,200 字，`title` 必填

```yaml
---
title: "文章標題"
date: 2027-01-01T18:00:00+08:00
type: "note"
topic: "減法"       # 漫遊 | 思緒 | 書頁 | 減法
summary: "選填：一句話摘要，用於首頁預覽與 OG 卡片"
draft: false
---
```

## 3. 發布前 4 步檢查

1. **隱私檢查**：確認沒有真實人名、公司內部細節、即時行程或可辨識住家位置。
2. **保留原口吻**：只修錯別字與標點，不把短句擴寫成工整的 AI 公關文或雞湯文。
3. **圖片清洗（去 EXIF / GPS + 轉 WebP）**：

   ```bash
   npm run process:images -- content/posts/YYYY-MM-DD-<slug>/images
   ```

   （預設最大寬度 `1600px`、quality `82`，處理完會自動刪除含 EXIF 的原檔；若要保留原檔可加 `--keep-original`。）

4. **本地驗證與上線**：

   ```bash
   npm run check
   ```

   確認無誤後開 PR 合併至 `main`，GitHub Actions 會自動驗證並部署至 `https://blog.cjlaidevlife.com/`。
