# 2026 강의 요약 모음

정적 웹사이트입니다. 빌드 과정 없이 `index.html`을 그대로 호스팅하면 됩니다.

```
index.html        페이지 본문
css/style.css     스타일
js/app.js         동작 스크립트
assets/img/       이미지
```

## GitHub Pages로 게시

1. 이 폴더를 GitHub 저장소에 push
2. 저장소 **Settings → Pages → Build and deployment**
3. Source: **Deploy from a branch**, Branch: **main** / **(root)** → Save
4. 1~2분 뒤 `https://<사용자명>.github.io/<저장소명>/` 에서 확인

## 로컬에서 미리보기

```
python -m http.server 8000
```
브라우저에서 http://localhost:8000 접속
