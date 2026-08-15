import { describe, test, expect } from "bun:test";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "fs";
import { join } from "path";

const PROJECT_ROOT = join(import.meta.dir, "..");
const FIXTURES_DIR = join(import.meta.dir, "fixtures");
const RULES_DIR = join(PROJECT_ROOT, "rules");
const BIOME_BIN = join(
	PROJECT_ROOT,
	"node_modules",
	".bin",
	process.platform === "win32" ? "biome.cmd" : "biome",
);

const TMP_DIR = join(PROJECT_ROOT, ".tmp-tests");

interface Diagnostic {
	severity: string;
	message: string;
	category: string;
	location: {
		path: string;
		start: { line: number; column: number };
		end: { line: number; column: number };
	};
}

interface LintResult {
	diagnostics: Diagnostic[];
}

function parseLintJson(stdout: string, stderr: string): LintResult {
	const combined = `${stdout}\n${stderr}`;
	const jsonLine = combined.split("\n").find((l) => l.trim().startsWith("{"));
	if (!jsonLine) return { diagnostics: [] };
	const sanitized = jsonLine.replace(/\\(?!["\\/bfnrtu])/g, "\\\\");
	try {
		return JSON.parse(sanitized) as LintResult;
	} catch {
		return { diagnostics: [] };
	}
}

function pluginDiagnostics(diagnostics: Diagnostic[]): Diagnostic[] {
	return diagnostics.filter((d) => d.category === "plugin" || d.category?.startsWith("plugin/"));
}

function writeIsolatedConfig(ruleName: string): string {
	mkdirSync(TMP_DIR, { recursive: true });
	const dir = join(TMP_DIR, ruleName);
	mkdirSync(dir, { recursive: true });
	const configPath = join(dir, "biome.json");
	const pluginPath = join(RULES_DIR, `${ruleName}.grit`);
	writeFileSync(
		configPath,
		JSON.stringify(
			{
				$schema: "https://biomejs.dev/schemas/2.5.8/schema.json",
				linter: { enabled: true, rules: { recommended: false } },
				plugins: [pluginPath],
			},
			null,
			2,
		),
	);
	return configPath;
}

function lintFile(configPath: string, filePath: string): Diagnostic[] {
	const result = Bun.spawnSync(
		[
			BIOME_BIN,
			"lint",
			"--reporter=json",
			"--max-diagnostics=none",
			"--config-path",
			configPath,
			filePath,
		],
		{ cwd: PROJECT_ROOT },
	);
	return pluginDiagnostics(
		parseLintJson(result.stdout.toString(), result.stderr.toString()).diagnostics,
	);
}

const ruleFiles = readdirSync(RULES_DIR)
	.filter((f) => f.endsWith(".grit"))
	.map((f) => f.replace(/\.grit$/, ""))
	.sort();

describe("every shipped rule compiles", () => {
	const probe = join(TMP_DIR, "probe.ts");
	mkdirSync(TMP_DIR, { recursive: true });
	writeFileSync(probe, "export {};\n");

	for (const ruleName of ruleFiles) {
		test(ruleName, () => {
			const configPath = writeIsolatedConfig(ruleName);
			const result = Bun.spawnSync(
				[
					BIOME_BIN,
					"lint",
					"--reporter=json",
					"--config-path",
					configPath,
					probe,
				],
				{ cwd: PROJECT_ROOT },
			);
			const err = result.stderr.toString();
			expect(err).not.toContain("Failed to compile");
		});
	}
});

describe("invalid fixtures trigger plugin diagnostics", () => {
	for (const ruleName of ruleFiles) {
		const invalidPath = join(FIXTURES_DIR, ruleName, "invalid.ts");
		if (!existsSync(invalidPath)) {
			test.skip(`${ruleName} (no invalid fixture)`, () => {});
			continue;
		}

		test(ruleName, () => {
			const configPath = writeIsolatedConfig(ruleName);
			const diagnostics = lintFile(configPath, invalidPath);
			expect(diagnostics.length).toBeGreaterThan(0);
		});
	}
});

describe("valid fixtures produce no plugin diagnostics", () => {
	for (const ruleName of ruleFiles) {
		const validPath = join(FIXTURES_DIR, ruleName, "valid.ts");
		if (!existsSync(validPath)) {
			test.skip(`${ruleName} (no valid fixture)`, () => {});
			continue;
		}

		test(ruleName, () => {
			const configPath = writeIsolatedConfig(ruleName);
			const diagnostics = lintFile(configPath, validPath);
			expect(diagnostics).toEqual([]);
		});
	}
});

describe("recommended biome.json lists every shipped rule", () => {
	test("plugins match rules/*.grit", async () => {
		const config = JSON.parse(await Bun.file(join(PROJECT_ROOT, "biome.json")).text()) as {
			plugins: Array<string>;
		};
		const listed = config.plugins
			.map((p) => p.replace("./rules/", "").replace(/\.grit$/, ""))
			.sort();
		expect(listed).toEqual(ruleFiles);
	});
});

describe("safe/unsafe fixes match expected output", () => {
	for (const ruleName of ruleFiles) {
		const invalidPath = join(FIXTURES_DIR, ruleName, "invalid.ts");
		const expectedPath = join(FIXTURES_DIR, ruleName, "invalid.fixed.ts");
		if (!existsSync(invalidPath) || !existsSync(expectedPath)) {
			continue;
		}

		test(ruleName, async () => {
			const configPath = writeIsolatedConfig(ruleName);
			const workDir = join(TMP_DIR, `${ruleName}-write`);
			mkdirSync(workDir, { recursive: true });
			const workFile = join(workDir, "invalid.ts");
			writeFileSync(workFile, await Bun.file(invalidPath).text());
			Bun.spawnSync(
				[
					BIOME_BIN,
					"lint",
					"--write",
					"--unsafe",
					"--config-path",
					configPath,
					workFile,
				],
				{ cwd: PROJECT_ROOT },
			);
			const actual = (await Bun.file(workFile).text()).replace(/\r\n/g, "\n");
			const expected = (await Bun.file(expectedPath).text()).replace(/\r\n/g, "\n");
			expect(actual).toBe(expected);
		});
	}
});
