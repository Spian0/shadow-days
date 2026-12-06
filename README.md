# shadow-days (가제)

비상업 팬 메이드 생활 시뮬레이션 웹 게임입니다. 타이틀은 미정입니다.
이름 없는 그림자로 시작해, 현실 시간으로 흐르는 하루하루의 생활 습관이 쌓여 자기만의 개성을 찾아가는 게임입니다.

## 바로 열기

- StackBlitz에서 편집: https://stackblitz.com/github/Spian0/shadow-days (비공개 저장소라 StackBlitz에 GitHub로 로그인해야 열립니다)
- 배포: Vercel (main에 합치면 자동 배포, PR마다 미리보기)

## 로컬 실행

```bash
npm install
npm run dev       # 개발 서버
npm test          # 테스트
npm run lint      # 린트 (alert/confirm/prompt 금지)
npm run build     # 배포용 빌드
```

## 구조

- `src/data/` 마스터 데이터 JSON (기획서 06). 밸런스는 코드 수정 없이 이 파일만 바꿔서 조정합니다.
- `src/engine/` UI와 분리된 시뮬레이션 로직 (시간 슬롯, 정산 등)
- `src/components/` 화면 컴포넌트. 캐릭터 그림은 현재 임시 SVG입니다.
