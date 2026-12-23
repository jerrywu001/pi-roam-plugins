import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [slug, title = slug, description = "A Pi Roam plugin."] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug ?? "") || slug.length > 64)
	throw new Error("Usage: npm run plugin:new -- <kebab-slug> [title] [description]");
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = path.join(root, "packages", slug);
if (fs.existsSync(dir)) throw new Error("Package already exists; nothing overwritten.");
const base = JSON.parse(fs.readFileSync(path.join(root, "packages/conversation-nav/package.json"), "utf8"));
const pkg = {
	...base,
	name: `@jerrywu001/pi-roam-${slug}`,
	description,
	keywords: ["pi-roam-plugin", "pi-roam", slug],
	version: "0.1.0",
	repository: { ...base.repository, directory: `packages/${slug}` },
	homepage: `https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/${slug}`,
};
fs.mkdirSync(path.join(dir, "test"), { recursive: true });
const json = (value) => `${JSON.stringify(value, null, "\t")}\n`;
const write = (file, text) => fs.writeFileSync(path.join(dir, file), text);
write("package.json", json(pkg));
write(
	"plugin.json",
	json({
		$schema: "https://pi.dev/schemas/pi-roam-plugin.schema.json",
		name: `wuchao.${slug}`,
		version: "0.1.0",
		title,
		description,
		default: "off",
	}),
);
write(
	"plugin.ts",
	`import { plugin } from "@earendil-works/pi-roam/v1";\nexport const ownPlugin = plugin(${JSON.stringify(`wuchao.${slug}`)});\n`,
);
write(
	"web.tsx",
	'import { defineFacet } from "@earendil-works/pi-roam/v1";\n// Add public UI extension contributions here; do not patch the host.\nexport default defineFacet((_host, _self) => {});\n',
);
write(
	"README.md",
	`# ${title}\n\n${description}\n\nDevelopment scaffold: disabled by default. Add functionality and tests before release.\n`,
);
write("CHANGELOG.md", "# Changelog\n\n## [0.1.0]\n\n- Initial development scaffold; not published.\n");
write("LICENSE", fs.readFileSync(path.join(root, "LICENSE"), "utf8"));
for (const file of ["biome.json", "tsconfig.json"])
	write(file, fs.readFileSync(path.join(root, "packages/conversation-nav", file), "utf8"));
write(
	"test/manifest.test.ts",
	'import assert from "node:assert/strict";\nimport { readFileSync } from "node:fs";\nimport { test } from "node:test";\ntest("manifest and package versions agree", () => {\nconst read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));\nassert.equal(read("../plugin.json").version, read("../package.json").version);\n});\n'.replace(
		"read = file",
		"read = (file: string)",
	),
);
console.log(
	`Created packages/${slug}; not installed into your running Pi. Run npm install --ignore-scripts, npm run format, npm run check, npm test.`,
);
