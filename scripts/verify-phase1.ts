const result = Bun.spawnSync(["bun", "run", "check:workspaces"], {
  cwd: import.meta.dir + "/..",
  stdout: "inherit",
  stderr: "inherit",
});

if (result.exitCode !== 0) {
  process.exit(result.exitCode);
}

process.stdout.write("Phase 1 foundation verification passed\n");
