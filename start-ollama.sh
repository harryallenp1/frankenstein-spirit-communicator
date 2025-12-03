#!/bin/bash

echo "🦙 Checking Ollama..."

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama is not installed!"
    echo ""
    echo "📥 Install Ollama:"
    echo "   macOS/Linux: curl https://ollama.ai/install.sh | sh"
    echo "   Or visit: https://ollama.ai"
    exit 1
fi

# Check if Ollama is already running
if curl -s http://localhost:11434/api/tags &> /dev/null; then
    echo "✅ Ollama is already running!"
else
    echo "🚀 Starting Ollama..."
    ollama serve &
    sleep 2
    echo "✅ Ollama started!"
fi

# Check if llama2 model is available
echo ""
echo "🔍 Checking for models..."
if ollama list | grep -q "llama2"; then
    echo "✅ llama2 model found!"
else
    echo "📥 Downloading llama2 model (this may take a few minutes)..."
    ollama pull llama2
    echo "✅ llama2 model ready!"
fi

echo ""
echo "🎃 Ollama is ready for the Frankenstein Spirit Communicator!"
echo "   Running at: http://localhost:11434"
