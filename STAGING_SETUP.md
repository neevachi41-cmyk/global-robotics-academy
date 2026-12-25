# Staging Site & Safe Deployment Guide

This repository uses a dedicated **`staging`** branch so every change can be tested on a live preview URL before reaching production users on **`master`**.

## 1. How It Works
- **`staging` branch** → Automatically builds & deploys a **Vercel Preview / Staging URL** (never touches live production users).
- **`master` branch** → Production website (`global-robotics-academy-frontend.vercel.app`).
- **GitHub Actions (`.github/workflows/ci-staging.yml`)** → Automatically runs backend syntax verification and frontend production builds on every push or pull request to `staging` or `master`.

## 2. Recommended Workflow
1. Switch to `staging`, make changes, and push:
   ```bash
   git checkout staging
   git push upstream staging
   ```
2. Open the Vercel Preview URL for the `staging` branch (visible in your Vercel dashboard or GitHub PR checks) and verify all features.
3. Point Staging to a separate Railway Staging backend + MongoDB database (`VITE_API_URL` scoped to **Preview** environment in Vercel) so test data never touches production records.
4. Once verified, merge `staging` into `master` to deploy to live users:
   ```bash
   git checkout master
   git merge staging
   git push upstream master
   ```
