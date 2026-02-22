# Hostinger Deployment (V3 - Split Structure)

## Structure
This build uses a split structure for better security and compatibility:
- `core/`: Laravel backend (hidden from public)
- `app/`: React frontend
- `index.php`: Entry point

## Deployment

1. **Zip 
2. **Database**: Create MySQL DB in Hostinger
3. **Config**: Edit `core/.env` with DB credentials
4. **Install**: Run `https://puregrains.animazon.in/install.php?key=puregrains2024`
5. **Steps in Installer**:
   - Fix Permissions
   - Migrate Database
   - Seed Admin
   - Optimize
   - Fix Storage

6. **Cleanup**: Delete `install.php` when done.
