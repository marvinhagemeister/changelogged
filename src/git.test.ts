import { strict as t } from "assert";
import { parseCommit, parseRepo } from "./git";

describe("git", () => {
  describe("parseRepo", () => {
    it("accepts GitHub HTTPS remotes with or without .git", () => {
      t.equal(parseRepo("https://github.com/a-b/c.d_e.git"), "a-b/c.d_e");
      t.equal(parseRepo("https://github.com/a-b/c.d_e/"), "a-b/c.d_e");
      t.equal(parseRepo("https://github.com/a-b/c.d_e"), "a-b/c.d_e");
    });

    it("still accepts SSH remotes", () => {
      t.equal(parseRepo("git@github.com:owner/repo.git"), "owner/repo");
    });

    it("ignores other hosts and extra URL segments", () => {
      t.equal(parseRepo("https://example.org/owner/repo.git"), null);
      t.equal(parseRepo("https://github.com/owner/repo/issues"), null);
    });
  });

  describe("parseCommit", () => {
    it("should parse git commit log", () => {
      const raw = `b166426ce3ab6f62260532542af447b9975ee1aa 1553973965 pr fixes
      `;
      t.deepEqual(parseCommit(raw), {
        number: null,
        message: "pr fixes",
        time: "1553973965",
        hash: "b166426ce3ab6f62260532542af447b9975ee1aa"
      });
    });

    it("should parse mentioned GitHub number", () => {
      const raw = `abcde 1321 Chore/dx use cb use memo (#1499)`;
      t.deepEqual(parseCommit(raw), {
        number: 1499,
        message: "Chore/dx use cb use memo (#1499)",
        time: "1321",
        hash: "abcde"
      });
    });
  });
});
