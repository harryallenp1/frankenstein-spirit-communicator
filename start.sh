#!/bin/bash

echo "👻 Starting Frankenstein Spirit Communicator..."
echo ""

# Start Ollama
./start-ollama.sh

echo ""
echo "🌐 Starting Next.js development server..."
npm run dev
