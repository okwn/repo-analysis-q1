# Repq1 Teknik Denetim ve Mimari Raporu

**Rapor Tarihi:** 2025  
**Depo:** https://github.com/okwn/repo-analysis-q1  
**Ürün:** Repq1 — GitHub Repository Intelligence Platform

---

## 1. Proje Özeti

### Repq1 Nedir

Repq1, GitHub depolarının otomatik analiz edilmesi ve sağlık skorları üretilmesi için tasarlanmış bir platformdur. README kalitesi, proje yapısı, teknik borç sinyalleri ve teslim hazırlığı gibi boyutlarda skorlar üretir; bulgular (findings) ve öneriler sunar.

### Hangi Problemi Çözüyor

- Mühendislik ekipleri depoların kalitesini manuel incelemeden ölçemiyor.
- Yeni katkıcılar için onboarding süreci belirsiz; README ve yapı eksiklikleri geç keşfediliyor.
- Teknik borç ve yapısal sorunlar proaktif tespit edilemiyor.

Repq1 bu boşluğu kural tabanlı, deterministik analiz ile doldurmayı hedefliyor.

### Hedef Kullanıcı Kitlesi

- **Engineering leads:** Ekip genelinde repo sağlığını izlemek
- **Platform ekipleri:** İç araçlarda standart kalite sağlamak
- **Açık kaynak maintainer’lar:** Katkıcı deneyimini iyileştirmek

### Teknik ve Ticari Konum

- **Teknik:** Monorepo, NestJS API, Next.js web, Python FastAPI analyzer, BullMQ worker.
- **Ticari:** Açık kaynak / self-hosted odaklı; GitHub App ile entegrasyon.

### Ürün Olgunluk Seviyesi

Mevcut repo durumuna göre: **Alpha / erken beta**. Çekirdek akışlar (repo sync, analiz, skorlama, dashboard) çalışıyor; production auth, kapsamlı testler ve bazı güvenlik katmanları eksik.

---

## 2. Genel Mimari

### Monorepo Yapısı

pnpm workspace ile yönetilen monorepo:

```
repo-analysis-q1/
├── apps/
│   ├── web/       # Next.js 14 frontend
│   ├── api/       # NestJS REST API
│   ├── worker/    # BullMQ job processor
│   └── analyzer/  # Python FastAPI analiz servisi
├── packages/
│   ├── shared/    # Ortak tipler, skor sözleşmeleri, logger
│   └── config/    # ESLint, TypeScript, Prettier konfigürasyonları
├── docs/
├── .github/
└── docker-compose.yml
```

### Uygulama ve Servis İlişkileri

| Bileşen        | Teknoloji                      | Rol                                      |
| -------------- | ------------------------------ | ---------------------------------------- |
| **Web**        | Next.js 14, React 18, Tailwind | Kullanıcı arayüzü, dashboard, landing    |
| **API**        | NestJS, Prisma                 | REST API, iş orkestrasyonu, kalıcılık    |
| **Worker**     | TypeScript, BullMQ             | Arka plan işleri (sync, analyze, report) |
| **Analyzer**   | Python FastAPI                 | README ve yapı skorlama mantığı          |
| **PostgreSQL** | Prisma ORM                     | Ana veri deposu                          |
| **Redis**      | BullMQ                         | Kuyruk, job state                        |

### Veri Akışı (Genel)

1. **Web** → API proxy (`/api/*`) → **API**
2. **API** → BullMQ (Redis) → **Worker**
3. **Worker** → GitHub API (Octokit) + **Analyzer** (HTTP)
4. **Worker** → Prisma → PostgreSQL (skorlar, findings)
5. **GitHub** → Webhook → **API** → Queue → **Worker**

### Senkron / Asenkron İş Akışları

- **Senkron:** API’den doğrudan analyzer çağrıları (readme, structure endpoint’leri), health check’ler.
- **Asenkron:** Repo sync, analiz tetikleme, rapor üretimi — hepsi BullMQ job’ları ile.

---

## 3. Klasör ve Kod Yapısı İncelemesi

### apps/

| Alt dizin    | İşlev                                                                             | Durum                            |
| ------------ | --------------------------------------------------------------------------------- | -------------------------------- |
| **web**      | Next.js uygulaması, marketing landing, dashboard, repo detay                      | Tam                              |
| **api**      | NestJS API, auth, prisma, github, analysis, exports, workspaces                   | Tam (auth prod için eksik)       |
| **worker**   | BullMQ processor’lar: installation-sync, repo-sync, repo-analyze, report-generate | Tam                              |
| **analyzer** | FastAPI: /analyze/readme, /analyze/structure, /analyze/score (mock)               | readme/structure tam, score mock |

