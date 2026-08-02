import { describe, expect, test } from "bun:test";

describe("repository foundation", () => {
  test("validates every required Phase 1 workspace and environment contract", () => {
    const result = Bun.spawnSync(["bun", "run", "check:workspaces"], {
      cwd: import.meta.dir + "/../..",
      stdout: "pipe",
      stderr: "pipe",
    });

    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toContain("Astrogeek workspace foundation is valid");
  });

  test("does not claim the standard PostgreSQL host port by default", () => {
    const result = Bun.spawnSync(
      ["docker", "compose", "-f", "infra/docker-compose.yml", "config", "--format", "json"],
      {
        cwd: import.meta.dir + "/../..",
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    expect(result.exitCode).toBe(0);

    const config = JSON.parse(result.stdout.toString()) as {
      services: { postgres: { ports: Array<{ published: string; target: number }> } };
    };
    const postgresPort = config.services.postgres.ports[0];

    expect(postgresPort?.target).toBe(5432);
    expect(postgresPort?.published).not.toBe("5432");
  });
});
