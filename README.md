# Online Job Portal with Skill-Based Matching

Full-stack project with React + Tailwind frontend and Node.js + Express + MySQL backend.

## Project Structure

- `backend/` - Express REST API, mysql2 connection pool, service/controller architecture
- `frontend/` - React app with Tailwind styling, role-based dashboards, match score UI

## Backend Features

- Auth:
  - `POST /auth/signup`
  - `POST /auth/login`
- Candidate:
  - `GET /candidate/:id`
  - `POST /candidate/skills`
  - `GET /candidate/jobs`
  - `POST /apply`
- Recruiter:
  - `POST /job`
  - `GET /job/:id/applicants`
- Match Score:
  - `GET /job/:jobId/match-scores`

## Match Score Formula

Dynamic SQL score calculation (not stored permanently):

1. Normalized Score
- `SUM((proficiency_level / 10) * importance_weight)`

2. Match Percentage
- `(matched_skills / total_required_skills) * 100`

3. Final Score
- `final_score = (normalized_score * 0.7) + (match_percentage * 0.3)`

Only matching candidate skills with job-required skills are considered.

## Backend Setup

1. Create env file:
- Copy `backend/.env.example` to `backend/.env`
- Set your MySQL values and JWT secret

2. Install dependencies:
```powershell
npm.cmd --prefix .\backend install
```

3. Run backend:
```powershell
npm.cmd --prefix .\backend run dev
```

Backend base URL: `http://localhost:5000`

## Frontend Setup

1. Create env file:
- Copy `frontend/.env.example` to `frontend/.env`

2. Install dependencies:
```powershell
npm.cmd --prefix .\frontend install
```

3. Run frontend:
```powershell
npm.cmd --prefix .\frontend run dev
```

Frontend URL: `http://localhost:5173`

## Sample Postman Requests

### Signup (Candidate)
`POST /auth/signup`
```json
{
  "email": "candidate1@example.com",
  "password": "Password123",
  "role": "candidate",
  "full_name": "Anita Sharma",
  "experience_years": 3,
  "education": "B.Tech CSE"
}
```

### Signup (Recruiter)
`POST /auth/signup`
```json
{
  "email": "recruiter1@example.com",
  "password": "Password123",
  "role": "recruiter",
  "company_id": 1
}
```

### Login
`POST /auth/login`
```json
{
  "email": "candidate1@example.com",
  "password": "Password123"
}
```

### Add or Update Candidate Skill
`POST /candidate/skills`
Headers: `Authorization: Bearer <token>`
```json
{
  "candidate_id": 1,
  "skill_id": 2,
  "proficiency_level": 8
}
```

### List Jobs with Filters
`GET /candidate/jobs?experience=2&company=Tech&skill=React&candidate_id=1`
Headers: `Authorization: Bearer <token>`

### Apply for Job
`POST /apply`
Headers: `Authorization: Bearer <token>`
```json
{
  "candidate_id": 1,
  "job_id": 4,
  "status": "pending"
}
```

### Post Job (Recruiter)
`POST /job`
Headers: `Authorization: Bearer <token>`
```json
{
  "recruiter_id": 1,
  "job_title": "Frontend Developer",
  "min_experience": 2,
  "job_description": "Build responsive interfaces using React.",
  "required_skills": [
    { "skill_id": 2, "importance_weight": 5 },
    { "skill_id": 4, "importance_weight": 4 }
  ]
}
```

### View Applicants
`GET /job/4/applicants`
Headers: `Authorization: Bearer <token>`

### Match Scores (Ranked)
`GET /job/4/match-scores`
Headers: `Authorization: Bearer <token>`

## Notes

- Ensure your existing MySQL schema matches the table names and columns used in this project.
- For recruiter signup, `company_id` must already exist in `company` table.
- For job posting and candidate skills, `skill_id` values must exist in `skill` table.
