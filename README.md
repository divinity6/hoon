# mum-mu

개인 포트폴리오 [mum-mu.com](https://mum-mu.com)의 소스와 인프라 코드입니다.
포트폴리오 사이트지만, 실제 트래픽을 받는 서비스와 같은 방식으로 만들고 운영하는 것을 목표로 합니다. Docker 이미지로 빌드해 ECR에 올리고, 태그 push 한 번으로 EC2에 배포하며, 이미지는 Lambda@Edge CDN이 변환합니다.

| | |
|---|---|
| 사이트 | https://mum-mu.com |
| 이미지 CDN | https://cdn.mum-mu.com |
| 성능 분석 도구 | https://mum-mu.com/perf/timeline |

## 구성

pnpm workspace + Turborepo 모노레포입니다. 모든 패키지는 `@hoon/` 스코프를 씁니다.

```
apps/
  mum-mu-frontend/   @hoon/mum-mu-frontend  포트폴리오 사이트 (Next.js 16, React 19, Tailwind CSS v4)
  mum-mu-cdn/        @hoon/mum-mu-cdn       Lambda@Edge 이미지 CDN (sharp 리사이즈, cdn.mum-mu.com)
packages/
  ui/                @hoon/ui               공유 React 컴포넌트 (shadcn 스타일)
  utils/             @hoon/utils            순수 TypeScript 유틸
  config/            @hoon/config           tsconfig, ESLint, Tailwind 토큰, Vitest, Playwright 공유 설정
  aws/               @hoon/aws              AWS SDK 유틸 (CloudFront 무효화, S3 Presigned URL)
design-assets/       디자인 원본 (포트폴리오 PDF 렌더, 브랜드 마크 제작물) — 빌드 제외
samples/             테스트용 실데이터 (git 제외)
.claude/             작업 규칙과 문서 (아래 "작업 방식" 참고)
```

## 주요 기능

### 대문 (`/`)
- 이력서를 단일 출처로 하는 경력, 학력 섹션. 데이터는 `apps/mum-mu-frontend/src/app/_constants/profile.ts` 하나로 분리해 문구와 레이아웃을 따로 관리합니다.
- Three.js로 만든 3D 브랜드 마크. 2D 윤곽을 푸아송 방정식으로 부풀린 지오메트리이며, `next/dynamic`으로 분리 로드해 첫 로드 번들에는 들어가지 않습니다. three 청크가 늦게 오면 정적 webp 폴백에서 첫 프레임 기준으로 크로스페이드합니다.
- 폰트는 SUIT 라틴 서브셋(24KB)과 Pretendard unicode-range 분할을 self-host합니다.

### Safari 타임라인 분석 도구 (`/perf/timeline`)
Safari Web Inspector에서 내보낸 타임라인 recording(45MB에서 107MB)을 드롭하면 CPU, 메모리, 이벤트 밀도, 네트워크 워터폴, 롱태스크, 필름스트립으로 시각화합니다.
- 파일을 서버로 보내지 않고 브라우저의 Web Worker 하나가 파싱합니다. 데이터가 이미 클라이언트에 있으므로 전송 비용이 파싱 비용보다 훨씬 크고, 사용자가 늘어도 서버 부하가 0입니다.
- 공유 시간축 위에서 줌, 팬, 구간 브러시 선택, 크로스헤어가 전 트랙을 관통합니다.
- WebKit 비공식 포맷이라 `version` 가드와 모르는 레코드 타입을 무시하는 방어적 파싱을 적용했습니다.

### 이미지 CDN (`cdn.mum-mu.com`)
`?w=300&h=200&q=80&f=webp` 같은 URL 파라미터로 S3 원본을 Lambda@Edge에서 리사이즈하고 CloudFront가 파라미터 조합별로 캐시합니다.

## 인프라와 배포

```
GitHub Actions (태그 push 트리거)
  → Docker 빌드 (turbo prune → standalone 출력)
  → ECR push
  → CloudFront 캐시 무효화
  → EC2 SSH 접속 → 이미지 pull → 컨테이너 재시작
```

- 브랜치는 `main` 하나(trunk-based)입니다. 배포는 `<앱명>/vX.Y.Z` 태그를 push하면 시작되고, 태그 = 배포 커밋 = GitHub Release 단위로 맞춥니다.
- `main`과 `feature/**` push, PR에는 Verify 워크플로(lint, type-check, test, build)가 돕니다.
- AWS 인증은 GitHub OIDC로 하고, 시크릿은 Actions secrets에만 둡니다.
- Dockerfile은 `turbo prune <패키지명> --docker`로 의존 패키지를 추출해, 패키지를 추가해도 Dockerfile을 고칠 필요가 없습니다.

상세는 [.claude/docs/infra.md](.claude/docs/infra.md)와 각 앱의 `.claude/docs/infra.md`에 있습니다.

## 개발

Node.js 22(`.nvmrc`)와 pnpm 9가 필요합니다.

```bash
pnpm install
pnpm dev --filter @hoon/mum-mu-frontend   # http://localhost:3000
```

| 명령 | 설명 |
|---|---|
| `pnpm build` | 전체 빌드 (Turborepo가 의존 순서 처리) |
| `pnpm lint`, `pnpm type-check` | ESLint flat config, TypeScript 검사 |
| `pnpm test` | Vitest 단위 테스트 (소스 옆 `*.test.ts`) |
| `pnpm test:e2e` | Playwright e2e (mum-mu-frontend) |
| `pnpm size` | 라우트별 첫 로드 JS/CSS 크기 측정 (Next 16이 제거한 빌드 출력 컬럼 대체) |

- dev 서버는 webpack 모드(`next dev --webpack`)로 고정했습니다. Turbopack이 pnpm 모노레포에서 주기적으로 패닉을 일으켰습니다.
- 컴포넌트는 서버 컴포넌트 기본, 클라이언트 경계는 `Client` 접미사, 라우트 전용 파일은 `_components/` 같은 비공개 폴더에 두며, 경계 위반은 ESLint `no-restricted-imports`로 막습니다. 규칙은 [.claude/docs/conventions.md](.claude/docs/conventions.md)에 있습니다.

## 작업 방식

`.claude/` 아래에 프로젝트 규칙(`CLAUDE.md`), 설계 문서(`docs/`: 스택, 컨벤션, 인프라, 미결 결정 목록), 배포와 문서 갱신 같은 반복 작업의 스킬, 그리고 훅(배포성 명령 확인 강제, 수정 파일 자동 포맷)을 둡니다. AI 에이전트와 함께 작업할 때 규칙이 대화가 아니라 리포에 고정되도록 한 구조입니다. 결정 이유와 검증 내용은 커밋 본문에 적고, 아직 정하지 않은 것은 `docs/decisions.md`에 모읍니다. 날짜별 세션 일지와 로드맵은 로컬에서만 쓰고 리포에는 올리지 않습니다.

## 라이선스

코드는 [MIT](LICENSE)입니다. 폰트(SUIT, Pretendard)는 OFL 1.1이며 상세는 `apps/mum-mu-frontend/src/app/_fonts/LICENSE.md`에 있습니다. `design-assets/`의 포트폴리오 디자인은 코드 라이선스 대상이 아닙니다.
