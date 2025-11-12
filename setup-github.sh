#!/bin/bash

# MacSweeper - GitHub Repository Setup Script
# This script helps you set up the GitHub repository

echo "🚀 MacSweeper GitHub Setup"
echo "=========================="
echo ""

# Check if GitHub CLI is installed
if command -v gh &> /dev/null; then
    echo "✓ GitHub CLI found"
    echo ""
    echo "Creating repository 'MacSweeper' on GitHub..."
    gh repo create MacSweeper --public --source=. --remote=origin --push
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Repository created and code pushed successfully!"
        echo "🌐 View your repository at: https://github.com/$(gh api user --jq .login)/MacSweeper"
        exit 0
    else
        echo "❌ Failed to create repository with GitHub CLI"
        echo ""
    fi
else
    echo "ℹ️  GitHub CLI not found"
    echo ""
fi

# Fallback to manual instructions
echo "Please follow these steps:"
echo ""
echo "1. Create a new repository on GitHub:"
echo "   https://github.com/new"
echo "   Name: MacSweeper"
echo "   Description: Full-featured Minesweeper game for Mac and Linux built with Electron"
echo "   (Do NOT initialize with README, .gitignore, or license)"
echo ""
echo "2. After creating, run these commands:"
echo ""
read -p "Enter your GitHub username: " username
echo ""
echo "   git remote add origin https://github.com/${username}/MacSweeper.git"
echo "   git push -u origin main"
echo ""
read -p "Press Enter to add the remote now, or Ctrl+C to cancel... "
git remote add origin https://github.com/${username}/MacSweeper.git
echo ""
echo "✅ Remote added!"
echo ""
echo "Now push your code with:"
echo "   git push -u origin main"
echo ""

