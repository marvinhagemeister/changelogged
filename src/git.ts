import { exec } from "./util";

export function parseRepo(remote: string) {
  const https = /^https:\/\/github\.com\/([a-z0-9-]+\/[a-z0-9_.-]+?)(?:\.git)?\/?$/i;
  const ssh = /:([a-z0-9-]+\/[a-z0-9_.-]+)\.git$/i;
  const match = https.exec(remote) || ssh.exec(remote);
  return match ? match[1] : null;
}

export function getRepo() {
  try {
    return parseRepo(exec("git config --get remote.origin.url"));
  } catch (err) {
    throw new Error("No valid GitHub remote found");
  }
}

const reg = /^([a-z0-9]+)\s(\d+)\s(.*)/;
const prReg = /(?:Merge pull request #(\d+)|\(#(\d+)\)\s*$)/g;

export function parseCommit(input: string) {
  reg.lastIndex = 0;
  prReg.lastIndex = 0;

  const m = reg.exec(input);
  if (!m) return null;
  const m2 = prReg.exec(m[3]);

  return {
    hash: m[1],
    time: m[2],
    message: m[3],
    number: m2 ? parseInt(m2[1] || m2[2], 10) : null
  };
}

export function parseCommits(range: string) {
  const commits = exec(`git log --format="%H %ct %s" ${range}`)
    .split("\n")
    .map(parseCommit)
    .filter(Boolean);

  return {
    start: commits.length ? commits[0]!.time : 0,
    prs: commits.filter(x => x!.number !== null).map(x => x!.number)
  };
}
