# WaferKings - Hostinger Deployment Guide

## Quick Deployment (5 Steps)

### Step 1: Build the Deployment Package

On your computer, run:
```bash
build_hostinger.bat
```

This creates a `hostinger_deploy_[timestamp]` folder that's **ready to upload** - no manual file renaming needed!

### Step 2: Upload to Hostinger

1. Zip the `hostinger_deploy_[timestamp]` folder
2. Log into Hostinger hPanel
3. Go to **Files** → **File Manager**
4. Navigate to `public_html/puregrains/`
5. Delete any existing files
6. Upload the ZIP file
7. Right-click → **Extract**

You should now have a structure like this:
```
hostinger_deploy_20260204_124609/
├── .htaccess        ← Handles all routing & static files
├── index.php        ← Laravel entry point
├── install.php      ← Web installer
├── README.md
├── app/             ← React frontend
│   ├── assets/      ← JS/CSS files
│   ├── images/      ← Product images
│   └── index.html   ← Fixed asset paths
└── core/            ← Laravel backend
    ├── .env         ← Update DB credentials here
    ├── app/
    ├── vendor/
    └── ...
    
```

### Step 3: Configure Database

1. Go to **Databases** → **MySQL Databases**
2. Create a new database (note the full name like `u123456_puregrains`)
3. Create a user with password
4. Edit `.env` in File Manager:
   ```
   DB_DATABASE=u123456_puregrains
   DB_USERNAME=u123456_puregrains_user
   DB_PASSWORD=your_password_here
   ```
### Step 4: Run the Installer and Setup

Run installer: https://puregrains.animazon.in/install.php?key=puregrains2024

Click: Fix Permissions → Migrate → Seed Admin → Optimize

Delete install.php when done