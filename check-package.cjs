const assert = require("node:assert/strict");
const fs = require("node:fs");
const asar = require("@electron/asar");
const { build, version } = require("./package.json");

const output = "dist/win-unpacked";
const archive = `${output}/resources/app.asar`;
const runtime = fs.readdirSync("node_modules/electron/dist", { recursive: true })
  .map(name => name.replaceAll("\\", "/"))
  .filter(name => !["electron.exe", "LICENSE", "version", "resources/default_app.asar"].includes(name));
runtime.push("TranslateEase.exe", "LICENSE.electron.txt", "resources/app.asar");
const packaged = fs.readdirSync(output, { recursive: true });
assert.deepEqual(packaged.map(name => name.replaceAll("\\", "/")).sort(), runtime.sort());

const files = asar.listPackage(archive)
  .map(name => name.slice(1))
  .filter(name => !asar.statFile(archive, name).files);
const expected = ["package.json", ...fs.globSync(build.files)];
assert.deepEqual(files.sort(), expected.sort());

for (const file of files) {
  const bytes = asar.extractFile(archive, file);
  if (file !== "package.json") {
    assert.ok(bytes.equals(fs.readFileSync(file)), `Stale package entry: ${file}`);
  }
  if (file.startsWith("fontawesome-") || !/\.(js|css|html|json)$/.test(file)) continue;
  const text = bytes.toString("utf8");
  assert.ok(!/<footer\b|(?:mailto|tel):|https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text),
    `Unexpected contact details or external link in ${file}`);
  if (file === "package.json") assert.equal(JSON.parse(text).version, version);
}
console.log(`Verified ${files.length} packaged files for TranslateEase ${version}`);
