#!/bin/sh
# The deploy job (.do/app.yaml, jobs: migrate), run before each new version takes over. A failure stops the deploy.
# 1. brings the database up to date
# 2. the first time only, copies the website's people, articles and memberships into it (scripts/content-seed.ts)
set -e
node_modules/.bin/prisma migrate deploy
node_modules/.bin/tsx scripts/content-seed.ts --once
