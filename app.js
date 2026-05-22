let lastQuoteText = '';
const $ = id => document.getElementById(id);
const val = id => parseFloat($(id)?.value) || 0;
const checked = id => !!$(id)?.checked;
const money = n => '$' + Number(n || 0).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0});

document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>showScreen(btn.dataset.screen,btn)));
$('calcBtn').addEventListener('click',calculate);
$('recalcBtn').addEventListener('click',calculate);
$('copyBtn').addEventListener('click',copyQuote);
$('gradeBtn').addEventListener('click',gradeLead);
$('saveBtn').addEventListener('click',saveCustomer);
$('exportBtn').addEventListener('click',exportData);
$('clearBtn').addEventListener('click',clearData);

function showScreen(id, btn){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $(id).classList.add('active');
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  if(id==='saved') renderSaved();
}

function calculate(){
  const sqft=val('sqft'), yard=val('yard'), windows=val('windows'), gutters=val('gutters'), concrete=val('concrete'), deck=val('deck');
  const difficulty=val('difficulty'), stories=val('stories'), zone=val('zone'), yardDiff=val('yardDifficulty');
  const freq=val('frequency'), seasonMonths=val('seasonMonths');
  let line=[]; let recurringMonthly=0;
  const add=(name, price)=>{ if(price>0) line.push([name, price]); };
  let mowBase=Math.max(45,35+(yard/1000*3.2))*yardDiff;
  if(checked('mow')){ add('Mowing visit',mowBase); recurringMonthly+=mowBase*freq; }
  if(checked('trim')){ add('Trimming visit',12*yardDiff); recurringMonthly+=12*yardDiff*freq; }
  if(checked('edge')){ add('Edging visit',18*yardDiff); recurringMonthly+=18*yardDiff*freq; }
  if(checked('blow')){ add('Blow clippings visit',8); recurringMonthly+=8*freq; }
  if(checked('fert')) add('Fertilizer application',Math.max(65,yard/1000*9));
  if(checked('weed')) add('Weed control application',Math.max(55,yard/1000*8));
  if(checked('aeration')) add('Aeration',Math.max(125,yard/1000*18));
  if(checked('overseed')) add('Overseeding',Math.max(175,yard/1000*24));
  if(checked('springCleanup')) add('Spring cleanup',Math.max(175,yard/1000*22));
  if(checked('fallCleanup')) add('Fall leaf cleanup',Math.max(225,yard/1000*28));
  if(checked('mulch')) add('Mulch install starter quote',Math.max(350,yard/1000*35));
  if(checked('shrub')) add('Shrub trimming',Math.max(95,yard/1000*10));
  if(checked('houseWash')) add('House soft wash',Math.max(199,sqft*.20)*stories);
  if(windows>0) add('Window cleaning',windows*10);
  if(gutters>0) add('Gutter cleaning',Math.max(149,gutters*1.25)*stories);
  if(concrete>0) add('Concrete washing',concrete*.25);
  if(deck>0) add('Deck cleaning',deck*.85);
  if(checked('roof')) add('Roof soft wash',Math.max(450,sqft*.18));
  if(checked('sprinkler')) add('Sprinkler blowout',115);
  if(checked('deckSeal')) add('Deck sealing',Math.max(350,deck*1.35));
  if(checked('dryerVent')) add('Dryer vent cleaning',119);
  if(checked('trashBins')) add('Trash bin cleaning',45);
  if(checked('snow')) add('Snow removal starting quote',Math.max(45,yard/1000*7));
  if(checked('priority')) add('Priority scheduling',75);
  let subtotal=line.reduce((a,b)=>a+b[1],0);
  let retail=subtotal*difficulty*zone;
  recurringMonthly=recurringMonthly*difficulty*zone;
  let labor=retail*.31, materials=retail*.085, overhead=retail*.11, cost=labor+materials+overhead;
  let profit=retail-cost, margin=retail ? profit/retail*100 : 0;
  let grade='D - Fix price or avoid', cls='red', advice='Raise price, reduce scope, or pass unless schedule is empty.';
  if(margin>=58){grade='A+ - Premium deal';cls='green';advice='Strong deal. Do not discount. Push subscription.'}
  else if(margin>=48){grade='A - Good profitable deal';cls='green';advice='Good deal. Use small incentive only for subscription or neighbor referral.'}
  else if(margin>=40){grade='B - Acceptable';cls='yellow';advice='Acceptable, but watch labor and route time.'}
  else if(margin>=32){grade='C - Weak';cls='orange';advice='Only take if it fills route density or creates subscription potential.'}
  $('quoteResult').innerHTML=`<div class="price">${money(retail)}</div><span class="pill ${cls}">${grade}</span><span class="pill blue">${margin.toFixed(1)}% margin</span><div class="kpis"><div class="kpi"><span>Cost</span><b>${money(cost)}</b></div><div class="kpi"><span>Profit</span><b>${money(profit)}</b></div><div class="kpi"><span>Labor</span><b>${money(labor)}</b></div><div class="kpi"><span>Materials</span><b>${money(materials)}</b></div></div><h3>Breakdown</h3><table>${line.map(x=>`<tr><td>${x[0]}</td><td>${money(x[1])}</td></tr>`).join('')}</table><p><b>Recommendation:</b> ${advice}</p>`;
  const annualRecurring=recurringMonthly*seasonMonths;
  $('subResult').innerHTML=`<div class="kpis"><div class="kpi"><span>Lawn Monthly</span><b>${money(recurringMonthly)}</b></div><div class="kpi"><span>Season Value</span><b>${money(annualRecurring)}</b></div><div class="kpi"><span>Silver Target</span><b>${money(recurringMonthly+55)}</b></div><div class="kpi"><span>Gold Target</span><b>${money(recurringMonthly+125)}</b></div></div><p><b>Best close:</b> show the one-time price, then offer monthly maintenance to lock in route density.</p>`;
  lastQuoteText=`ExteriorPro Quote\nCustomer: ${$('custName').value || 'Customer'}\nPhone: ${$('phone').value || ''}\nAddress: ${$('address').value || ''}\n\nTotal Recommended Price: ${money(retail)}\nDeal Grade: ${grade}\nEstimated Margin: ${margin.toFixed(1)}%\nProjected Profit: ${money(profit)}\n\nIncluded:\n${line.map(x=>'- '+x[0]+': '+money(x[1])).join('\n')}\n\nRecurring Lawn Estimate: ${money(recurringMonthly)}/month\nSeason Recurring Value: ${money(annualRecurring)}\n\nRecommended next step: Approve service date or convert to a monthly exterior maintenance plan.`;
  return {retail,cost,profit,margin,grade,line,recurringMonthly};
}
function gradeLead(){let score=val('condition')+val('fit')+val('recurring')+val('ease');let grade='D',cls='red',note='Low priority. Do not chase with discounts.';if(score>=80){grade='A';cls='green';note='Prime customer. Push annual plan and referrals.'}else if(score>=60){grade='B';cls='yellow';note='Good lead. Follow up within 24 hours.'}else if(score>=40){grade='C';cls='orange';note='Worth quoting if route is nearby.'}$('leadGrade').innerHTML=`<div class="price">${grade}</div><span class="pill ${cls}">${score}/95 score</span><p>${note}</p>`}
function saveCustomer(){const q=calculate();const item={name:$('custName').value||'Unnamed Customer',address:$('address').value||'',phone:$('phone').value||'',email:$('email').value||'',source:$('leadSource').value,price:q.retail,margin:q.margin,grade:q.grade,monthly:q.recurringMonthly,notes:$('notes').value||'',date:new Date().toLocaleString()};const arr=JSON.parse(localStorage.getItem('ep_customers')||'[]');arr.unshift(item);localStorage.setItem('ep_customers',JSON.stringify(arr));renderSaved();alert('Customer saved on this device.')}
function renderSaved(){const arr=JSON.parse(localStorage.getItem('ep_customers')||'[]');$('savedList').innerHTML=arr.length?arr.map(c=>`<div class="customer-item"><b>${c.name}</b><br><span class="muted">${c.address}</span><br>${c.phone} ${c.email}<br><span class="pill green">${money(c.price)}</span><span class="pill blue">${Number(c.margin).toFixed(1)}%</span><span class="pill purple">${money(c.monthly||0)}/mo</span><span class="pill yellow">${c.source}</span><div class="muted">${c.date}</div></div>`).join(''):'No saved customers yet.'}
function clearData(){if(confirm('Clear saved customers on this device?')){localStorage.removeItem('ep_customers');renderSaved()}}
function exportData(){const data=localStorage.getItem('ep_customers')||'[]';const blob=new Blob([data],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='exteriorpro_customers_backup.json';a.click()}
async function copyQuote(){if(!lastQuoteText)calculate();try{await navigator.clipboard.writeText(lastQuoteText);alert('Quote copied.')}catch(e){alert(lastQuoteText)}}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}))}
renderSaved();
