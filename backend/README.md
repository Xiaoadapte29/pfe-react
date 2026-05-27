# Spring Boot REST API suggested backend architecture

This document outlines the Spring Boot backend REST API configuration to match the Amanah platform.

## Maven Dependency configuration (pom.xml)
Ensure the following starters are configured inside your `pom.xml`:
- `spring-boot-starter-web`: Exposes REST endpoints.
- `spring-boot-starter-data-jpa`: Connection and ORM layer.
- `mysql-connector-j`: MySQL JDBC driver.
- `spring-boot-starter-security`: Secures endpoints and manages roles.
- `jjwt-api` / `jjwt-impl`: JWT token creation and parsing.
- `lombok`: Boilerplate reduction.

---

## Directory Packages layout
```
src/main/java/ma/amanah/care/
  ├── config/             # Spring Security, CORS, JWT authentication filters
  ├── controller/         # REST APIs mapping endpoints
  ├── model/              # JPA Database entity models
  ├── repository/         # Spring Data JPA repositories interfacing with SQL
  ├── service/            # Business validation logic, notification triggers
  └── dto/                # Request & Response Data Transfer Objects
```

---

## Controllers & Endpoint Definitions

### 1. Authentication Controller (`AuthController`)
Matches credentials and issues JWT tokens based on roles.
- **POST** `/api/auth/register` : User sign-up (accepts name, email, password, role, profile details).
- **POST** `/api/auth/login` : Authenticates user, signs JWT with claims: `{ role: USER_ROLE, sub: email }`.

### 2. Aidant Controller (`AidantController`)
- **GET** `/api/aidants` : Search directory (paged, filterable by specialty or city).
- **GET** `/api/aidants/{id}` : Public profile details with specialties list.
- **PUT** `/api/aidants/{id}/availability` : Caregiver saves available dates.
- **PUT** `/api/aidants/demandes/{id}/status` : Accept/refuse request (`ACCEPTE`, `REFUSE`, `TERMINE`).

### 3. Document Controller (`DocumentController`)
- **POST** `/api/aidants/{id}/documents` : Caregiver uploads diploma/CIN PDF. Status starts as `EN_ATTENTE`.

### 4. Admin Controller (`AdminController`)
- **GET** `/api/admin/documents/pending` : List verification requests.
- **PUT** `/api/admin/documents/{id}/verify` : Admin validation (`VALIDE` / `REJETE` with reason).
- **PUT** `/api/admin/users/{id}/suspend` : Suspend or lock fraudulent accounts.
- **GET** `/api/admin/statistics` : Aggregates platform statistics for dashboard graphs.

### 5. Avis Controller (`AvisController`)
- **POST** `/api/avis` : Post a rating review.
- **DELETE** `/api/admin/avis/{id}` : Moderate or delete reviews.

---

## Core JPA Entity Schemas (Java Example)

### User Entity
```java
@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    private String phone;
    private String address;
    private String avatar;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role; // ADMIN, AIDANT, FAMILLE, BENEFICIAIRE
}
```

### Aidant Entity
```java
@Entity
@Table(name = "aidants")
@Data
public class Aidant {
    @Id
    private String id;
    
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    private String bio;
    private int hourlyRate;
    private int experienceYears;
    private boolean isVerified;
    private double rating;
    private int reviewsCount;
    private String city;
}
```
