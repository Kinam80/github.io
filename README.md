# hancum.com — HANCUM 한컴 스튜디오 메인 허브

`https://hancum.com`으로 서비스되는 **정적 메인 허브(대문)** 입니다. 빌드 도구 없이
HTML · CSS · 소량의 JavaScript만으로 동작하며, GitHub Pages(`main` 브랜치 `/` 루트)에
배포됩니다.

## 페이지

| 경로 | 파일 | 내용 |
| --- | --- | --- |
| `/` | `index.html` | 브랜드 소개, 운영 중인 서비스 5종, 제작 원칙, FAQ |
| `/about/` | `about/index.html` | 스튜디오 소개, 만드는 방식, 운영자 정보 |
| `/privacy/` | `privacy/index.html` | 개인정보처리방침 (로컬 저장소·호스팅 기록·AdSense 쿠키 고지) |
| `/contact/` | `contact/index.html` | 이메일 문의 창구 + GitHub 보조 안내 |
| 그 외 | `404.html` | GitHub Pages 커스텀 404 |

## 구조

```
.
├── index.html
├── about/index.html
├── privacy/index.html
├── contact/index.html
├── 404.html
├── assets/
│   ├── style.css          # 디자인 토큰 + 전체 레이아웃 (라이트/다크)
│   ├── site.js            # 테마 전환, 스크롤 리빌, 주소 복사 (의존성 없음)
│   ├── play-games.js      # Play.hancum 게임 수·목록 자동 연동 (games.js 읽기)
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   ├── icon-192.png       # PWA 아이콘
│   ├── icon-512.png
│   └── og-image.png       # 1200×630 공유 카드
├── site.webmanifest
├── robots.txt
├── ads.txt             # Google AdSense 게시자 인증 (pub-6398827381664797)
├── sitemap.xml
├── CNAME                  # hancum.com
└── .nojekyll
```

## 수정할 때

- **색·간격**: `assets/style.css` 상단의 `:root` 토큰만 바꾸면 전체 톤이 바뀝니다.
  다크 모드는 `:root[data-theme="dark"]`에 모여 있습니다.
- **공통 헤더·푸터**: 빌드 단계가 없어 각 HTML에 같은 마크업이 들어 있습니다. 네비게이션을
  바꾸면 5개 파일(`index.html`, `about/`, `privacy/`, `contact/`, `404.html`)을 함께 고칩니다.
- **서비스 카드**: `index.html`의 `.service-card` 5개와 푸터의 서비스 링크를 같이 수정합니다.
- **05. Play.hancum 웹게임 카드**: 게임 개수는 손으로 고치지 않아도 됩니다.
  `assets/play-games.js`가 페이지가 열릴 때 `https://play.hancum.com/games.js`를
  `cache: "no-store"`로 읽어 배지(`8종 플레이 가능`)와 게임 이름 목록을 채웁니다.
  포털에서 게임을 추가하면(게임 폴더 + `GAMES` 배열 항목, `status: 'live'`) 대문도 다음
  방문에 자동으로 늘어납니다. 읽기에 실패하면 `index.html`에 적힌 정적 8종 표기가 그대로
  남으므로, 게임이 많이 바뀌면 그 정적 표기(이름 목록·`8종`)만 가끔 손으로 맞춰 두면 됩니다.
  `/about/`의 Play.hancum 소개 한 줄은 정적이므로 자동 연동 대상이 아닙니다.
- **개인정보처리방침**: 내용이 바뀌면 `privacy/index.html`의 시행일·버전을 올립니다.
- **사이트맵**: 페이지를 추가·삭제하면 `sitemap.xml`과 `robots.txt`의 Sitemap 경로를 확인합니다.

## 로컬에서 보기

정적 파일이라 루트에서 바로 서버를 띄우면 됩니다. (`/assets/...` 절대 경로를 사용합니다.)

```bash
python3 -m http.server 8000
# http://127.0.0.1:8000/
```

## 배포

- GitHub Pages: **`gh-pages` 브랜치 `/` 루트**에서 게시, Custom domain `hancum.com`, HTTPS 인증서 승인됨.
  - Pickle의 GitHub App에는 Pages 관리 권한이 없어 `POST/PUT /repos/.../pages`가 403입니다. `gh-pages`
    브랜치를 푸시하면 GitHub이 Pages를 자동 활성화하며, 이후 게시 소스도 `gh-pages`가 됩니다.
  - 그래서 **수정할 때는 `main`과 `gh-pages` 두 브랜치를 같은 커밋으로 유지**해야 합니다.

    ```bash
    git push origin main
    git branch -f gh-pages main && git push origin gh-pages
    ```

  - 저장소 `Settings → Pages → Branch`를 `main` / `(root)`로 바꾸면 `gh-pages` 없이 `main`만
    푸시해도 게시됩니다(권한이 있는 계정에서 한 번만 설정).
- HTTPS 강제(`https_enforced`)는 아직 꺼져 있습니다. `Settings → Pages → Enforce HTTPS`를 켜면
  `http://hancum.com`이 `https://`로 리다이렉트됩니다.
- DNS(호스팅케이알): `@` A 레코드 4개(GitHub Pages IP), `www` CNAME → `kinam80.github.io`.
  `www.hancum.com`은 `https://hancum.com/`으로 301 리다이렉트됩니다.
- `CNAME` 파일 값은 `hancum.com` 그대로 두어야 Pages 설정과 어긋나지 않습니다.

## 운영 원칙

- 로그인·회원가입·결제 없음, 방문자 분석 도구 없음.
- 광고는 게재하지 않습니다. AdSense 승인 후 게재할 경우 `privacy/index.html`의 고지를 실제
  상태에 맞게 먼저 갱신합니다.
- Google AdSense 연동은 소유권 확인용 meta 태그와 스크립트(`adsbygoogle.js`)만 모든 페이지
  `<head>`에 넣어 두었고, 광고 슬롯(`<ins class="adsbygoogle">`)은 승인 전까지 넣지 않습니다.
  게시자 ID는 `ca-pub-6398827381664797`, 루트 `ads.txt`가 이 ID를 가리킵니다.
- 사업자등록번호·주소·전화번호처럼 확인되지 않은 정보는 페이지에 넣지 않습니다.