### packages/

| Alt dizin  | İşlev                                             | Durum |
| ---------- | ------------------------------------------------- | ----- |
| **shared** | aggregateScores, JOB_NAMES, DTO’lar, createLogger | Tam   |
| **config** | tsconfig (base, node, nextjs), eslint             | Tam   |

### docs/

- `README.md` — Dokümantasyon indeksi
- `local-development.md` — Yerel kurulum
- `docker-local-stack.md` — Docker Compose kullanımı
- `architecture-overview.md`, `scoring-model.md`, `database-schema.md`
- `github-app-setup.md`, `github-integration.md`
- `endpoints.md` — API referansı
- `production-readiness-checklist.md`, `runbooks/common-failures.md`

### .github/

- `workflows/ci.yml` — Lint, typecheck, test, build
- `ISSUE_TEMPLATE/` — bug_report, feature_request, config
- `PULL_REQUEST_TEMPLATE.md`

### Config Dosyaları

- Root: `package.json`, `pnpm-workspace.yaml`, `Makefile`
- Her app: kendi `package.json`, `tsconfig.json`
- API: `config.schema.ts` (class-validator ile env doğrulama)
- `.env.example` dosyaları: `apps/api`, `apps/web`, `apps/worker`, `apps/analyzer`

### Docker

- `docker-compose.yml`: postgres, redis, api, worker, analyzer, web
- `apps/*/Dockerfile`: Her servis için multi-stage build

### İyi Kısımlar

- Modüler servis ayrımı
- Tutarlı monorepo yapısı
- Prisma schema iyi tanımlanmış
- Webhook imza doğrulaması mevcut
- Deterministik skorlama (shared/aggregate)

### Riskli / Eksik / Dağınık Kısımlar

- **Auth:** Sadece dev modu (`X-User-Id`); production auth yok
- **Analyzer /analyze/score:** Mock cevap; worker bu endpoint’i kullanmıyor
- **API AnalysisController:** readme, structure, trigger, score endpoint’lerinde guard yok
- **POST /exports/:id/process:** Auth yok; worker için internal endpoint olarak tasarlanmış
- **Worker:** Kendi `PrismaClient` instance’ı; API’deki Prisma modülü ile paylaşılmıyor
- **issuePrHealth:** Schema’da var, aggregate’de 0 sabit; Issue/PR analizi henüz yok

---

## 4. Servis Bazlı Derin Analiz

### Web (Next.js)

| Özellik         | Detay                                                       |
| --------------- | ----------------------------------------------------------- |
| **Amaç**        | Kullanıcı arayüzü, dashboard, repo detay, rapor görüntüleme |
| **Teknoloji**   | Next.js 14, React 18, Tailwind, @repq1/shared               |
| **Sorumluluk**  | API proxy, cookie tabanlı dev auth, marketing landing       |
| **Bağlantılar** | API’ye `/api` proxy; `NEXT_PUBLIC_API_URL` ile backend URL  |
| **Güçlü**       | Temiz component yapısı, marketing sayfaları, export UI      |
| **Zayıf**       | Test yok; OAuth/JWT yok                                     |
| **Öneri**       | Production auth, temel E2E testler                          |

### API (NestJS)

| Özellik         | Detay                                                         |
| --------------- | ------------------------------------------------------------- |
| **Amaç**        | REST API, iş orkestrasyonu, kalıcılık, GitHub entegrasyonu    |
| **Teknoloji**   | NestJS, Prisma, BullMQ, class-validator                       |
| **Sorumluluk**  | Repo CRUD, analiz tetikleme, exports, workspaces, webhook     |
| **Bağlantılar** | Analyzer HTTP, Redis/BullMQ, PostgreSQL                       |
| **Güçlü**       | Modüler yapı, config validation, webhook signature            |
| **Zayıf**       | AnalysisController guards yok; exports/process korumasız      |
| **Öneri**       | AuthGuard ekleme, internal API key ile exports/process koruma |

### Worker (BullMQ)

