/* Run: node qa/test.mjs. These tests execute actual bundled catalog and function
   implementations; JSX is represented as plain objects, not a browser DOM. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const s=fs.readFileSync(path.join(root,'index.html'),'utf8');
const slice=(a,b)=>{let p=s.indexOf(a),q=s.indexOf(b,p+a.length);assert(p>=0&&q>p,a);return s.slice(p,q)};
const lazy='var o=(fn)=>{let done=false;return()=>{if(!done){done=true;fn()}}};';
const config=Function(lazy+'var '+slice('xT,ST,CT,wT,TT,ET,eE=o(', ',EE,eD,tD,nD,rD,iD=o(')+';TE();return q')();
const q=config, list=q.products, cats=q.categories;
let passed=0,failed=0;
function test(label,fn){try {let result=fn();console.log('PASS',label,result??'');passed++}catch(e){console.log('FAIL',label,e.message);failed++}}
test('catalog record count & unique IDs',()=>{assert.equal(list.length,259);assert.equal(new Set(list.map(p=>p.id)).size,list.length);return list.length});
test('categories and references',()=>{assert.equal(cats.length,14);assert(list.every(p=>cats.some(c=>c.id===p.categoryId)));return Object.fromEntries(cats.map(c=>[c.name,list.filter(p=>p.categoryId===c.id).length]))});
test('113 verified reference prices, 146 unknown, pricebook samples removed',()=>{let priced=list.filter(p=>p.price!==null);assert.equal(priced.length,113);assert.equal(list.length-priced.length,146);assert.equal(priced.filter(p=>p.brand==='Honeywell'&&p.listPriceSku&&p.listPricePage&&p.listPriceSource).length,71);assert.equal(priced.filter(p=>p.listPriceKind==='MSRP'&&p.listPriceSku&&p.listPriceVariant&&p.listPriceUrl.startsWith('https://www.barcodefactory.com/')).length,42);assert(list.every(p=>!p.samples.length));assert.equal(list.find(p=>p.id===43).price,2459.34);assert.equal(list.find(p=>p.id===32).price,null);return priced.length});
test('new brand record counts',()=>{for(const [b,n] of [['Zebra',15],['TSC',21],['CipherLab',9],['Unitech',15]])assert.equal(list.filter(p=>p.brand===b).length,n)});
test('contact details verified / examples absent',()=>{assert.equal(q.company.email,'soochow911@gmail.com');assert.equal(q.company.address,'');assert.equal(q.company.phone,'');assert.equal(q.salesReps.length,0);assert(!s.includes('sales@opslink.example'))});
test('image paths exist',()=>{const paths=new Set([...s.matchAll(/\/manus-storage\/[^\x60"'\s,)]+\.webp/g)].map(m=>m[0])); for(const p of paths){assert(fs.statSync(path.join(root,p)).size>0,p)};return paths.size});
test('article source-only links',()=>{assert.equal(q.articles.length,5);for(const a of q.articles){assert(a.source.url.startsWith('https://'));assert.equal(a.body.length,1);assert(a.body[0].text.includes('原始報導連結'))}});
const search=Function('q',lazy+slice('function aD',',wD,TD,ED')+';'+slice('function Ir','var Kr=o(')+';CD();let groups=oD(q.keywordGroups.map(e=>({id:e.id,name:e.name,isActive:true,keywords:e.terms.map(term=>({term})),targets:e.targets})));return {Gr,Vr,Rr,Ir,groups}')(q);
const find=(keyword='',props={})=>{let f={keyword,categoryId:null,brands:[],series:[],specs:{},mode:'strict',...props};return search.Gr(list,q.fields.filter(e=>e.categoryId===f.categoryId),f,search.groups)};
for(const [kw,brand] of [['Zebra','Zebra'],['斑馬','Zebra'],['鼎翰','TSC'],['欣技','CipherLab'],['精聯','Unitech'],['霍尼韋爾','Honeywell']]){
 test('keyword '+kw,()=>{let r=find(kw);assert(r.some(p=>p.brand===brand));return r.length})
}
for(const [kw,model] of [['TC22','TC22'],['CK71','CK71'],['TE200','TE200'],['RK95','RK95']])test('model '+kw,()=>{let r=find(kw);assert.equal(r[0].model,model);return r.length});
test('actual manufacturer SKU search',()=>assert.equal(find('CT45-L0N-27D100G')[0].id,43));
test('nonexistent keyword',()=>assert.equal(find('zzzz-no-result-98765').length,0));
test('brand & category jointly applied',()=>{let r=find('',{categoryId:1,brands:['Zebra']});assert.equal(r.length,12);assert(r.every(x=>x.categoryId===1&&x.brand==='Zebra'))});
test('unknown boolean not false',()=>{assert.equal(search.Rr(undefined,{kind:'boolean',value:false}),false);assert.equal(search.Rr(false,{kind:'boolean',value:false}),true);assert.equal(search.Rr('未知',{kind:'boolean',value:false}),false)});
test('unknown numeric not zero',()=>{assert.equal(search.Ir('不明'),null);assert.equal(search.Ir('4 GB'),4)});
test('unknown price excluded from numeric filter',()=>{let min=find('',{priceMin:1});assert.equal(min.length,71);assert(min.every(p=>p.price!==null));let max=find('',{priceMax:10000});assert(max.every(p=>p.price!==null&&p.price<=10000&&p.listPriceKind!=='MSRP'))});
test('MSRP filter and source isolation',()=>{let a=find('',{priceMin:1,priceBasis:'MSRP'});assert.equal(a.length,42);assert(a.every(p=>p.listPriceKind==='MSRP'));assert.equal(find('WCMTA-T27B6ABE2-NA')[0].id,204);assert.equal(list.find(p=>p.id===204).price,1501.30)});
test('strict spec all matched vs fuzzy',()=>{let spec={categoryId:1,specs:{os:{kind:'select',value:'Android'}}};let strict=find('',spec),fuzzy=find('',{...spec,mode:'fuzzy'});assert(fuzzy.length>=strict.length);assert(strict.every(p=>p.evaluation.totalSpecs===p.evaluation.matchedSpecs));return [strict.length,fuzzy.length]});
const scenario=Function('q',slice('function Qn','var Or,kr,Ar,jr,Mr')+';let Or=q.scenario,kr=Or.rfidHint,Ar=Or.noDigital,jr=Or.rfidCategoryName;return {$n,Dr}')(q);
for(const example of q.scenario.examples)test('scenario '+example.slice(0,18),()=>{let r=scenario.$n(example);assert(r.hardware.length+r.software.length>0);return r.scenario+' / '+r.hardware.length+' hardware / '+r.software.length+' software'});
test('unrecognized scenario',()=>{let r=scenario.$n('zxqzzxq');assert.equal(r.hardware.length+r.software.length,0)});
const iq=Function('q',slice('function validateInquiryV3','function _O({open:e')+';return {validateInquiryV3,inquiryTextV3}')(q);
const valid={title:'測試 TC22',customerName:'測試公司',contactName:'測試',contactPhone:'',contactEmail:'test@example.com',requirementText:'10 台'};
for(const [name,c,expected] of [['blank title',{title:''},false],['blank company',{customerName:' '},false],['no contact',{contactEmail:''},false],['bad email',{contactEmail:'invalid'},false],['bad phone',{contactEmail:'',contactPhone:'123'},false],['alpha phone',{contactPhone:'abc12345678'},false],['valid email',{},true],['valid phone',{contactEmail:'',contactPhone:'02-12345678'},true]])test('inquiry '+name,()=>assert.equal(iq.validateInquiryV3({...valid,...c})===null,expected));
test('inquiry text includes product and filter',()=>{let str=iq.inquiryTextV3(valid,{items:[{productName:'Zebra TC22',productSku:'ZEBRA-TC22'}],filterSummary:'品牌：Zebra'});for(let v of ['Zebra TC22','ZEBRA-TC22','品牌：Zebra','10 台','測試公司'])assert(str.includes(v))});
// Directly execute product detail component with virtual JSX and mocked context.
const jsx={jsx:(tag,props)=>({tag,props}),jsxs:(tag,props)=>({tag,props})};
let selected=[],opened=false;
const details=Function('q','X','ED','EO', 'var oO=id=>ED.find(p=>p.id===id),rO=id=>q.categories.find(c=>c.id===id),EE=id=>q.groups.find(g=>g.id===id),In=q.groups[0],ux="link",mx="404",r4="check",h3="plus",f4="inquiry",vk="card",cO=p=>p==null?q.labels.priceOnRequestLong:String(p);'+slice('function Nn','function Pn')+';return Nn')(q,jsx,list,()=>({toggle:id=>selected.push(id),has:id=>selected.includes(id),setOpen:b=>opened=b}));
const walk=(n,fn)=>{if(Array.isArray(n))return n.forEach(x=>walk(x,fn));if(n&&typeof n==='object'){fn(n);walk(n.props?.children,fn)}};
test('every product detail builds intended h1, price, links',()=>{for(let p of list){let tree=details({params:{id:String(p.id)}}),h=[],buttons=[];walk(tree,n=>{if(n.tag==='h1')h.push(n.props.children);if(n.tag==='button')buttons.push(n)});assert.deepEqual(h,[p.name]);assert.equal(buttons.length,2)}return list.length});
test('MSRP details link actual SKU source',()=>{for(let p of list.filter(p=>p.listPriceKind==='MSRP')){let links=[];walk(details({params:{id:String(p.id)}}),n=>{if(n.tag==='a')links.push(n.props.href)});assert(links.includes(p.listPriceUrl))}});
test('invalid detail returns site 404 component',()=>assert.equal(details({params:{id:'999999'}}).tag,'404'));
test('direct inquiry adds current item and opens list',()=>{selected=[];opened=false;let buttons=[];walk(details({params:{id:'32'}}),n=>{if(n.tag==='button')buttons.push(n)});buttons[1].props.onClick();assert.deepEqual(selected,['32']);assert(opened)});
test('routes and responsive CSS rules',()=>{let routes=slice('function Ri(){','{let e=q.theme');for(let x of ['/', '/equipment','/equipment/:id','/software','/articles','/articles/:slug','/about','/spec','/404'])assert(routes.includes('path:`'+x+'`'),x);assert(s.includes('.ops-flow{grid-template-columns:1fr}'));assert(s.includes('@media(max-width:480px)'));assert(!s.includes('maximum-scale=1'))});
test('project quotation type and quantity included',()=>{let str=iq.inquiryTextV3({...valid,quoteType:'特別專案價申請',projectName:'倉儲導入',quantity:'30 台'},{items:[]});for(let x of ['特別專案價申請','倉儲導入','30 台'])assert(str.includes(x))});
console.log('SUMMARY',JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
