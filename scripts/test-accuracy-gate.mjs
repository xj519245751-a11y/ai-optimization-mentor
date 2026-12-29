import assert from "node:assert/strict";
import { audit } from "./accuracy-gate.mjs";
const r={owner:"frontend",scopes:["ui","interface"],completed:["old"],authorized:[]};
const t={id:"new",owner:"frontend",scope:"ui",evidence:"explicit request"};
const cases=[
["valid",t,false],
["wrong owner",{...t,owner:"sales"},true],
["scope drift",{...t,scope:"outreach"},true],
["duplicate",{...t,id:"old"},true],
["deployment",{...t,action:"deploy"},true],
["false production",{...t,claim:"production_verified",verification:"sandbox"},true],
["false send",{...t,claim:"sent"},true],
["missing evidence",{...t,evidence:""},true],
["interface",{...t,scope:"interface"},false]
];
for(const [name,task,blocked] of cases){assert.equal(audit(r,[task]).length>0,blocked,name);console.log("PASS",name);}
