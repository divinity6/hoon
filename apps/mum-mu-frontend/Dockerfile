FROM node:22-alpine AS base
# turbo 바이너리는 glibc 빌드라 alpine(musl)에서 호환 레이어 필요
RUN apk add --no-cache libc6-compat
# pnpm 활성화 (corepack은 Node 22에 내장된 패키지 매니저 관리 도구)
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# ─── pruner ──────────────────────────────────────────────────────
# turbo prune으로 대상 앱과 의존 workspace 패키지만 추려내는 스테이지
# 패키지가 추가/삭제되어도 Dockerfile 수정 불필요 (의존성 그래프에서 자동 추적)
FROM base AS pruner
WORKDIR /app
RUN npm install -g turbo@2.8.20
COPY . .
# out/json: package.json + pruned lockfile + workspace.yaml (의존성 캐시용)
# out/full: 추려진 패키지들의 전체 소스
RUN turbo prune @hoon/mum-mu-frontend --docker

# ─── builder ─────────────────────────────────────────────────────
# 의존성 설치 + 빌드 스테이지
FROM base AS builder
WORKDIR /app

# 매니페스트만 먼저 복사 → 소스만 바뀐 빌드에서는 install 레이어 캐시 재사용
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile

# 소스 복사 후 빌드 — turbo가 ^build 의존 순서 자동 처리 (@hoon/aws dist/ 생성 → Next 빌드)
# output: 'standalone' 설정으로 apps/mum-mu-frontend/.next/standalone 에 실행 파일 생성
COPY --from=pruner /app/out/full/ .
RUN pnpm turbo build --filter=@hoon/mum-mu-frontend

# ─── runner ──────────────────────────────────────────────────────
# 실제 서비스를 실행하는 최종 스테이지
# 빌드 결과물(standalone)만 복사해서 이미지 크기를 최소화
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# pm2 전역 설치 (Node.js 프로세스 클러스터 관리)
RUN npm install -g pm2

# 보안을 위해 root 대신 별도 유저로 실행
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# standalone 빌드 결과물만 복사 (node_modules, 소스코드 등은 제외)
COPY --from=builder /app/apps/mum-mu-frontend/.next/standalone ./
# 정적 파일 (JS, CSS, 이미지 등)
COPY --from=builder /app/apps/mum-mu-frontend/.next/static ./apps/mum-mu-frontend/.next/static
# public 폴더 (favicon, og 이미지 등)
COPY --from=builder /app/apps/mum-mu-frontend/public ./apps/mum-mu-frontend/public

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# cluster 모드로 CPU 코어 수만큼 Node.js 프로세스 실행
CMD ["pm2-runtime", "start", "apps/mum-mu-frontend/server.js", "-i", "max"]
