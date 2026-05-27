# Amanah Care Connect — Backend

Spring Boot 3.3 / Java 21 / PostgreSQL backend for the Amanah Care Connect
PFE project. Mirrors 1:1 the REST surface called from the frontend service
layer (`src/services/*.service.ts`).

## Run locally

```bash
# 1. Create the database
createdb amanah

# 2. Provide secrets
export DB_USER=amanah DB_PASSWORD=amanah
export JWT_SECRET=$(openssl rand -hex 32)

# 3. Boot
./mvnw spring-boot:run
```

The API listens on `http://localhost:8080/api`.

## Frontend ↔ backend toggle

In `frontend/.env.local`:

```
VITE_API_URL=http://localhost:8080/api
VITE_USE_MOCK_API=false
```

## Package layout

```
ma.amanah.care
├── AmanahCareConnectApplication.java
├── config/        — SecurityConfig, JwtConfig, WebConfig
├── controller/    — REST endpoints (mapped 1:1 to frontend services)
├── dto/           — request/response records
├── entity/        — JPA entities (UML-aligned)
├── repository/    — Spring Data JPA
├── service/       — business logic interfaces (+ impls)
└── security/      — JWT filter, UserDetailsService
```

## Entities & relationships

| Entity         | Notes                                                              |
|----------------|--------------------------------------------------------------------|
| `User`         | Base account: id, name, email, passwordHash, role, suspended       |
| `Aidant`       | `@OneToOne @MapsId` on `User`. statutValidation, noteMoyenne, docs |
| `Beneficiaire` | `@OneToOne @MapsId` on `User`. notesMedicales, profileType         |
| `Famille`      | `@OneToOne @MapsId` on `User`. relation, beneficiaire (FK)         |
| `Demande`      | createdBy → User, aidant → Aidant, status, schedule, price         |
| `Intervention` | `@OneToOne` Demande, startedAt/endedAt, report                     |
| `Avis`         | aidant + author + note 1..5 → recomputes Aidant.noteMoyenne        |
| `Document`     | owner → User, type (CIN/DIPLOME), url, uploadedAt                  |
| `Notification` | recipient → User, type, title, message, read, link                 |

## REST endpoints (called by the frontend)

```
POST   /auth/signup
POST   /auth/login
POST   /auth/logout
GET    /auth/me

GET    /aidants?all=true|false
GET    /aidants/{id}
PATCH  /aidants/{id}
POST   /aidants/{id}/validate     [ADMIN]
POST   /aidants/{id}/reject       [ADMIN]
POST   /aidants/{id}/suspend      [ADMIN]

GET    /demandes
POST   /demandes
POST   /demandes/{id}/accept | refuse | complete | cancel
PATCH  /demandes/{id}/status

POST   /avis
GET    /avis/aidant/{id}

POST   /documents/upload
GET    /documents/user/{userId}

GET    /notifications
POST   /notifications/{id}/read
```

## TODO before production

- Implement service classes (interfaces are stubbed).
- Add JWT filter under `security/` (config has a TODO marker).
- Wire BCryptPasswordEncoder in `AuthServiceImpl#signup`.
- Add Flyway/Liquibase migrations (or remove `ddl-auto=update`).
- Configure S3 / MinIO for `DocumentService.store`.
