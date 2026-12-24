#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

function usage() {
  console.log(`Usage: node glob-match.js <pattern> [path1 path2 ...]

Match file paths (args or stdin) against a glob pattern (*, **, ?).`);
}

function globToRegex(glob) {
  let re = "^";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === "*") {
      if (glob[i + 1] === "*") {
        re += ".*";
        i++;
      } else {
        re += "[^/]*";
      }
    } else if (ch === "?") {
      re += "[^/]";
    } else if (".+^${}()|[]\\".includes(ch)) {
      re += "\\" + ch;
    } else {
      re += ch;
    }
  }
  return new RegExp(re + "$");
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h") || args.length === 0) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

const regex = globToRegex(args[0]);
const inputs = args.length > 1
  ? args.slice(1)
  : fs.readFileSync(0, "utf8").split(/\r?\n/).filter(Boolean);

let matched = 0;
for (const p of inputs) {
  if (regex.test(p)) {
    console.log(p);
    matched++;
  }
}
process.exit(matched > 0 ? 0 : 1);
