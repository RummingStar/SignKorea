# SignKorea

한국을 여행하는 외국인을 위한 생활 한국어 학습 앱입니다. 음식, 교통, 생활 필수, 일상, 쇼핑, 숙박, 안전 등 7개 분야의 단어 140개를 사진과 함께 익힙니다. Expo와 React Native, TypeScript로 만들었습니다.

## 웹에서 실행하기

Node.js와 npm을 설치하고 저장소 최상위 폴더에서 다음 명령을 실행합니다.

~~~sh
cd mobile
npm ci
npm run web
~~~

터미널에 표시된 로컬 주소를 엽니다. API 키 없이 학습할 수 있습니다. 첫 화면에서 설명 언어와 방문 목적을 선택하고 추천 분야를 열면 학습이 시작됩니다. 다섯 장을 좌우로 넘기면서 ‘배울래요’와 ‘알아요’를 선택하세요. 단어장에서 모르는 단어를 다시 보고 퀴즈와 여행 미션으로 확인할 수 있습니다. 발음은 기기의 음성 합성 환경에 따라 다릅니다.

## 코드와 검증

- [앱](mobile/README.md)의 화면은 mobile/src/app 및 mobile/src/ui에 있습니다. 단어와 미션은 mobile/src/data에 있고 복습 및 학습 규칙은 mobile/src/domain에 있습니다.
- [로컬 API](backend/README.md)는 별도의 개발용 Cloudflare Worker입니다. 앱 기본 사용에 필요하지 않습니다. 개인 설정 및 실제 데이터베이스 식별자는 제외했습니다. 인증이 없는 실습용 API는 로컬에서만 실행하세요.
- mobile과 backend에서 각각 npm ci 후 npm test와 npm run typecheck를 실행할 수 있습니다.
- 단어 카드에는 학습용 생성 이미지가 포함됩니다. 실제 현장 사진이나 공식 표지로 사용하지 마세요.
