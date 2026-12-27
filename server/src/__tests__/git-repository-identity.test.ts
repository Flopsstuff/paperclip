import { describe, expect, it } from "vitest";
import { gitRepositoryIdentity, isSameGitRepository } from "../services/git-repository-identity.js";

describe("git repository identity", () => {
  it.each([
    "https://github.com/Flopsstuff/paperclip.git",
    "https://github.com/Flopsstuff/paperclip",
    "https://github.com/Flopsstuff/paperclip/",
    "https://user:secret@GITHUB.com/Flopsstuff/paperclip.git",
    "http://github.com/Flopsstuff/paperclip.git",
    "ssh://git@github.com/Flopsstuff/paperclip.git",
    "ssh://git@github.com:22/Flopsstuff/paperclip.git",
    "git://github.com/Flopsstuff/paperclip.git",
    "git@github.com:Flopsstuff/paperclip.git",
    "github.com:Flopsstuff/paperclip",
    "  git@github.com:Flopsstuff/paperclip.git/  ",
  ])("normalizes %s", url => {
    expect(gitRepositoryIdentity(url)).toBe("github.com/Flopsstuff/paperclip");
  });

  it.each([
    "/home/flop/projects/paperclip",
    "./paperclip",
    "file:///home/flop/projects/paperclip.git",
    "C:\\repos\\paperclip",
    "C:/repos/paperclip",
    "https://github.com/",
    "",
  ])("does not treat %j as a network remote", url => {
    expect(gitRepositoryIdentity(url)).toBeNull();
  });

  it("matches the same repository across transports", () => {
    expect(isSameGitRepository("git@github.com:Flopsstuff/paperclip.git", "https://github.com/Flopsstuff/paperclip.git")).toBe(true);
  });

  it.each([
    ["git@github.com:other/paperclip.git", "https://github.com/Flopsstuff/paperclip.git"],
    ["git@github.com:Flopsstuff/cotel.git", "https://github.com/Flopsstuff/paperclip.git"],
    ["git@gitlab.com:Flopsstuff/paperclip.git", "https://github.com/Flopsstuff/paperclip.git"],
    ["https://github.com/Flopsstuff/group/paperclip.git", "https://github.com/Flopsstuff/paperclip.git"],
  ])("keeps %s distinct from %s", (left, right) => {
    expect(isSameGitRepository(left, right)).toBe(false);
  });

  it("compares unparseable addresses exactly", () => {
    expect(isSameGitRepository("/srv/repo", "/srv/repo")).toBe(true);
    expect(isSameGitRepository("/srv/repo", "/srv/repo.git")).toBe(false);
    expect(isSameGitRepository("/srv/repo", "https://github.com/srv/repo.git")).toBe(false);
  });

  it("never matches a missing or empty address", () => {
    expect(isSameGitRepository(null, "https://github.com/a/b.git")).toBe(false);
    expect(isSameGitRepository("", "")).toBe(false);
    expect(isSameGitRepository(undefined, undefined)).toBe(false);
  });
});
