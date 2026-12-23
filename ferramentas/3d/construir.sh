#!/bin/sh
cd "$(dirname "$0")"
# junta a cena e o Three.js num arquivo só, com o que é usado
npx esbuild web/$1.js --bundle --minify --format=iife --global-name=$2 --target=es2020 --legal-comments=none --outfile=$3 2>&1 | tail -3; gzip -c $3 | wc -c
