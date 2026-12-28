const $ = id => document.getElementById(id);
const SOP = [
 {key:"fresh dairy", label:"Fresh Dairy (Milk, Fresh Curd) — 2 Days", lifeDays:2, dumpDays:1, before:"1 day before expiry"},
 {key:"fresh chicken", label:"Fresh Chicken — 3–4 Days", lifeDays:4, dumpDays:2, before:"2 days before expiry"},
 {key:"dairy bread", label:"Dairy & Breads — 5–7 Days", lifeDays:7, dumpDays:2, before:"2 days before expiry"},
 {key:"15 days", label:"Packaged Food — 15 Days", lifeDays:15, dumpDays:5, before:"5 days before expiry"},
 {key:"21 days", label:"Packaged Food — 21 Days", lifeDays:21, dumpDays:7, before:"7 days before expiry"},
 {key:"30 days", label:"Packaged Food — 30 Days", lifeDays:30, dumpDays:10, before:"10 days before expiry"},
 {key:"45 days", label:"Packaged Food — 45 Days", lifeDays:45, dumpDays:15, before:"15 days before expiry"},
 {key:"2 months", label:"Packaged Food — 2 Months", lifeMonths:2, dumpDays:20, before:"20 days before expiry"},
 {key:"3 months", label:"Packaged Food — 3 Months", lifeMonths:3, dumpDays:30, before:"30 days before expiry"},
 {key:"6 months", label:"Packaged Food — 6 Months", lifeMonths:6, dumpDays:60, before:"60 days before expiry"},
 {key:"12 months", label:"Packaged Food — 12 Months", lifeMonths:12, dumpMonths:4, before:"4 months before expiry"}
];
const MONTHS={jan:0,january:0,feb:1,february:1,mar:2,march:2,apr:3,april:3,may:4,jun:5,june:5,jul:6,july:6,aug:7,august:7,sep:8,sept:8,september:8,oct:9,october:9,nov:10,november:10,dec:11,december:11};
function validDate(y,m,d){const x=new Date(y,m-1,d);return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d?x:null}
function extractDates(text){
 const found=[];
 const numeric=/\b(0?[1-9]|[12]\d|3[01])[\-/\.](0?[1-9]|1[0-2])[\-/\.](20\d{2})\b/g;
 let m; while((m=numeric.exec(text))!==null){const d=validDate(+m[3],+m[2],+m[1]);if(d)found.push({date:d,index:m.index,raw:m[0]})}
 const named=/\b(0?[1-9]|[12]\d|3[01])\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?,?\s+(20\d{2})\b/gi;
 while((m=named.exec(text))!==null){const d=validDate(+m[3],MONTHS[m[2].toLowerCase()],+m[1]);if(d)found.push({date:d,index:m.index,raw:m[0]})}
 return found.sort((a,b)=>a.index-b.index);
}
function selectExpiry(text, dates){
 const lines=text.split(/\n/);
 const candidates=[];
 for(const line of lines){
  if(/exp|best\s*before|use\s*by|use\s*before|expiry/i.test(line)){
   for(const d of dates){if(line.includes(d.raw))candidates.push(d)}
  }
 }
 if(candidates.length===1)return {item:candidates[0],sure:true};
 if(candidates.length>1)return {item:null,sure:false};
 // Do not guess from a label containing several dates.
 return {item:null,sure:false};
}
function findRule(text){
 const t=text.toLowerCase().replace(/[–—]/g,"-");
 if(/milk|fresh curd|dahi|yogurt/.test(t))return {rule:SOP[0],sure:true};
 if(/chicken/.test(t))return {rule:SOP[1],sure:true};
 if(/paneer|greek yogurt|bread|fresh cheese/.test(t))return {rule:SOP[2],sure:true};
 const life=[
  [/12\s*(months?|mos?)|1\s*year/,10],
  [/6\s*(months?|mos?)/,9],
  [/3\s*(months?|mos?)/,8],
  [/2\s*(months?|mos?)/,7],
  [/45\s*days?/,6],[/30\s*days?/,5],[/21\s*days?/,4],[/15\s*days?/,3]
 ];
 for(const [re,i] of life)if(re.test(t))return {rule:SOP[i],sure:true};
 return {rule:null,sure:false};
}
function subtractMonths(date, n){const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();const target=new Date(y,m-n,1);const last=new Date(target.getFullYear(),target.getMonth()+1,0).getDate();return new Date(target.getFullYear(),target.getMonth(),Math.min(d,last))}
function fmt(d){return d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
async function scan(file){
 $("resultCard").classList.add("hidden");
 const img=$("preview");img.src=URL.createObjectURL(file);img.style.display="block";
 $("status").textContent="Reading label… Keep this screen open. First scan may take a little time.";
 try{
  const result=await Tesseract.recognize(file,"eng",{logger:m=>{if(m.status==="recognizing text")$("status").textContent=`Reading label… ${Math.round((m.progress||0)*100)}%`}});
  const text=result.data.text||"";
  const dates=extractDates(text);
  const expiry=selectExpiry(text,dates);
  const match=findRule(text);
  $("resultCard").classList.remove("hidden");
  if(!expiry.item || !match.rule){
   $("dumpDate").textContent="Not enough clear information";
   $("ruleText").textContent="";
   $("confidence").textContent="The label was scanned, but SOHRA could not confidently identify both the expiry date and the SOP shelf-life row.";
   $("review").classList.remove("hidden");
   $("review").textContent="Please retake a sharper photo with the product name, expiry / best-before date and shelf-life text visible. Do not use an estimated date.";
   $("status").textContent="Scan complete. A reliable dump date could not be calculated.";
   return;
  }
  const rule=match.rule;
  const dump=rule.dumpMonths?subtractMonths(expiry.item.date,rule.dumpMonths):new Date(expiry.item.date.getTime()-rule.dumpDays*86400000);
  $("dumpDate").textContent=fmt(dump);
  $("ruleText").textContent=rule.label+" • "+rule.before;
  $("confidence").textContent="Detected expiry: "+fmt(expiry.item.date)+". Please verify the printed date and product category against the pack and SOP.";
  $("review").classList.remove("hidden");
  $("review").textContent="OCR may misread dates or product names. Confirm this result before taking any stock action.";
  $("status").textContent="Scan complete.";
 }catch(e){
  $("status").textContent="Could not scan this image. Try a clearer, well-lit photo. ("+e.message+")";
 }
}
$("photo").addEventListener("change",e=>{if(e.target.files[0])scan(e.target.files[0])});
$("gallery").addEventListener("change",e=>{if(e.target.files[0])scan(e.target.files[0])});
