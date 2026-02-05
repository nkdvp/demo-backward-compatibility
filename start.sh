#!/bin/bash

# Start 1-api-versioning
cd 1-api-versioning/backend
npm run dev &
cd ../frontend
yarn dev &

# Start 2-feature-flag
cd ../../2-feature-flag/backend
npm run dev &
cd ../frontend
yarn dev &

# Start 3-forward-recovery
cd ../../3-forward-recovery/backend
npm run dev &
cd ../frontend
yarn dev &

cd ../..

trap "killall node; exit" INT
wait