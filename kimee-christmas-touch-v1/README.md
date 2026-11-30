# Kimee Christmas Touch V1

## 已完成
- 单指拖动：旋转
- 双指捏合：缩放
- 点空白：粒子散开 / 聚合
- 一张漂浮照片
- 点照片：全屏放大
- Tree / Magic / Photo / Music 按钮
- 手机性能限制
- GitHub Pages 可直接部署

## 你只要放一张照片
把照片改名成 `photo.jpg`，放到：

`assets/photo.jpg`

目前 ZIP 没有放任何 Kimee 私人照片；没放照片时会显示占位图。

## 音乐（可选）
把有权使用的 MP3 改名成 `christmas.mp3`，放到：

`assets/christmas.mp3`

## 本地测试
在文件夹内运行：

`python -m http.server 8000`

然后浏览器打开：

`http://localhost:8000`

## GitHub Pages
1. New repository
2. 名称：`kimee-christmas`
3. Public
4. 上传解压后的 `index.html`、`style.css`、`app.js`、`assets/`
5. Settings → Pages
6. Source → Deploy from a branch
7. Branch → main
8. Folder → /(root)
9. Save

## 隐私
Public GitHub Pages 会公开仓库资源。私人照片正式上传前，建议先裁切/压缩/去除敏感信息。
