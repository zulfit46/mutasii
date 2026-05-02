#!/bin/bash
cd /home/z/my-project
while true; do
    echo "Starting Next.js server..."
    bun run dev
    echo "Server crashed, restarting in 3 seconds..."
    sleep 3
done
