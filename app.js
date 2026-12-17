const $=id=>document.getElementById(id);
const currencies=["QAR","EUR","BDT","USD","SAR","AED","GBP","INR","KWD","OMR","BHD","CAD","AUD","JPY","CHF","TRY","MYR","SGD"];
let data=JSON.parse(localStorage.getItem("myHisabEntries")||"[]"), lang=localStorage.getItem("myHisabLang")||"bn";
const words={
bn:{subtitle:"ব্যক্তিগত টাকা-পয়সার হিসাব",lent:"আমি পাব",paid:"আমি দিয়েছি",add:"নতুন হিসাব যোগ করুন",person:"ব্যক্তির নাম",type:"হিসাবের ধরন",currency:"মুদ্রা",amount:"টাকার পরিমাণ",note:"নোট (ঐচ্ছিক)",save:"হিসাব যোগ করুন",history:"লেনদেনের তালিকা",all:"সব",get:"আমি পাব",gave:"আমি দিয়েছি",empty:"এখনো কোনো হিসাব যোগ করা হয়নি।",backup:"ব্যাকআপ",backupDesc:"ফোন বদলানোর আগে ব্যাকআপ ফাইল ডাউনলোড করে রাখুন। নতুন ফোনে Restore করুন।",restore:"Restore",privacy:"এই সংস্করণে হিসাব এই ফোনের ব্রাউজারে থাকে। স্বয়ংক্রিয় Google Cloud Sync এখনো যুক্ত করা হয়নি।",delete:"মুছুন",confirm:"এই হিসাবটি মুছে ফেলবেন?",noteEmpty:"নোট নেই",export:"Backup ডাউনলোড",saved:"হিসাব যোগ হয়েছে",restored:"ব্যাকআপ Restore হয়েছে",bad:"সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।"},
en:{subtitle:"Personal money manager",lent:"I will receive",paid:"I have paid",add:"Add a new record",person:"Person's name",type:"Transaction type",currency:"Currency",amount:"Amount",note:"Note (optional)",save:"Add record",history:"Transaction history",all:"All",get:"I will receive",gave:"I have paid",empty:"No records yet.",backup:"Backup",backupDesc:"Download a backup before changing phones, then Restore it on your new phone.",restore:"Restore",privacy:"In this version, records stay in this phone's browser. Automatic Google Cloud Sync is not connected yet.",delete:"Delete",confirm:"Delete this record?",noteEmpty:"No note",export:"Download backup",saved:"Record added",restored:"Backup restored",bad:"Please select a valid backup file."}
};
function t(k){return words[lang][k]}
function persist(){localStorage.setItem("myHisabEntries",JSON.stringify(data));render()}
function money(n,c){return new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(n)+" "+c}
function render(){
 const sums={get:{},gave:{}};
 data.forEach(x=>{let k=x.kind==="পাব"?"get":"gave";sums[k][x.currency]=(sums[k][x.currency]||0)+Number(x.amount)});
 const fmt=o=>Object.keys(o).length?Object.entries(o).map(([c,n])=>money(n,c)).join(" · "):"0";
 $("lentTotal").textContent=fmt(sums.get);$("paidTotal").textContent=fmt(sums.gave);
 const f=$("filter").value;let list=data.filter(x=>f==="all"||x.kind===f).slice().reverse();
 $("entries").innerHTML="";
 if(!list.length){$("entries").innerHTML=`<p class="empty">${t("empty")}</p>`;return}
 list.forEach(x=>{
  const d=document.createElement("div");d.className="entry";
  const left=document.createElement("div"),right=document.createElement("div");
  const name=document.createElement("strong");name.textContent=x.person;left.append(name);
  const meta=document.createElement("small");meta.textContent=(x.kind==="পাব"?t("get"):t("gave"))+" · "+x.date+" · "+(x.note||t("noteEmpty"));left.append(meta);
  const amount=document.createElement("div");amount.className="money "+(x.kind==="পাব"?"in":"out");amount.textContent=money(Number(x.amount),x.currency);right.append(amount);
  const del=document.createElement("button");del.className="del";del.textContent=t("delete");del.onclick=()=>{if(confirm(t("confirm"))){data=data.filter(a=>a.id!==x.id);persist()}};right.append(del);
  d.append(left,right);$("entries").append(d);
 });
}
function applyLang(){
 document.documentElement.lang=lang;
 const map={subtitle:"subtitle",lentLabel:"lent",paidLabel:"paid",addTitle:"add",personLabel:"person",typeLabel:"type",currencyLabel:"currency",amountLabel:"amount",noteLabel:"note",saveBtn:"save",historyTitle:"history",emptyText:"empty",backupTitle:"backup",backupDesc:"backupDesc",restoreLabel:"restore",privacyNote:"privacy",exportBtn:"export"};
 Object.entries(map).forEach(([id,k])=>$(id).textContent=t(k));
 $("langBtn").textContent=lang==="bn"?"English":"বাংলা";
 $("kind").innerHTML=`<option value="পাব">${t("get")}</option><option value="দিয়েছি">${t("gave")}</option>`;
 $("filter").innerHTML=`<option value="all">${t("all")}</option><option value="পাব">${t("get")}</option><option value="দিয়েছি">${t("gave")}</option>`;
 render();
}
currencies.forEach(c=>{let o=document.createElement("option");o.value=c;o.textContent=c;$("currency").append(o)});
$("entryForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("amount").value);if(!amount||amount<=0)return;
 data.push({id:Date.now()+Math.random(),person:$("person").value.trim(),kind:$("kind").value,amount,currency:$("currency").value,note:$("note").value.trim(),date:new Date().toLocaleDateString()});
 persist();$("entryForm").reset();$("currency").value="QAR";});
$("filter").onchange=render;
$("langBtn").onclick=()=>{lang=lang==="bn"?"en":"bn";localStorage.setItem("myHisabLang",lang);applyLang()};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify({app:"My Hisab",version:1,entries:data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-hisab-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("importFile").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const obj=JSON.parse(await f.text());if(!Array.isArray(obj.entries))throw Error();data=obj.entries;persist();alert(t("restored"))}catch(_){alert(t("bad"))}e.target.value=""};
applyLang();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
