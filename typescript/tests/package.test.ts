import { describe, expect, it } from "vitest";

import { VERSION } from "../src/index";
import packageJson from "../package.json";

describe("dayte package", () => {
  it("exposes a VERSION that matches package.json", () => {
    expect(VERSION).toBe(packageJson.version);
  });
});
