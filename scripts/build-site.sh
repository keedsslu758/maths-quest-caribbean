#!/usr/bin/env bash
# Copy only the files the website needs into dist/ (used by Cloudflare Pages).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/validation
cp ./*.html ./*.js ./*.css "caribbean map.jpg" dist/
cp -R assets data ec sets dist/
cp validation/arcade-validator.js dist/validation/
echo "Built $(find dist -type f | wc -l) files into dist/"
