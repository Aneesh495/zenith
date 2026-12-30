import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import {chromium} from "playwright";
const base=process.argv[2]||"http://127.0.0.1:8037/";
const data=JSON.parse(fs.readFileSync("build-sequence/cases.json"));
assert.equal(data.rows.length,19);
assert.equal(data.source,fs.readFileSync("examples/fibonacci.wat","utf8"));
assert.equal(crypto.createHash("sha256").update(data.source).digest("hex"),data.sourceSha256);
let a=0,b=1;for(let i=0;i<19;i++){assert.deepEqual(data.rows[i],{n:i,recursive:a,iterative:a});[a,b]=[b,a+b]}
const browser=await chromium.launch({headless:true});
for(const viewport of [{width:1280,height:800},{width:360,height:780}]){
 const page=await browser.newPage({viewport});const errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto(base);
 await page.getByText("n = 10 · native VM receipt",{exact:true}).waitFor();assert.deepEqual(await (await page.request.get(new URL("cases.json",base).href)).json(),data);
 assert.equal(await page.locator("#rows tr").count(),19);
 for(let i=0;i<19;i++){assert.deepEqual(await page.locator("#rows tr").nth(i).locator("td").allTextContents(),[i,data.rows[i].recursive,data.rows[i].iterative].map(String));}
 for(const i of [0,1,9,18]){await page.locator("#n").fill(String(i));await page.getByText(`n = ${i} · native VM receipt`,{exact:true}).waitFor();assert.equal(await page.locator("#rec").textContent(),String(data.rows[i].recursive));assert.equal(await page.locator("#iter").textContent(),String(data.rows[i].iterative));assert.equal(await page.locator("#rows tr[aria-current=true] td").first().textContent(),String(i));}
 assert.equal(await page.locator("#plot rect").count(),19);await page.getByRole("button",{name:"Reset"}).click();await page.getByText("n = 10 · native VM receipt",{exact:true}).waitFor();
 await page.getByText("Original validated program",{exact:true}).click();assert.equal(await page.locator("#source").textContent(),data.source);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.close();
}
await browser.close();console.log("38 original native VM results independently checked, exact source, full table, slider, reset, and responsive browser verified.");
