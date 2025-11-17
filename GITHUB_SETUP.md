# 📦 Publishing to GitHub - Step by Step Guide

## Prerequisites

1. **Git installed** - Download from https://git-scm.com/
2. **GitHub account** - Sign up at https://github.com/

## 🚀 Step-by-Step Instructions

### Step 1: Initialize Git Repository

Open your terminal in the `checkers-game` folder and run:

```bash
cd checkers-game
git init
```

### Step 2: Add All Files

```bash
git add .
```

### Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: Checkers game with AI opponent"
```

### Step 4: Create GitHub Repository

1. Go to https://github.com/
2. Click the **"+"** icon in the top right
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `checkers-game` (or your preferred name)
   - **Description**: "A modern checkers game with AI opponent built with React and TypeScript"
   - **Visibility**: Select **Public**
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

### Step 5: Connect Local Repository to GitHub

GitHub will show you commands. Use these (replace `yourusername` with your GitHub username):

```bash
git remote add origin https://github.com/yourusername/checkers-game.git
git branch -M main
git push -u origin main
```

### Step 6: Verify Upload

1. Refresh your GitHub repository page
2. You should see all your files uploaded!

## 🎉 Your Repository is Now Public!

Your repository URL will be:
```
https://github.com/yourusername/checkers-game
```

## 📝 Next Steps

### Add Repository Topics

On your GitHub repository page:
1. Click the ⚙️ gear icon next to "About"
2. Add topics: `checkers`, `game`, `react`, `typescript`, `ai`, `minimax`, `vite`
3. Save changes

### Enable GitHub Pages (Optional)

To host your game for free:

1. Go to repository **Settings**
2. Scroll to **Pages** section
3. Under "Source", select **GitHub Actions**
4. Create a new file `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm install
        
      - name: Build
        run: npm run build
        
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

5. Commit and push this file
6. Your game will be live at: `https://yourusername.github.io/checkers-game/`

## 🔄 Making Updates

After making changes to your code:

```bash
# Stage changes
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## 🌟 Promote Your Repository

### Add a README Badge

Add this to the top of your README.md:

```markdown
![GitHub stars](https://img.shields.io/github/stars/yourusername/checkers-game?style=social)
![GitHub forks](https://img.shields.io/github/forks/yourusername/checkers-game?style=social)
```

### Share Your Project

- Post on Reddit (r/reactjs, r/typescript, r/webdev)
- Share on Twitter/X with hashtags: #ReactJS #TypeScript #GameDev
- Submit to sites like Product Hunt
- Add to your portfolio

## 🐛 Troubleshooting

### Authentication Issues

If you get authentication errors, you may need to:

1. **Use Personal Access Token** instead of password:
   - Go to GitHub Settings → Developer settings → Personal access tokens
   - Generate new token (classic)
   - Select scopes: `repo`
   - Use token as password when pushing

2. **Or use SSH** instead of HTTPS:
   ```bash
   git remote set-url origin git@github.com:yourusername/checkers-game.git
   ```

### Large Files

If you get errors about large files:
```bash
# Remove node_modules if accidentally added
git rm -r --cached node_modules
git commit -m "Remove node_modules"
git push
```

## 📞 Need Help?

- GitHub Docs: https://docs.github.com/
- Git Docs: https://git-scm.com/doc
- Create an issue in your repository for community help

---

Good luck with your open source project! 🚀
