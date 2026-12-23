import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const names = new Set();
let count = 0;
for (const entry of fs.readdirSync(path.join(root, "packages"), { withFileTypes: true })) {
	if (!entry.isDirectory()) continue;
	const dir = path.join(root, "packages", entry.name);
	const manifest = JSON.parse(fs.readFileSync(path.join(dir, "plugin.json"), "utf8"));
	const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
	assert.match(manifest.name, /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/);
	assert.ok(!manifest.name.startsWith("pi.") && !manifest.name.startsWith("earendil."));
	assert.ok(!names.has(manifest.name), `Duplicate identity: ${manifest.name}`);
	names.add(manifest.name);
	assert.equal(manifest.version, pkg.version, `${entry.name}: version mismatch`);
	assert.equal(pkg.type, "module");
	assert.equal(pkg.license, "MIT");
	assert.ok(pkg.keywords?.includes("pi-roam-plugin"));
	assert.ok(pkg.peerDependencies?.["@earendil-works/pi-roam"]);
	assert.ok(pkg.devDependencies?.["@earendil-works/pi-roam"]);
	for (const name of Object.keys(pkg.dependencies ?? {})) {
		assert.ok(
			!["@earendil-works/pi-roam", "react", "react-dom"].includes(name) &&
				!name.startsWith("@earendil-works/elanor"),
			`Host package must not be bundled: ${name}`,
		);
	}
	for (const file of ["plugin.ts", "README.md", "CHANGELOG.md", "LICENSE", "tsconfig.json", "biome.json"])
		assert.ok(fs.existsSync(path.join(dir, file)), `${entry.name}: missing ${file}`);
	const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
	assert.match(readme, /^# .+/);
	assert.ok(!JSON.stringify(pkg).includes("file:"), "Local file: dependency cannot be published");
	count++;
}
assert.ok(count > 0);
console.log(`Validated ${count} independent Pi Roam plugin package(s).`);
