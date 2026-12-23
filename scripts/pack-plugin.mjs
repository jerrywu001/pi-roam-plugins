import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const slug = process.argv[2];
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug ?? "")) throw new Error("Usage: npm run pack:plugin -- <slug>");
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = path.join(root, "packages", slug);
const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(dir, "plugin.json"), "utf8"));
assert.equal(pkg.version, manifest.version);
assert.equal(pkg.license, "MIT");
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, "Run through npm run pack:plugin");
const args = ["pack", "--workspace", `packages/${slug}`, "--ignore-scripts", "--json"];
const inspect = JSON.parse(
	execFileSync(process.execPath, [npmCli, ...args, "--dry-run"], { cwd: root, encoding: "utf8" }),
)[0];
for (const { path: file } of inspect.files) {
	assert.ok(!/(^|\/)(node_modules|test|tests|\.git|\.agent-work)(\/|$)/.test(file), `Unsafe package entry: ${file}`);
	assert.ok(!/(^|\/)\.env(?:\.|$)|\.npmrc$|\.log$/i.test(file), `Unexpected private entry: ${file}`);
	assert.ok(
		!/\.(?:png|jpe?g|mp4)$/i.test(file) || file.startsWith("assets/"),
		`Media must be explicitly placed in assets/: ${file}`,
	);
}
for (const required of ["plugin.json", "plugin.ts", "README.md", "LICENSE"])
	assert.ok(
		inspect.files.some((file) => file.path === required),
		`Missing ${required}`,
	);
fs.mkdirSync(path.join(root, "artifacts"), { recursive: true });
const packed = JSON.parse(
	execFileSync(process.execPath, [npmCli, ...args, "--pack-destination", "artifacts"], {
		cwd: root,
		encoding: "utf8",
	}),
)[0];
console.log(`Safe source package: artifacts/${packed.filename} (${packed.files.length} files). Not published to npm.`);
