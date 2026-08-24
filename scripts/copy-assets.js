// tsc only emits compiled .js/.d.ts files, so icons and node.json metadata
// need to be copied into dist/ separately as part of the build.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const assetExtensions = ['.svg', '.json'];

function copyAssets(srcDir, destDir) {
	for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
		const srcPath = path.join(srcDir, entry.name);
		const destPath = path.join(destDir, entry.name);

		if (entry.isDirectory()) {
			copyAssets(srcPath, destPath);
			continue;
		}

		if (assetExtensions.includes(path.extname(entry.name))) {
			fs.mkdirSync(path.dirname(destPath), { recursive: true });
			fs.copyFileSync(srcPath, destPath);
		}
	}
}

for (const dir of ['nodes', 'credentials']) {
	const srcDir = path.join(root, dir);
	if (fs.existsSync(srcDir)) {
		copyAssets(srcDir, path.join(root, 'dist', dir));
	}
}
