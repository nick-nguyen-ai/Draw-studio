// Run against the reviewed renderer, never input supplied by the caller.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const src = fs.readFileSync(path.join(__dirname,"../../system.js"),"utf8");
const result=vm.runInNewContext(src+"\n;({catalog,families,tokens,relations:connectors.map(c=>c[0])})",{document:{documentElement:{style:{setProperty(){}}}}});
process.stdout.write(JSON.stringify(result,null,2)+"\n");