| Özellik         | Detay                                                                         |
| --------------- | ----------------------------------------------------------------------------- |
| **Amaç**        | Arka plan işleri: installation sync, repo sync, repo analyze, report generate |
| **Teknoloji**   | TypeScript, BullMQ, Prisma, Octokit                                           |
| **Sorumluluk**  | GitHub’dan veri çekme, analyzer çağrısı, skor/finding kaydetme                |
| **Bağlantılar** | API (exports/process), Analyzer, PostgreSQL, Redis                            |
| **Güçlü**       | Net job ayrımı, hata yönetimi, JobExecution kaydı                             |
| **Zayıf**       | Kendi PrismaClient; test yok                                                  |
| **Öneri**       | Shared Prisma modülü veya connection pool; unit testler                       |

### Analyzer (Python FastAPI)

| Özellik         | Detay                                                          |
| --------------- | -------------------------------------------------------------- |
| **Amaç**        | README ve yapı analizi, skorlama                               |
| **Teknoloji**   | FastAPI, Pydantic, Ruff, pytest                                |
| **Sorumluluk**  | `/analyze/readme`, `/analyze/structure` — gerçek skorlama      |
| **Bağlantılar** | Worker HTTP ile çağırıyor                                      |
| **Güçlü**       | Kural tabanlı, deterministik; README ve structure testleri var |
| **Zayıf**       | `/analyze/score` mock; auth/rate limit yok                     |
| **Öneri**       | Score endpoint’i gerçek mantık veya kaldır; rate limiting      |

### Shared / Config Paketleri

| Paket      | Amaç                                        | Durum                                 |
| ---------- | ------------------------------------------- | ------------------------------------- |
| **shared** | aggregateScores, DTO’lar, JOB_NAMES, logger | Tam; analyzer kendi schema kullanıyor |
| **config** | tsconfig, eslint                            | Tam                                   |

---

## 5. İşleyiş Akışı

### Kullanıcı Girişi

1. Dev modda: `/auth/dev` → `POST /api/auth/dev-login` → `repq1-user-id` cookie
2. Production: OAuth/JWT **henüz yok**

### Repo Bağlama

1. GitHub App kurulumu → `installation` webhook → `installation.upsertFromWebhook` → `installation.sync` job
2. `installation_repositories.added` → `repo.sync` job’ları
3. `repository.created/renamed/transferred` → `repo.sync`

### Repo Sync Akışı

1. Worker `repo.sync` job alır
2. GitHub API ile repo metadata çeker
3. `Repository` upsert
4. `AnalysisRun` oluşturur (QUEUED)
5. `repo.analyze` job kuyruğa ekler

### Analiz Akışı

1. Worker `repo.analyze` job alır
2. GitHub’dan README + file tree çeker
3. `ANALYZER_URL/analyze/readme` ve `/analyze/structure` çağrılır
4. `aggregateScores(readme, structure)` — shared paket
5. `ScoreCard` ve `Finding` kaydedilir
6. `AnalysisRun` COMPLETED

### Dashboard Veri Akışı

1. Web → `/api/repositories` (proxy) → API
2. Web → `/api/analysis/runs/:id`, `/api/analysis/scorecard`, `/api/analysis/full-report`
3. AuthGuard ile korunan endpoint’ler `X-User-Id` bekliyor

---

## 6. Veri Katmanı ve Kalıcılık

### Modeller (Prisma)

| Model                  | İlişkiler                                                  | Açıklama                           |
| ---------------------- | ---------------------------------------------------------- | ---------------------------------- |
| **User**               | WorkspaceMember                                            | Kullanıcı                          |
| **Workspace**          | Members, Installations, Invites                            | Çalışma alanı                      |
| **WorkspaceMember**    | Workspace, User                                            | Rol (OWNER, ADMIN, MEMBER, VIEWER) |
| **GithubInstallation** | Workspace, Repository                                      | GitHub App kurulumu                |
| **Repository**         | Installation, AnalysisRun                                  | Repo metadata                      |
| **AnalysisRun**        | Repository, ScoreCard, Finding, JobExecution, ReportExport | Analiz çalıştırması                |
| **ScoreCard**          | AnalysisRun                                                | Skor kartı                         |
| **Finding**            | AnalysisRun                                                | Bulgu (readme/structure)           |
| **JobExecution**       | AnalysisRun                                                | Job metadata                       |
| **ReportExport**       | AnalysisRun                                                | JSON/Markdown/PDF export           |
| **WebhookDelivery**    | —                                                          | Webhook idempotency                |

### Veri Yaşam Döngüsü

