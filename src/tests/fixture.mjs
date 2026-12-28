// Isolated, loopback-only copy. Never load project env files or connect to Neon.
import { cpSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
const root = ".ui-tests";
mkdirSync(root, { recursive: true });
for (const path of [
  "src",
  "tsconfig.json",
  "package.json",
  "postcss.config.mjs",
  "next.config.ts",
])
  cpSync(path, root + "/" + path, {
    recursive: true,
    filter: (p) => !p.endsWith("tests"),
  });
writeFileSync(
  root + "/src/lib/auth.ts",
  `
import {cookies} from "next/headers"
export function getAuth(){return {async getSession(){
const id=(await cookies()).get("fixture")?.value
return {data:id?{user:{id,name:"Demo",email:"demo@example.test"}}:null}
}}}
`,
);
writeFileSync(
  root + "/src/lib/workspace.ts",
  `
"use server"
import {cookies} from "next/headers"
import {demo} from "@/constants/demo"
export async function loadWorkspace(){
const jar=await cookies()
const mode=jar.get("fixture")?.value
const saved=jar.get("saved")?.value
return {reminderStatus:"",owner:"demo",email:"demo@example.test",...(saved?JSON.parse(saved):{version:mode==="new"?0:1,profile:{...JSON.parse(jar.get("portfolio")?.value??"{}"),name:"Demo",currency:mode==="new"?"NGN":"USD",budget:mode==="new"?0:200},plans:mode==="demo"?demo(new Date()):[]})}
}
export async function storeWorkspace(owner:string,version:number,data:object){
const jar=await cookies()
jar.set("saved",JSON.stringify({...data,version:version+1}))
return version+1
}
`,
);
spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    root,
    "-H",
    "127.0.0.1",
    "-p",
    "4312",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: "",
      NEON_AUTH_BASE_URL: "",
      NEON_AUTH_COOKIE_SECRET: "",
    },
  },
).on("exit", (code) => process.exit(code ?? 1));
