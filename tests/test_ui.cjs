'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),parts=[...html.matchAll(/<script(?: id="core")?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
class Element{constructor(id){this.id=id;this.value='';this.innerHTML='';this.textContent='';this.listeners={};this.dataset={};this.files=[];this.style={}}addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}async event(type){for(const fn of this.listeners[type]||[])await fn({target:this})}append(){}remove(){}click(){}}
let els=new Map(),storage=new Map();const document={getElementById(id){if(!els.has(id))els.set(id,new Element(id));return els.get(id)},querySelectorAll(){return []},documentElement:{},body:{append(){}},createElement(tag){return new Element(tag)}};
const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};let printed=false;
let download;
const ctx={document,localStorage,console,confirm:()=>true,prompt:()=>'Manual Test',window:{print(){printed=true}},navigator:{clipboard:{async writeText(){}}},Blob,URL:{createObjectURL(blob){download=blob;return 'blob:test'},revokeObjectURL(){}},setTimeout,Date,Math,Number,String,Set,JSON,Error};
vm.runInNewContext(parts[0],ctx);vm.runInNewContext(parts[1],ctx);const $=id=>document.getElementById(id),project=()=>JSON.parse(storage.get('membrane-gas-support-v1'));
(async()=>{assert.equal(project().selected,'Synthetic Case');assert.equal($('resultTag').textContent,'READY FOR REVIEW');assert.notEqual($('permA').textContent,'—');assert.equal($('cut').textContent,'—');assert.match($('compareStatus').textContent,/Conditions match/);assert.match($('vizFlow').innerHTML,/<svg/);assert.match($('vizComposition').innerHTML,/<svg/);assert.match($('vizPressure').innerHTML,/<svg/);assert.match($('vizPerformance').innerHTML,/<svg/);assert.match($('vizSensitivity').innerHTML,/<svg/);
$('vizOffset').value='10';await $('vizOffset').event('input');assert.equal($('offsetValue').textContent,'+10%');assert.match($('vizSensitivity').innerHTML,/Selected/);
$('field_permeate_water_kpa').value='';await $('field_permeate_water_kpa').event('input');assert.equal($('resultTag').textContent,'ON HOLD');assert.match($('validation').textContent,/Permeate water/);assert.match($('vizPressure').innerHTML,/Complete valid inputs/);assert.equal($('export_pressure').disabled,true);assert.match($('vizFlow').innerHTML,/<svg/);
$('field_permeate_water_kpa').value='3.1';await $('field_permeate_water_kpa').event('input');let fixture=fs.readFileSync('examples/synthetic-cases.csv','utf8');$('csvFile').files=[{size:Buffer.byteLength(fixture),text:async()=>fixture}];await $('csvFile').event('change');assert.equal(project().runs.length,4);assert.equal(project().selected,'Synthetic-CSV-Case');assert.match($('message').textContent,/Imported 2/);
$('ref').value='Synthetic-CSV-Reference';await $('ref').event('change');assert.match($('compareStatus').textContent,/Conditions match/);assert.notEqual($('sel').textContent,'—');
$('rhTemp').value='25';await $('rhTemp').event('input');$('rhPercent').value='95';await $('rhPercent').event('input');assert.match($('rhResult').textContent,/3.00841/);
let backup=JSON.stringify(project());$('run').value='Synthetic Case';await $('run').event('change');$('projectFile').files=[{size:Buffer.byteLength(backup),text:async()=>backup}];await $('projectFile').event('change');assert.equal(project().selected,'Synthetic-CSV-Case');assert.match($('message').textContent,/restored/);
let before=JSON.stringify(project());$('csvFile').files=[{size:5,text:async()=>fixture}];await $('csvFile').event('change');assert.match($('message').textContent,/already exists/);assert.equal(JSON.stringify(project()),before);
$('language').event('click');assert.match($('compareStatus').textContent,/条件匹配/);assert.match($('issue').value,/模拟案例/);$('print').event('click');assert.equal(printed,true);assert.match($('printReport').textContent,/膜与气体分离技术支持报告/);assert.match($('printReport').textContent,/有吹扫气时不计算/);assert.match($('printReport').textContent,/Synthetic-CSV-Case/);

// Export an example and re-import it. It must remain synthetic.
await $('template').event('click');
const sample=await download.text();
$('csvFile').files=[{size:download.size,text:async()=>sample}];
await $('csvFile').event('change');
assert.equal(project().runs.at(-1).origin,'synthetic');
assert.match($('origin').textContent,/模拟测试记录/);
$('field_mode').value='no_sweep';
await $('field_mode').event('change');
assert.equal($('cut').textContent,'—');
assert.match($('validation').textContent,/清空吹扫气流量/);

const published=fs.readFileSync('examples/literature-cases.csv','utf8');
$('csvFile').files=[{size:Buffer.byteLength(published),text:async()=>published}];
await $('csvFile').event('change');
assert.match($('origin').textContent,/文献示例/);
assert.match($('compareStatus').textContent,/组内比较/);
assert.equal($('permA').textContent,'—');
assert.equal($('export_performance').disabled,true);
await $('export_flow').event('click');
assert.match(await download.text(),/文献示例/);
await $('backup').event('click');
$('projectFile').files=[download];
await $('loadDemo').event('click');
await $('projectFile').event('change');
assert.equal(project().runs.at(-1).origin,'literature');
await $('language').event('click');
await $('print').event('click');
assert.match($('printReport').textContent,/Fig7-PRISM \(literature example\)/);
assert.match($('printReport').textContent,/Effective area/);

// A CSV that would exceed JSON restore's project limit must be rejected atomically.
const prev=JSON.stringify(project());
const big=[fixture.split('\n')[0],...Array.from({length:9999},(_,i)=>fixture.split('\n')[1].replace('Synthetic-CSV-Case','x'+i))].join('\n');
$('csvFile').files=[{size:Buffer.byteLength(big),text:async()=>big}];
await $('csvFile').event('change');
assert.match($('message').textContent,/10,000/);
assert.equal(JSON.stringify(project()),prev);
// CSV and JSON limits differ because restoring includes field names for each run.
const largeBackup={...project(),issue:'x'.repeat(5*1024*1024)};
$('projectFile').files=[new Blob([JSON.stringify(largeBackup)])];
await $('projectFile').event('change');
assert.equal(project().issue.length,5*1024*1024);
$('projectFile').files=[{size:16*1024*1024+1}];
await $('projectFile').event('change');
assert.match($('message').textContent,/16 MiB/);
assert.equal(project().issue.length,5*1024*1024);
await $('loadDemo').event('click');
await $('newRun').event('click');
assert.equal(project().selected,'Manual Test');
assert.equal(project().runs.at(-1).origin,'manual');
assert.equal($('resultTag').textContent,'ON HOLD');
console.log('UI-flow tests passed: humid sweep input, CSV import, comparison, language and report.');})().catch(e=>{console.error(e);process.exit(1)});
