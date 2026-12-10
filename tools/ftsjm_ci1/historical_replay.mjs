import {readFileSync,writeFileSync} from "node:fs";
import {aggregate} from "./shadow.mjs";
const report=JSON.parse(readFileSync(process.argv[2],"utf8"));
if(report.mode!=="HISTORICAL_ADVISORY_REPLAY"||report.replays.length!==2)throw Error("missing replay set");
const rows=report.replays.map(r=>aggregate(r.required,r.receipts,r.observed,r.context));
if(rows.some(r=>r.status!=="TECHNICALLY_READY"||r.accepted!==false||r.authority!=="NONE"))throw Error("historical replay not ready");
writeFileSync(process.argv[3],JSON.stringify({mode:"HISTORICAL_SCOPE_ONLY",rows,activation:"NOT_PERFORMED"},null,2)+"\n");
console.log("CI1_HISTORICAL_REPLAY",JSON.stringify(rows));
