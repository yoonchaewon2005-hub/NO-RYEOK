# NO력 웹사이트

Framer로 만든 사이트를 HTML, CSS, JavaScript만으로 다시 구현한 정적 사이트입니다. 빌드 과정이 없습니다.

## GitHub Pages에 올리기
1. GitHub에서 새 저장소를 만들고, 이 폴더 **안의** 파일을 모두 최상위에 올립니다. (`.nojekyll` 포함)
2. 저장소의 Settings → Pages → Source를 `Deploy from a branch`, 브랜치를 `main` / `/(root)`로 저장합니다.
3. 1~2분 뒤 `https://아이디.github.io/저장소이름/` 에서 열립니다.

## 구성
| 파일 | 기존 주소 |
|---|---|
| `index.html` | `/` |
| `main.html` | `/main` (서비스 소개) |
| `ux-writing.html` | `/ux-writing` |
| `design-guide.html` | `/design-guide` |
| `feature-guide.html` | `/feature-guide` |

- `assets/images`, `assets/fonts`: 기존 사이트의 원본 파일
- `assets/css/페이지이름.css`: 페이지별 스타일, `site.css`: 공통 추가 스타일, `fonts.css`: 글꼴
- `assets/js/site.js`: 호버 전환, 가이드 팝업, 영상 재생, 스크롤 등장 효과, 맨 위로 버튼
- `assets/js/fit.js`: 1920px 기준 디자인을 화면 너비에 맞춰 같은 비율로 확대·축소
- 각 HTML 아래쪽의 `<template data-hover="...">`가 호버했을 때의 내용입니다. 글자를 고칠 때 본문과 함께 수정하세요.

`index.html`과 `main.html`은 내용이 같은 별도 파일입니다. 하나를 고치면 다른 하나도 고쳐야 합니다.

## 외부 연결
제품 영상과 썸네일만 YouTube(`C4fkB2KwqiU`)에서 불러옵니다. 유튜브 영상이 삭제되면 재생되지 않습니다.
