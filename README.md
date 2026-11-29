# ABCLog 프론트엔드

아르바이트 경험을 기록하고, Gemini 역량 변환 결과와 관련 직무를 확인하는 프론트엔드입니다. 백엔드는 `ABC-Log_BE` Express API를 사용합니다.

## 실행 방법

프론트엔드와 백엔드를 각각 실행해야 합니다.

1. 백엔드 폴더에서 `npm install`을 실행합니다. 새 DB를 처음 만들 때만 `npm run db:init`을 실행한 뒤 `npm start`를 실행합니다. DB 초기화는 기존 데이터를 지우므로 이미 사용 중인 DB에서는 실행하지 마세요. 백엔드 주소는 기본 `http://localhost:3000`입니다.
2. 이 폴더에서 `python -m http.server 8000`을 실행합니다.
3. 브라우저에서 `http://localhost:8000/html/index.html`을 엽니다.

브라우저에서 HTML 파일을 직접 열지 말고 HTTP 서버를 통해 접속하세요. API 기본 주소를 바꾸려면 `API/client.js`의 `API_BASE_URL` 값을 수정합니다.

## 파일 구성

- `html/`: 각 화면
- `css/index.css`: 공통 디자인, 나머지 CSS: 화면별 디자인
- `API/client.js`: API 호출, 로그인 세션, 토큰 갱신
- `API/*Api.js`: 인증·경험·역량·직무·근로 안내 요청
- `js/common.js`: 메뉴와 로그인 상태 표시
- `js/experience.js`: 계정별 경험 저장·수정·삭제와 AI 변환
- `js/competency.js`: 저장한 역량 변환 결과 조회와 최종 문장 수정
- `js/job.js`: 저장한 역량 기반 직무 추천
- `js/labor.js`: 근로 안내 API, 근로조건 점검, 기본급 단순 계산
- `js/auth.js`: 회원가입과 로그인 화면 처리

경험과 변환 결과는 로그인한 사용자의 백엔드 계정에 저장됩니다. 이전 버전이 `localStorage`에 저장한 경험은 자동으로 서버에 옮기지 않으므로, 필요한 기존 기록은 별도로 보관하세요. access token과 refresh token은 현재 브라우저 탭의 `sessionStorage`에 보관되며, 브라우저 탭을 닫으면 다시 로그인해야 합니다. 운영 배포에서는 백엔드 CORS 허용 주소를 실제 프론트엔드 도메인으로 제한해야 합니다.
