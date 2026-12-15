# SignKorea 로컬 Worker API

Cloudflare Wrangler + D1 기반 **로컬 시연용** API입니다. 7개 분야/35개 개발용 카드, 게스트·세션, 학습 이벤트/5초 되돌리기, 진도, 신고 엔드포인트가 있습니다. 클라이언트가 생성한 ID로 재시도 시 중복 저장을 막습니다.

```powershell
cd ./backend
npm ci
Copy-Item .dev.vars.example .dev.vars
npx wrangler d1 migrations apply signkorea-local --local
npx wrangler dev
```

`APP_MODE=local-demo`가 들어 있는 `.dev.vars`와 루프백 Host가 모두 있어야 시연 엔드포인트가 동작합니다. 이 파일은 Git에서 제외합니다. **계정 인증/권한, 공개 환경 설정, 운영 배포는 구현되지 않았으므로 인터넷에 배포하지 마세요.**

검사는 `npm run typecheck`와 `npm test`로 실행합니다. 데이터와 API 범위는 [구현 현황](../docs/SignKorea_구현현황_2026-10-21.md)을 확인하세요.
