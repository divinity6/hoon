FROM node:20-alpine AS base
# pnpm 활성화 (corepack은 Node 20에 내장된 패키지 매니저 관리 도구)
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# ─── deps ────────────────────────────────────────────────────────
# 의존성 설치만 담당하는 스테이지
# 소스 코드 변경 시에도 package.json이 바뀌지 않으면 이 레이어는 캐시 재사용
FROM base AS deps
WORKDIR /app

# 워크스페이스 루트 설정 파일 복사
# pnpm이 모노레포 구조를 인식하려면 이 세 파일이 필요
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 각 패키지의 package.json만 먼저 복사 (소스는 아직 복사 안 함)
# 소스 변경 없이 의존성만 캐싱하기 위한 패턴
COPY apps/mum-mu-frontend/package.json ./apps/mum-mu-frontend/
COPY packages/ui/package.json ./packages/ui/
COPY packages/utils/package.json ./packages/utils/
COPY packages/config/package.json ./packages/config/
COPY packages/aws/package.json ./packages/aws/

RUN pnpm install --frozen-lockfile

# ─── builder ─────────────────────────────────────────────────────
# 실제 빌드를 담당하는 스테이지
# deps 스테이지에서 설치한 node_modules를 가져와서 빌드만 수행
FROM base AS builder
WORKDIR /app

# deps 스테이지에서 설치한 node_modules 가져오기
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/mum-mu-frontend/node_modules ./apps/mum-mu-frontend/node_modules
# packages/config의 devDependencies(@playwright/test 등) 타입 체크를 위해 복사
COPY --from=deps /app/packages/config/node_modules ./packages/config/node_modules
# packages/aws 빌드에 필요한 tsup 등 devDependencies
COPY --from=deps /app/packages/aws/node_modules ./packages/aws/node_modules

# 전체 소스 복사
COPY . .

# workspace 패키지 중 빌드가 필요한 것 먼저 빌드 (dist/ 생성)
# @hoon/aws는 tsup으로 컴파일된 dist/가 있어야 import 가능
RUN pnpm --filter @hoon/aws build

# output: 'standalone' 설정으로 apps/mum-mu-frontend/.next/standalone 에 실행 파일 생성
RUN pnpm --filter @hoon/mum-mu-frontend build

# ─── runner ──────────────────────────────────────────────────────
# 실제 서비스를 실행하는 최종 스테이지
# 빌드 결과물(standalone)만 복사해서 이미지 크기를 최소화
FROM node:20-alpine AS runner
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
