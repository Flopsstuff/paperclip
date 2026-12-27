const NETWORK_PROTOCOLS = new Set(["http:", "https:", "ssh:", "git:", "git+ssh:", "ssh+git:"]);

/** Host + path of a network Git remote, or null when the address is not one (local paths, file URLs). */
export function gitRepositoryIdentity(remoteUrl: string): string | null {
  const trimmed = remoteUrl.trim();
  let host: string;
  let repositoryPath: string;
  const scp = trimmed.includes("://") ? null : /^(?:[^@/\s]+@)?([^:/\s]{2,}):([^\s]+)$/.exec(trimmed);
  if (scp) {
    host = scp[1]!;
    repositoryPath = scp[2]!;
  } else {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return null;
    }
    if (!NETWORK_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) return null;
    host = parsed.hostname;
    repositoryPath = parsed.pathname;
  }
  const normalizedPath = repositoryPath.replace(/^\/+/, "").replace(/\/+$/, "").replace(/\.git$/i, "");
  if (!normalizedPath || normalizedPath.split("/").some(segment => !segment || segment === "." || segment === "..")) return null;
  return `${host.toLowerCase()}/${normalizedPath}`;
}

/**
 * Whether two remote addresses name the same repository, regardless of transport
 * (HTTPS, ssh://, scp-style), userinfo, trailing `.git`/slash and host case.
 * Addresses that are not network remotes are compared exactly.
 */
export function isSameGitRepository(left: string | null | undefined, right: string | null | undefined): boolean {
  if (left == null || right == null) return false;
  const a = left.trim();
  const b = right.trim();
  if (a === b) return a.length > 0;
  const leftIdentity = gitRepositoryIdentity(a);
  const rightIdentity = gitRepositoryIdentity(b);
  return leftIdentity !== null && leftIdentity === rightIdentity;
}