- **Kalıcı:** User, Workspace, Repository, AnalysisRun, ScoreCard, Finding, ReportExport
- **Geçici:** Redis job state; WebhookDelivery (log amaçlı)
- **JobExecution:** Analiz run’a bağlı; silinmez, audit için kalır

---

## 7. Skorlama ve Analiz Mantığı

### README Analizi (analyzer)

- `ScoringContext` ile başlık, kelime sayısı, badge, code block tespiti
- `SectionCoverage`: title, project_purpose, installation, usage, config, contribution, license, troubleshooting, badges, architecture
- Alt skorlar: clarity, onboarding, usage_examples, contribution_guidance, maintenance_signals
- `_compute_overall`: Ağırlıklı ortalama (section %25, clarity %15, onboarding %25, usage %15, contribution %10, maintenance %10)
- **Deterministik:** Evet; aynı girdi → aynı skor
- **Confidence:** `_compute_confidence` — kelime sayısına göre 0.3–1.0

### Structure Analizi (analyzer)

- `_score_structure`: src, tests, docs varlığı
- `_score_organization`: root file sayısı, config
- `_score_test_presence`, `_score_config_hygiene`, `_score_maintainability`, `_score_technical_debt`
- `_detect_patterns`: has_src_directory, has_tests, has_contributing, duplicate_config vb.
- **Deterministik:** Evet

### Worker Tarafı Aggregation (shared)

- `aggregateScores(readme, structure)` — worker bu fonksiyonu kullanıyor
- docsScore, maintainabilityScore, deliveryReadinessScore, collaborationScore, riskScore hesaplanıyor
- `issuePrHealth` sabit 0 (Issue/PR analizi yok)

### Findings Üretimi

- README ve structure analyzer’dan gelen findings birleştirilir
- Severity: INFO, WARNING, CRITICAL
- Category: readme, structure

### Güçlü / Geliştirilecek Noktalar

| Güçlü                    | Geliştirilecek                         |
| ------------------------ | -------------------------------------- |
| Deterministik skorlama   | issuePrHealth implementasyonu          |
| Şeffaf kural seti        | Ağırlıklar konfigüre edilebilir olmalı |
| Confidence skoru         | AI-assisted scoring (planlanan)        |
| Test coverage (analyzer) | API/worker için skorlama testleri      |

---

## 8. Güvenlik İncelemesi

### Auth Mimarisi

- **Mevcut:** `X-User-Id` header veya `DEV_USER_ID` env; `AuthService.resolveUserId`
- **Eksik:** JWT, OAuth, session tabanlı production auth

### RBAC / Roller

- WorkspaceMember: OWNER, ADMIN, MEMBER, VIEWER
- `getMyWorkspaceRole`, `AnalysisRunAccessGuard`, `ExportAccessGuard` mevcut
- AnalysisController (readme, structure, trigger, score) **guard kullanmıyor**

### GitHub App

- `GITHUB_APP_PRIVATE_KEY` env; `\n` escape ile parse
- Webhook: `validateSignature(payload, x-hub-signature-256)` — **doğrulama var**

### Env ve Secret Yönetimi

- Config schema ile doğrulama
- Production’da DATABASE_URL zorunlu
- Private key env’de; secret manager entegrasyonu yok

### Rate Limiting

- NestJS Throttler modülü mevcut; endpoint bazlı yapılandırma kontrol edilmeli

### Tenant / Workspace İzolasyonu

- `repositories.service.findAll` workspaceIds ile filtreleme yapıyor
- Boş workspaceIds ile **tüm repolar** dönebiliyor — risk

### Input Validation

- class-validator DTO’lar
- Prisma ile type-safe sorgular

### Log Sanitization

- `createLogger` — `redact` fonksiyonu ile hassas anahtarlar `[REDACTED]`

### Eksik Güvenlik Katmanları

1. **AnalysisController** — AuthGuard
2. **POST /exports/:id/process** — API key veya internal-only
3. **Analyzer** — Auth, rate limiting
4. **CORS** — Production’da sıkı yapılandırma
5. **repositories.findAll** — Boş workspaceIds davranışı gözden geçirilmeli

---

## 9. Docker, Çalıştırma ve Dağıtım

### Dockerfile’lar

- `apps/api`, `apps/worker`, `apps/web`, `apps/analyzer` — her biri multi-stage
- API: migration deploy + node dist/main
- Web: `NEXT_PUBLIC_API_URL` build arg

### docker-compose

