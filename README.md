# EmbodiedHub

**Open platform for sharing robot learning datasets and building the foundation for Robot Foundation Models.**

[Live Demo](https://embodiedhub.vercel.app)

---

## Motivation

Research labs generate vast amounts of robot demonstration data, but most of it is discarded after papers are published. Meanwhile, training Robot Foundation Models requires large-scale, diverse datasets that no single lab can produce alone.

EmbodiedHub solves this by creating a community-driven marketplace where labs share their robot data, earn tokens, and collectively contribute to the next generation of Robot Foundation Models — inspired by Open X-Embodiment (OXE), but built for the community.

---

## Features

- **Dataset Marketplace** — Browse, search, and filter robot datasets by robot type and task
- **Upload & Share** — Upload dataset metadata with standardized fields (robot type, task, format, episode count)
- **Token Economy** — Earn tokens by uploading datasets and receiving downloads. Spend tokens to access others' data
- **Quality Tiers** — Bronze / Silver / Gold tier system based on dataset quality and community validation
- **Dashboard** — Track your token balance, uploaded datasets, and transaction history

---

## Token Economy

| Action | Tokens |
|--------|--------|
| Sign up | +100 (free) |
| Upload dataset | +50 |
| Your dataset gets downloaded | +5 |
| Download a dataset | -10 |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Next.js Server Actions |
| Database & Auth | Supabase (PostgreSQL) |
| Deployment | Vercel |

---

## Dataset Quality Tiers

- **Bronze** — Passes automated checks (min. 10 episodes, required metadata)
- **Silver** — Community validated (50+ downloads, avg rating 3.5+)
- **Gold** — Expert verified, suitable for Foundation Model training

---

## Roadmap

- [ ] Actual file upload & download (AWS S3 / GCS integration)
- [ ] Data format validation (RLDS, HDF5, LeRobot)
- [ ] Automated quality scoring (action space coverage, completeness)
- [ ] Community ratings & reviews
- [ ] Lab/organization accounts
- [ ] Foundation Model training pipeline integration
- [ ] Token purchase system

---

## Local Development

```bash
# Clone the repo
git clone https://github.com/notice-ring/embodiedhub.git
cd embodiedhub

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your Supabase URL and anon key

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Database Schema

```
profiles       — User profiles with token balance
datasets       — Dataset metadata (robot type, task, episodes, size, format)
transactions   — Token transaction history (upload rewards, download costs)
```