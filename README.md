# Vapor Playground Plus

Vapor UI 기반 컴포넌트를 빠르게 조립하고, 속성값을 수정하고, 즉시 JSX를 생성해서 복사할 수 있는 개발자 경험(Developer Experience) 도구입니다.

## 개요

이 프로젝트는 완전한 Vapor UI 클론이 아니라, Vapor UI 사용자들이
컴포넌트 조합/속성 실험/코드 생성 과정을 빠르게 수행할 수 있도록 돕는 플레이그라운드입니다.

- 컴포넌트를 캔버스에 추가/배치/정렬
- 컨테이너 기반 계층 구조(중첩 노드) 지원
- 지원 속성 편집
- 실시간 미리보기 동기화
- JSX 생성 및 복사
- 컴포넌트 트리/선택/복사/삭제
- 오버레이 컴포넌트(예: Dialog/Tooltip/Toast/Drawer 등) 인터랙션 시뮬레이션
- Playwright E2E와 Vitest 기반 기본 품질 검사

## 주요 기술 스택

- React 19 + TypeScript (Strict)
- Vite
- Zustand (상태 관리)
- dnd-kit (캔버스 드래그/정렬)
- TailwindCSS
- @vapor-ui/icons
- Vitest
- Playwright

```bash
npm run build
npm run dev
```

## 폴더 구조

```txt
src/
  features/
    canvas/           // 캔버스 상태 렌더링, 드래그/배치
    component-palette/ // 컴포넌트 추가 패널
    component-tree/   // 트리 표시 및 노드 조작
    props-panel/      // 노드 속성 편집
    code-generator/   // TSX 생성 파이프라인
    theme/            // 테마 상태/공유 관리
  integrations/       // 외부 연동(필수/선택)
  shared/
    ui/               // 공용 UI 래퍼 및 토스트/툴팁 등 공통 컴포넌트
    icons/            // 재사용 아이콘 모듈
  test/              // 테스트 유틸/피처 테스트 헬퍼
```

## 설치 및 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`(Vite 기본 포트)로 접속합니다.

## 사용 가능한 스크립트

- `npm run dev` : 개발 서버 실행
- `npm run build` : 타입 체크 + 프로덕션 번들 생성
- `npm test` : Vitest 단위 테스트 실행
- `npm run test:watch` : Vitest watch 모드
- `npm run test:e2e` : Playwright E2E 테스트 실행
- `npm run preview` : 빌드 결과 미리보기

## 핵심 개념

### 1) 정규화 캔버스 문서 모델

캔버스 상태는 `rootIds` + `nodesById` 형태의 트리 형태 문서 모델을 사용합니다.  
이를 통해 루트/컨테이너/중첩 노드의 이동과 렌더/삭제/복사 동작을 일관되게 처리합니다.

### 2) 컴포넌트 레지스트리 기반 렌더링

컴포넌트 메타데이터(이름, 타입, import 소스, 기본 props, 허용 children mode 등)를 기반으로
캔버스 렌더링과 코드 생성을 공통 경로로 수행합니다.

### 3) 문서 기준 Props 관리

컴포넌트별 지원 props만 노출하고, 복잡한 값은 타입/검증 가능한 형태로 저장해
코드 생성기에서 일관되게 반영합니다.

### 4) 코트 생성

컴포넌트 트리 상태를 바탕으로 AST 기반으로 TSX 문자열을 생성한 뒤
`GeneratedView.tsx` 형태로 표현해 복사/재사용할 수 있습니다.

## 테스트

- 단위 테스트: `npm test`
- E2E 테스트: `npm run test:e2e`
- 실행 환경이 오래된 브라우저를 사용할 경우 Playwright 브라우저 설치가 필요할 수 있습니다.

## 배포

Vercel 기준으로 `npm run build`가 실패하지 않도록 타입/빌드 경로를 정합화해 운영되고 있습니다.

배포 전 점검:

```bash
npm run build
```

## 라이선스

본 프로젝트는 Vapor UI 공식 라이브러리를 기반으로 한 DX 도구입니다.
오픈 라이선스 정책은 별도 LICENSE 파일 또는 배포/레포 정책을 따릅니다.