- postgres, redis → api, analyzer → worker, web
- Healthcheck: postgres, redis
- Volume: repq1_postgres_data, repq1_redis_data

### Local Development

- `make docker-up` veya `docker compose up -d`
- `pnpm dev` — tüm servisler paralel
- Seed: `pnpm db:seed` veya `docker compose exec api ... npx prisma db seed`

### Prod Hazırlığı

- Migration otomatik (API CMD)
- Secret yönetimi, CORS, auth eksik
- CI/CD: `.github/workflows/ci.yml` mevcut

---

## 10. Gözlemlenen Sorunlar ve Teknik Borç

| Kategori       | Sorun                                                                   |
| -------------- | ----------------------------------------------------------------------- |
| **Mimari**     | Worker kendi PrismaClient; API ile paylaşılmıyor                        |
| **Auth**       | Production auth yok; X-User-Id spoof edilebilir                         |
| **Endpoint**   | AnalysisController, exports/process korumasız                           |
| **Analyzer**   | /analyze/score mock; API kullanıyor, worker kullanmıyor                 |
| **Veri**       | repositories.findAll boş workspaceIds → tüm repolar                     |
| **Test**       | Web, API, worker test yok; shared ve analyzer’da var                    |
| **Naming**     | AnalysisStatus (QUEUED/SYNCING) vs dokümandaki PENDING/RUNNING          |
| **Kod**        | packages/shared scores interface’leri analyzer tarafından kullanılmıyor |
| **Export**     | PDF placeholder; gerçek PDF üretimi yok                                 |
| **Ölçeklenme** | Analyzer stateless; worker horizontal scale için uygun                  |

---

## 11. Güçlü Yanlar

- Modüler, net servis sınırları
- Deterministik, şeffaf skorlama
- Webhook signature doğrulaması
- Prisma ile tutarlı veri modeli
- Docker Compose ile tam stack
- Dokümantasyon ve CI mevcut
- Landing ve dashboard UI ürün kalitesinde

---

## 12. Release Readiness Değerlendirmesi

| Seviye               | Açıklama                                 |
| -------------------- | ---------------------------------------- |
| Demo                 | ✅ Çalışır demo mevcut                   |
| Alpha                | ✅ Çekirdek akışlar çalışıyor            |
| Beta                 | ⚠️ Auth, test, güvenlik eksik            |
| Internal tool        | ✅ Uygun                                 |
| Early release        | ⚠️ Dikkatli; auth ve guard’lar eklenmeli |
| Production candidate | ❌ Eksikler var                          |
| Public launch        | ❌ Önce production auth, test, güvenlik  |

**Puan:** Alpha / erken beta. Internal veya güvenilir early adopter kullanımı için uygun; genel production için yeterli değil.

---

## 13. Öncelikli İyileştirme Planı

### P0 (Kritik)

1. AnalysisController’a AuthGuard ekleme
2. POST /exports/:id/process için API key veya internal-only koruma
3. Production auth (JWT/OAuth) tasarımı ve implementasyonu
4. repositories.findAll boş workspaceIds davranışının düzeltilmesi

### P1 (Önemli)

1. API ve worker için unit/integration testler
2. Analyzer rate limiting
3. CORS production yapılandırması
4. PDF export gerçek implementasyonu veya placeholder kaldırma

### P2 (Polish)

1. Worker’da shared Prisma modülü kullanımı
2. issuePrHealth implementasyonu
3. /analyze/score mock’un kaldırılması veya gerçek mantık
4. Dokümantasyon–kod senkronizasyonu

### P3 (İleri)

1. AI-assisted scoring
2. Özelleştirilebilir skor ağırlıkları
3. Multi-tenant izolasyon iyileştirmeleri

---

## 14. Sonuç

**Teknik Karar:** Repq1, sağlam bir temel üzerine kurulmuş; çekirdek analiz ve raporlama akışları çalışıyor. Production’a geçiş için auth, güvenlik ve test alanlarında iyileştirme gerekiyor.

**Ürün Potansiyeli:** Mühendislik ekipleri ve açık kaynak projeleri için değerli bir araç olabilir; modüler yapı genişlemeye uygun.

**Yönetici Özeti:** Repq1, GitHub depolarının otomatik analizi için alpha/beta seviyesinde bir platformdur. Temel özellikler hazır; production kullanımı için kimlik doğrulama, endpoint koruması ve test artırımı önceliklendirilmelidir.
