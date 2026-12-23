import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [slug, version] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug ?? "") || !/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(version ?? ""))
	throw new Error("Usage: npm run version:plugin -- <slug> <exact-semver>");
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = path.join(root, "packages", slug);
for (const file of ["package.json", "plugin.json"]) {
	const target = path.join(dir, file);
	const value = JSON.parse(fs.readFileSync(target, "utf8"));
	value.version = version;
	fs.writeFileSync(target, `${JSON.stringify(value, null, "\t")}\n`);
}
console.log(
	`${slug}: both versions set to ${version}. Update CHANGELOG.md, run npm install --package-lock-only --ignore-scripts, then checks/tests.`,
);
