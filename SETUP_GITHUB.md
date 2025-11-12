# Setting Up GitHub Repository

Your project is ready to be pushed to GitHub! Follow these steps:

## Step 1: Create the Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `MacSweeper`
3. Description: `Full-featured Minesweeper game for Mac and Linux built with Electron`
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 2: Connect and Push

After creating the repository, run these commands:

```bash
# Add the remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/MacSweeper.git

# Push to GitHub
git push -u origin main
```

If you get an authentication error, you may need to:
- Use a Personal Access Token instead of password
- Or set up SSH keys

## Alternative: Using GitHub CLI

If you have GitHub CLI installed:

```bash
gh repo create MacSweeper --public --source=. --remote=origin --push
```

## Update package.json

After pushing, update the repository URL in `package.json` to match your GitHub username.

