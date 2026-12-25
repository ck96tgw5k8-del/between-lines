# Between Lines

영어로 생각을 쓰는 글쓰기 도구입니다. 화면은 `index.html` 하나이고, 웹사이트와 토스 미니앱이 함께 씁니다.

- **웹사이트:** `main`에 병합하면 GitHub Pages에 반영됩니다. 빌드가 필요 없습니다.
- **토스 미니앱(앱인토스):** `toss/`의 코드를 더해 `.ait` 파일로 빌드합니다. Node 24 이상이 필요합니다.

## 토스 미니앱

```sh
npm install
npm run dev      # 브라우저에서 가짜 토스 환경과 테스트 광고로 확인
npm run build    # <appName>.ait 생성
npx ait deploy --api-key <콘솔에서 발급한 키>
```

바꿀 값은 `toss/settings.json`에 있습니다.

| 값 | 설명 |
| --- | --- |
| `appName` | 앱인토스 콘솔에 등록한 appName과 정확히 같아야 합니다. |
| `bannerAdGroupId` | 콘솔에서 만든 배너 광고 그룹 ID입니다. 비워 두면 광고가 나오지 않습니다. |

2026년 12월 26일부터 자연 유입 방문자가 500명을 넘어야 광고를 시작할 수 있습니다
([토스 안내](https://toss.im/apps-in-toss/blog/update-26-12-02)). 그전에는 `bannerAdGroupId`를 비워 둔 채 출시합니다.
