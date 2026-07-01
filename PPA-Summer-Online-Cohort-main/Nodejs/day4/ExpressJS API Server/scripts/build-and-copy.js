const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DEFAULT_FRONTEND_DIR = process.env.FRONTEND_DIR || "d:/CHROME DOWNLOADS/PPA-Summer-Online-Cohort-main (1)/Frontend-v1-PPA-Cohort-Shopping-App-main (1)/Frontend-v1-PPA-Cohort-Shopping-App-main";

function rimraf(targetPath) {
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isSymbolicLink()) {
      const link = fs.readlinkSync(srcPath);
      fs.symlinkSync(link, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

(function main() {
  const frontendDir = DEFAULT_FRONTEND_DIR;
  const backendPublicDir = path.join(__dirname, '..', 'public');

  console.log(`[builder] Using frontend at: ${frontendDir}`);
  if (!fs.existsSync(frontendDir)) {
    console.error('[builder] Frontend directory not found. Set FRONTEND_DIR env var to your frontend path.');
    process.exit(1);
  }

  console.log('[builder] Installing frontend deps...');
  execSync('npm install', { cwd: frontendDir, stdio: 'inherit' });

  console.log('[builder] Building frontend...');
  execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

  const distDir = path.join(frontendDir, 'dist');
  if (!fs.existsSync(distDir)) {
    console.error('[builder] Frontend dist/ not found after build.');
    process.exit(1);
  }

  console.log('[builder] Refreshing backend public/ folder...');
  rimraf(backendPublicDir);
  fs.mkdirSync(backendPublicDir, { recursive: true });

  console.log('[builder] Copying frontend dist -> backend public ...');
  copyDir(distDir, backendPublicDir);

  console.log('[builder] Done.');
})();
