const app=document.querySelector('#app'), dialog=document.querySelector('#dialog'), dialogBody=document.querySelector('#dialog-body');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={}; // Temporary mockup state; no database or persistent user records.state.enrolled??=[];state.applied??=[];state.cart??=[];state.points??=320;state.verified??=[];state.records??=[];state.name??='Demo artisan';
function save(){ /* UI-only demo: no persistent records. */ }
const data=[
{title:'Handloom & Jamdani',district:'Narayanganj',skill:'Weaving',image:'weaving',price:1850,product:'Handwoven cotton scarf',seller:'Shapla Weavers',mentor:'Farida Begum',class:'Jamdani basics · Friday',job:'Handloom assistant',work:'18 hours / week',pay:'৳ 4,500–6,000 / month'},
{title:'Nakshi Kantha',district:'Jamalpur',skill:'Embroidery',image:'embroidery',price:2400,product:'Hand-embroidered kantha',seller:'Suti & Stitch',mentor:'Nasima Akter',class:'Kantha stitches · Saturday',job:'Embroidery artisan',work:'Flexible hours',pay:'৳ 350–550 / piece'},
{title:'Jute Craft',district:'Dhaka',skill:'Jute craft',image:'jute',price:680,product:'Handwoven jute basket',seller:'Matir Ghor',mentor:'Rokeya Khatun',class:'Basket weaving · Friday',job:'Basket finishing assistant',work:'Part-time',pay:'৳ 5,000–7,500 / month'},
{title:'Clay & Pottery',district:'Rajshahi',skill:'Pottery',image:'pottery',price:520,product:'Terracotta planter',seller:'Mrittika Studio',mentor:'Momena Begum',class:'Clay shaping · Saturday',job:'Pottery workshop trainee',work:'Weekend training',pay:'৳ 3,500 / month'}
];
const modules=[['learning','✿','Learning & access','Discover locally relevant skills, mentors and accessible training.'],['careers','✳','Career pathways','Verify skills, explore jobs and launch an independent business.'],['business','✦','AI business tools','Fair pricing, quality checklists, campaigns and business guidance.'],['marketplace','▦','Customer marketplace','Shop made-by-hand products and discover district specialties.'],['bulk','⊞','Business collaboration','Match bulk orders to local makers and cross-district partners.'],['network','◎','Professional network','Build a verified profile, records and a friendly progress ranking.']];
const photo=(id,alt,cls='')=>`<img class="${cls}" src="assets/${id}.jpg" alt="${esc(alt)}" loading="lazy">`;
const currency=n=>'৳ '+Number(n).toLocaleString('en-BD');
const option=(values,all)=>`${all?'<option value="all">All districts</option>':''}${values.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}`;
const districtOptions=all=>option([...new Set(data.map(x=>x.district))],all);
const skillOptions=()=>option(data.map(x=>x.skill));
const pageHead=(k,title,desc)=>`<div class="page-head"><div><div class="eyebrow">${k}</div><h1>${title}</h1><p>${desc}</p></div><span class="badge neutral demo">Demo experience</span></div>`;
function villageStory(chapter,index){
  const tag=chapter.hero?'h1':'h2';
  const links=chapter.links.map(([label,href],i)=>`<a class="village-cta ${i?'village-cta-secondary':''}" data-feature-route="${href}" href="#${href}">${label}</a>`).join('');
  return `<article class="village-copy ${index===3?'village-left':'village-right'}${index===0?' village-hero-copy':''}" data-village-chapter="${index}" ${index?'inert aria-hidden="true"':''}>
    <div class="village-copy-inner">
      <div class="village-kicker"><span aria-hidden="true">✺</span> <span>${chapter.kicker}</span></div>
      <${tag}>${chapter.title}</${tag}>
      <p class="village-lede">${chapter.desc}</p>
      <p class="village-detail">${chapter.detail}</p>
      <div class="village-actions">${links}</div>
    </div>
  </article>`;
}
function home(){const chapters=[
{id:'chapter-weaving',art:'weaving',alt:'Flat Bengali folk-art illustration of a woman weaving cloth on a traditional handloom.',kicker:'ROOTED IN BANGLADESH',bangla:'বাংলাদেশের মাটি, নারীর শক্তি',title:'Rooted in<br><em>skill.</em><br><span>Growing together.</span>',desc:'Beyond automation. Empowering women for AI-resilient careers.',detail:'Every thread holds a possibility. BinduPara AI helps women learn local skills, connect with mentors and build dignified livelihoods.',links:[['Start your journey','learning'],['Explore the marketplace','marketplace']],next:'chapter-embroidery',caption:'Handloom & Jamdani · Weaving',style:'story-sand',hero:true},
{id:'chapter-embroidery',art:'embroidery',alt:'Flat Bengali folk-art illustration of a woman stitching a patterned Nakshi Kantha quilt in a rural courtyard.',kicker:'SKILLS INTO OPPORTUNITY',bangla:'দক্ষতা থেকে সম্ভাবনা',title:'Every stitch.<br><em>A step forward.</em>',desc:'Confidence grows when her talent is recognized.',detail:'Practice with local women mentors, discover accessible training, demonstrate skills and find work that values her abilities. Her experience becomes her professional story.',links:[['Find meaningful work','careers'],['Build your profile','network']],next:'chapter-jute',caption:'Nakshi Kantha · Embroidery',style:'story-clay art-reverse'},
{id:'chapter-jute',art:'jute',alt:'Flat Bengali folk-art illustration of a woman weaving jute strands into a basket.',kicker:'INDEPENDENT ENTERPRISE',bangla:'নিজের হাতে নিজের ভবিষ্যৎ',title:'Made by hand.<br><em>Built to grow.</em>',desc:'Turn a traditional craft into an independent business.',detail:'From product ideas and fair pricing to quality feedback, marketing and business planning, BinduPara AI supports women entrepreneurs at every step.',links:[['Discover AI business tools','business'],['Explore local skills','learning']],next:'chapter-pottery',caption:'Jute Craft · Basket making',style:'story-ochre'},
{id:'chapter-pottery',art:'pottery',alt:'Flat Bengali folk-art illustration of a woman shaping a clay vessel on a potter’s wheel.',kicker:'LOCAL ROOTS, WIDER MARKETS',bangla:'মাটি থেকে বাজারে',title:'From her hands<br><em>to the world.</em>',desc:'Local talent deserves markets without boundaries.',detail:'Connect women-led enterprises to customers, bulk orders, collaboration across districts and a professional network. Let tradition meet tomorrow—not be replaced by it.',links:[['Explore handmade goods','marketplace'],['Connect businesses','bulk']],next:'',caption:'Terracotta · Pottery',style:'story-espresso art-reverse'}];
// The same five film shots now introduce the main features in navigation order.
const ordered=[
  chapters[0],
  {...chapters[0],hero:false,kicker:'Learning & skills',title:'Your skills,<br><em>your future.</em>',desc:'Discover locally relevant skills, mentors and accessible training.',detail:'Explore practical learning paths based on your interests, district, available resources and local opportunities.',links:[['Start your journey','learning']]},
  {...chapters[1],title:'Turn talent<br><em>into opportunity.</em>'},
  chapters[3],
  chapters[2]
];
const stops=[['chapter-opening',0],['chapter-pottery',.30],['chapter-weaving',.50],['chapter-jute',.79],['chapter-embroidery',.96]];
return `<div class="folk-home story-home">
<section class="village-journey" id="village-journey" aria-label="BinduPara opening film">
  <div class="village-stage">
    <div class="village-film" aria-hidden="true"><img class="village-poster" src="assets/village/poster.webp" alt="" fetchpriority="high"><canvas id="stage-canvas" hidden></canvas><video id="fallback-video" muted playsinline preload="none" disablepictureinpicture aria-hidden="true" hidden></video></div>
    <div class="village-vignette" aria-hidden="true"></div>
    ${ordered.map(villageStory).join('')}
    <div class="village-bottom"><div class="village-scroll-cue"><span>Scroll to explore</span><span aria-hidden="true" class="village-chevron"></span></div></div>
  </div>
  ${stops.map(([id,progress])=>`<div id="${id}" class="village-waypoint" style="--journey-stop:${progress}" aria-hidden="true"></div>`).join('')}
</section>
<section class="story-directory" id="chapter-bulk" aria-label="Explore all BinduPara modules"><div class="container directory-content">
<div class="story-directory-top"><div><span class="story-small-label">✺ &nbsp; One community, many possibilities</span><h2>Find your own path.</h2></div><button class="btn story-directory-cta" data-action="join">Get started</button></div>
<div class="story-directory-grid">${modules.map(m=>`<a href="#${m[0]}" class="directory-card"${m[0]==='bulk'?' id="directory-bulk"':''}><span class="directory-icon" aria-hidden="true">${m[0]==='careers'?'✧':m[1]}</span><div><span class="directory-title">${m[0]==='bulk'?'Bulk orders & collaboration':m[2]}</span><small>${m[3]}</small></div></a>`).join('')}</div></div></section><div class="story-divider" aria-hidden="true"></div></div>`;}
function learning(){return `<div class="container page">${pageHead('01 • Learning & access','Your skills, your future.','Explore practical learning paths based on your interests, district, available resources and local opportunities.')}<div class="cols"><section class="panel"><h2>Find my learning path</h2><p>Choose your district and the skills you want to learn.</p><form id="learnForm"><div class="fields"><label> <span class="label">Your district</span><select name="district">${districtOptions(false)}</select></label><label><span class="label">Interest</span><select name="skill">${skillOptions()}</select></label><label class="wide"><span class="label">Materials & tools</span><select name="budget"><option>I can buy my own materials</option><option>I need a low-cost or paid learning path</option><option>I need sponsored training</option></select></label></div><button class="btn btn-dark" type="submit">Find recommended skills</button></form><div id="learnResult"></div></section><section class="panel"><span class="badge">Learn and earn</span><h2 style="margin-top:12px">No tools? No barrier to exploring.</h2><p>Discover possible paid apprenticeships, sponsored courses and low-investment learning. Availability requires confirmed local partners.</p><div class="steps">${[['Paid apprenticeship','Explore supervised training with agreed compensation and supplied materials.'],['Low-cost learning','Try introductory lessons and choose an affordable way to practice.'],['Sponsored training','Look for eligible support from participating organizations.']].map((s,i)=>`<div class="step"><span class="step-num">${i+1}</span><div><h3>${s[0]}</h3><p>${s[1]}</p></div></div>`).join('')}</div></section></div><h2 class="section-title">Meet your local mentors</h2><div class="notice">Illustrative mentor and class listings • Online lessons and Friday–Saturday workshops. Materials can be purchased independently.</div><div class="grid-3">${data.map((d,i)=>`<article class="feature-card listing">${photo(d.image,d.title+' craft','listing-img')}<div class="body"><span class="badge neutral">${d.district}</span><h3>${d.mentor}</h3><p>${d.class} • Online and local</p><button class="btn btn-outline" data-action="enroll" data-index="${i}">${state.enrolled.includes(i)?'Enrolled in demo':'View class & enroll'}</button></div></article>`).join('')}</div></div>`}
function careers(){return `<div class="container page">${pageHead('02 • Career pathways','Turn talent into opportunity.','Demonstrate your skills, then find appropriate local employment or map out your own business.')}<div class="cols"><section class="panel"><h2>Skill verification</h2><p>Assess demonstrated competency through work samples and mentor review.</p><form id="verifyForm"><div class="fields"><label><span class="label">Skill</span><select name="skill">${skillOptions()}</select></label><label><span class="label">Experience</span><select name="experience"><option>Beginner</option><option>1–2 years</option><option>3+ years</option></select></label><label class="wide"><span class="label">Work sample (optional)</span><input type="file" accept="image/*" name="sample"></label></div><button class="btn btn-dark">Request demo assessment</button></form><p class="form-note">A real assessment requires a mentor or qualified reviewer. No file is uploaded.</p><div id="verifyResult"></div></section><section class="panel"><h2>Which path fits you?</h2><div class="steps"><div class="step"><span class="step-num">1</span><div><h3>Find local work</h3><p>Filter sample employers by district and skill.</p><a href="#jobs" class="text-link" data-action="jobs">See opportunities</a></div></div><div class="step"><span class="step-num">2</span><div><h3>Start independently</h3><p>Build your own step-by-step enterprise roadmap.</p><a href="#business" class="text-link">Go to business tools</a></div></div></div></section></div><h2 class="section-title" id="jobs">Local job opportunities</h2><div class="toolbar"><select id="jobDistrict" aria-label="Filter jobs by district">${districtOptions(true)}</select><input id="jobSearch" type="search" placeholder="Search jobs or skills" aria-label="Search jobs or skills"></div><div id="jobResults" class="grid-2"></div></div>`}
function renderJobs(){let q=document.querySelector('#jobSearch')?.value.toLowerCase()||'',dist=document.querySelector('#jobDistrict')?.value||'all';document.querySelector('#jobResults').innerHTML=data.map((d,i)=>({...d,i})).filter(d=>(dist==='all'||dist===d.district)&&[d.job,d.skill,d.district].some(term=>window.BinduLanguage.matches(term,q))).map(d=>`<article class="panel stack"><div><span class="badge clay">${d.district}</span><h3 style="margin-top:12px">${d.job}</h3><p>${d.seller} • ${d.work}</p></div><strong>${d.pay}</strong><button class="btn btn-outline" data-action="apply" data-index="${d.i}">${state.applied.includes(d.i)?'Demo application saved':'View & apply'}</button></article>`).join('')||'<div class="panel empty">No matching demo opportunities.</div>'}
function marketplace(){return `<div class="container page">${pageHead('04 • Customer marketplace','Find something made with care.','Explore handmade products, regional craft specialties and women-led local businesses.')}<div class="toolbar"><input id="marketSearch" aria-label="Search marketplace" type="search" placeholder="Search for kantha, jute, pottery…"><select id="marketDistrict" aria-label="Filter district">${districtOptions(true)}</select><button class="btn btn-outline" data-action="cart">Basket (${state.cart.length})</button></div><div class="notice">Demo catalog • Prices and sellers are fictional examples. Select a district for travel-based local discovery.</div><div id="marketResults" class="grid-3"></div><div class="panel" style="margin-top:25px"><h2>Travel & discover</h2><p>Visiting another district? Choose a destination to explore its illustrated local products and sellers.</p><form id="travelForm" class="toolbar" style="margin:15px 0 0"><select name="district" aria-label="Destination district">${districtOptions(false)}</select><button class="btn btn-dark">Explore destination</button></form></div></div>`}
let marketDistrict='all';
function renderMarket(){let q=document.querySelector('#marketSearch')?.value.toLowerCase()||'',d=document.querySelector('#marketDistrict')?.value||'all';document.getElementById('marketResults').innerHTML=data.map((x,i)=>({...x,i})).filter(x=>(d==='all'||x.district===d)&&[x.product,x.title,x.seller,x.district,x.skill].some(term=>window.BinduLanguage.matches(term,q))).map(x=>`<article class="feature-card listing">${photo(x.image,x.title+' illustrated artisan craft','listing-img')}<div class="body"><span class="badge clay">${x.district}</span><h3>${x.product}</h3><p>${x.seller} • ${x.skill}</p><span class="price">${currency(x.price)}</span><button class="btn btn-dark" data-action="product" data-index="${x.i}">View product</button></div></article>`).join('')||'<div class="panel empty">No matching demo products. Try another district or search.</div>'}
const toolTabs=[['roadmap','Business roadmap'],['price','Price & demand'],['quality','Quality inspection'],['marketing','Marketing studio']];
let businessTab='roadmap';function business(){return `<div class="container page">${pageHead('03 • AI business tools','Make your business bloom.','Plan your enterprise, price fairly, check visible quality and write product marketing — one place for your next step.')}<div class="notice">Prototype tools: outputs use transparent sample rules and templates, not a connected AI model or live market data.</div><div class="tabs">${toolTabs.map(t=>`<button class="tab ${t[0]===businessTab?'active':''}" data-action="tool" data-tool="${t[0]}">${t[1]}</button>`).join('')}</div><div id="businessContent"></div></div>`}
function businessContent(){const t=businessTab;let inner='';
if(t==='roadmap')inner=`<div class="cols"><section class="panel"><h2>Your business roadmap</h2><p>Start with your craft and local resources.</p><form id="roadmapForm"><div class="fields"><label><span class="label">Product or skill</span><select name="skill">${skillOptions()}</select></label><label><span class="label">District</span><select name="district">${districtOptions(false)}</select></label><label class="wide"><span class="label">Startup budget (৳)</span><input name="budget" type="number" min="0" value="1000" required></label></div><button class="btn btn-dark">Generate sample roadmap</button></form><div id="businessResult"></div></section><section class="feature-card">${photo('jute','Hands weaving natural jute baskets')}<div class="feature-content"><h3>A small start can grow.</h3><p>Begin with materials you can access, build a sample, confirm demand, and consider a fair unit price that values your time.</p></div></section></div>`;
if(t==='price')inner=`<div class="cols"><section class="panel"><h2>Fair price calculator</h2><p>Calculate a suggested unit price including your own labor.</p><form id="priceForm"><div class="fields"><label><span class="label">Material cost (৳)</span><input type="number" min="0" name="materials" value="250" required></label><label><span class="label">Labor cost (৳)</span><input type="number" min="0" name="labor" value="300" required></label><label><span class="label">Packaging & overhead (৳)</span><input type="number" min="0" name="other" value="50" required></label><label><span class="label">Markup (%)</span><input type="number" min="0" max="100" name="margin" value="20" required></label></div><button class="btn btn-dark">Calculate fair price</button></form><div id="businessResult"></div></section><section class="panel"><h2>Demand compass</h2><p>Illustrative discovery signals — not measured market demand.</p>${data.map((d,i)=>`<div class="mini-row"><div><h3>${d.title}</h3><p>${d.district}</p></div><span class="badge ${i%2?'neutral':''}">Explore demand</span></div>`).join('')}</section></div>`;
if(t==='quality')inner=`<div class="cols"><section class="panel"><h2>Visual quality checklist</h2><p>Choose a photo to preview locally and generate a product-specific inspection checklist.</p><form id="qualityForm"><div class="fields"><label class="wide"><span class="label">Product type</span><select name="skill">${skillOptions()}</select></label><label class="wide"><span class="label">Product photo</span><input type="file" id="qualityPhoto" accept="image/*" required></label></div><img id="qualityPreview" class="upload-preview" hidden alt="Your selected product photo"><button class="btn btn-dark">Generate review checklist</button></form><div id="businessResult"></div></section><section class="panel"><h2>Review before delivery</h2><p>A real AI inspection would require image analysis and human confirmation. This example only provides an inspection checklist; it does not assess the photo or guarantee quality.</p></section></div>`;
if(t==='marketing')inner=`<div class="cols"><section class="panel"><h2>Marketing studio</h2><p>Create an editable sales-caption draft for your product.</p><form id="marketingForm"><div class="fields"><label class="wide"><span class="label">Product name</span><input name="product" value="Handwoven jute basket" required maxlength="100"></label><label><span class="label">District</span><select name="district">${districtOptions(false)}</select></label><label><span class="label">Price (৳)</span><input type="number" name="price" min="0" value="680" required></label><label class="wide"><span class="label">Audience</span><select name="audience"><option>Local homeware buyers</option><option>Gift shoppers</option><option>Small businesses</option></select></label></div><button class="btn btn-dark">Create sample caption</button></form><div id="businessResult"></div></section><section class="feature-card">${photo('pottery','Bangladeshi craftswoman working with clay')}<div class="feature-content"><h3>Tell your craft's story.</h3><p>Seller-approved content can become a social post, a catalog listing or a short video. Nothing is automatically published.</p></div></section></div>`;document.querySelector('#businessContent').innerHTML=inner}
function bulk(){return `<div class="container page">${pageHead('05 • Business collaboration','Bigger orders, shared opportunity.','Show how a bulk buyer could connect with skilled artisans, local manufacturers and businesses across districts.')}<div class="cols"><section class="panel"><h2>Request a bulk order</h2><form id="bulkForm"><div class="fields"><label class="wide"><span class="label">Product</span><select name="product">${option(data.map(d=>d.product))}<option>Wooden chairs</option></select></label><label><span class="label">Quantity</span><input type="number" name="qty" min="1" max="100000" value="100" required></label><label><span class="label">Budget total (৳)</span><input type="number" name="budget" min="1" value="85000" required></label><label class="wide"><span class="label">Target delivery date</span><input type="date" name="date" required></label><label class="wide"><span class="label">Specifications</span><textarea name="spec" placeholder="Size, materials, quality and delivery preferences"></textarea></label></div><button class="btn btn-dark">Find sample suppliers</button></form><div id="bulkResult"></div></section><section class="panel"><h2>How collaboration works</h2><div class="steps">${[['Submit requirements','Share quantity, specifications, budget and deadline.'],['Match suitable capacity','Explore district specialties, makers and available skills.'],['Coordinate production','Balance quality, capacity, timelines and fair compensation.'],['Confirm and deliver','Approve terms, review quality and record completion.']].map((x,i)=>`<div class="step"><span class="step-num">${i+1}</span><div><h3>${x[0]}</h3><p>${x[1]}</p></div></div>`).join('')}</div></section></div></div>`}
function network(){let rank=state.points>=500?'Growing artisan':'Skill explorer';return `<div class="container page">${pageHead('06 • Professional network','Your work deserves recognition.','Keep a local record of skills, learning, project milestones and professional growth.')}<div class="cols"><section class="panel"><div class="profile-top"><div class="avatar">${esc(state.name[0]||'A')}</div><div><h2>${esc(state.name)}</h2><p>${rank} • Demo profile</p></div><button class="btn btn-outline small" data-action="editprofile">Edit</button></div><div class="stat-grid"><div class="stat"><strong>${state.points}</strong><small>Growth points</small></div><div class="stat"><strong>${state.enrolled.length}</strong><small>Learning paths</small></div><div class="stat"><strong>${state.verified.length}</strong><small>Review requests</small></div></div><h3>Progress to next milestone</h3><div class="progress"><i style="width:${Math.min(100,state.points/5)}%"></i></div><p>${Math.max(0,500-state.points)} points to the 500-point milestone.</p><h3 style="margin-top:24px">Skill assessment requests</h3>${state.verified.length?state.verified.map(x=>`<div class="mini-row"><span>${esc(x)}</span><span class="badge neutral">Awaiting demo review</span></div>`).join(''):'<p>No assessment requests yet.</p>'}<a href="#careers" class="text-link">Request skill verification</a><h3 style="margin-top:24px">Verified work records</h3><p>Completed orders and approved quality milestones could build a consent-based work history for independent financing consideration. Financing is not guaranteed.</p><button class="btn btn-outline small" data-action="record" style="margin-top:12px">Add demo work record</button>${state.records.map(x=>`<div class="mini-row"><span>${esc(x)}</span><span class="badge neutral">Self-reported example</span></div>`).join('')}</section><section class="panel"><span class="badge">Friendly progress</span><h2 style="margin-top:10px">Community leaderboard</h2><p>Optional participation. Sample names and scores do not represent real users.</p><label class="checkline"><input id="leaderOpt" type="checkbox" ${state.leader?'checked':''}> Include my demo profile</label><div id="leaderboard"></div></section></div></div>`}
function leaderboard(){let ranks=[['Nasima',680],['Farida',540],['Rokeya',410]];if(state.leader)ranks.push([state.name,state.points]);ranks.sort((a,b)=>b[1]-a[1]);document.querySelector('#leaderboard').innerHTML=ranks.map((r,i)=>`<div class="mini-row"><span class="rank">${i+1}</span><div class="avatar">${esc(r[0][0])}</div><div class="rank-info"><strong>${esc(r[0])}</strong><p>Growth points</p></div><strong>${r[1]}</strong></div>`).join('')}
function route(){
  stopStoryVideos();
  stopVillageStory();
  let path=location.hash.slice(1)||'home';
  // Redirect bookmarks from the discarded intermediate workspace to Learn.
  if(path==='workspace'){location.replace('#learning');return}
  const protectedPages=modules.map(m=>m[0]);
  if(!['home','login','signup',...protectedPages].includes(path))path='home';
  if(protectedPages.includes(path)&&!isSignedIn()){requestAuth({type:'route',path},true);return}
  if(['login','signup'].includes(path)){
    if(isSignedIn()){location.replace('#learning');return}
    document.body.classList.remove('home-page');
    document.body.classList.add('auth-page');
    app.innerHTML=authPage(path==='signup');window.scrollTo(0,0);
    document.title='BinduPara AI — '+(path==='signup'?'Create an account':'Log in');
    return;
  }
  document.body.classList.remove('auth-page');
  const landing=path==='home';
  document.querySelectorAll('nav a').forEach(x=>{const active=x.hash==='#'+path;x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  document.querySelector('#nav').scrollLeft=0;
  document.querySelectorAll('[data-account-link]').forEach(link=>{const label=isSignedIn()?(landing?'Workspace':'My profile'):'Login';link.href=isSignedIn()?(landing?'#learning':'#network'):'#login';link.textContent=label;link.setAttribute('aria-label',label)});
  const fn={home,learning,careers,marketplace,business,bulk,network}[path];
  document.body.classList.toggle('home-page',path==='home');
  const account=document.querySelector('#header-account');
  account.hidden=!isSignedIn();
  app.innerHTML=fn();
  if(path==='home'){window.scrollTo({top:0,behavior:'instant'});initVillageStory()}
  if(path==='marketplace'){document.querySelector('#marketDistrict').value=marketDistrict;renderMarket()}
  if(path==='careers')renderJobs();if(path==='business')businessContent();if(path==='network')leaderboard();
  window.scrollTo({top:0,behavior:'instant'});document.title='BinduPara AI — '+(path==='home'?'Rooted in skill. Growing together.':modules.find(m=>m[0]===path)?.[2]||path);
  if(isSignedIn()&&afterLogin){const action=afterLogin;afterLogin=null;if(action.type==='scroll')requestAnimationFrame(()=>document.getElementById(action.path)?.scrollIntoView({behavior:'smooth'}));if(action.type==='join')requestAnimationFrame(()=>document.querySelector('.story-directory [data-action="join"]')?.click())}
}

function show(html){dialogBody.innerHTML=html;if(!dialog.open)dialog.showModal()}
let toastTimer;function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2700)}
function close(){if(dialog.open)dialog.close()}
function go(path){close();if(location.hash==='#'+path)route();else location.hash=path}
function cart(){const total=state.cart.reduce((a,i)=>a+data[i].price,0);show(`<h2>Your demo basket</h2>${state.cart.length?state.cart.map((i,j)=>`<div class="mini-row"><div><strong>${data[i].product}</strong><p>${currency(data[i].price)}</p></div><button class="btn btn-outline small" data-action="remove" data-index="${j}">Remove</button></div>`).join(''):'<p>Your basket is empty.</p>'}<div class="mini-row"><strong>Total</strong><strong>${currency(total)}</strong></div>${state.cart.length?'<button class="btn btn-dark" data-action="checkout">Simulate checkout</button>':''}<p class="form-note">No payment, order or personal information is sent.</p>`)}
document.addEventListener('click',e=>{const x=e.target.closest('[data-action]');if(!x)return;const a=x.dataset.action,i=Number(x.dataset.index),d=data[i];switch(a){
case'join':show('<div class="eyebrow">Choose your path</div><h2>How would you like to begin?</h2><p>Explore an area that fits your goals.</p><div class="stack" style="margin-top:20px"><button class="btn btn-dark" data-action="go" data-path="learning">Learn a new skill</button><button class="btn btn-outline" data-action="go" data-path="careers">I already have a skill</button><button class="btn btn-outline" data-action="go" data-path="business">Grow my business</button><button class="btn btn-outline" data-action="go" data-path="marketplace">Shop local products</button></div>');break;
case'close':close();break;case'go':go(x.dataset.path);break;case'browse':marketDistrict=x.dataset.district;go('marketplace');break;case'jobs':e.preventDefault();document.querySelector('#jobs')?.scrollIntoView({behavior:'smooth'});break;
case'enroll':show(`<span class="badge clay">${d.district}</span><h2>${d.class}</h2><p>Mentor: ${d.mentor}. This illustrative class includes introductory techniques, practice and feedback; supplies are optional and can be sourced independently.</p><div class="result"><strong>Demo enrollment only.</strong> No real mentor is contacted.</div><button class="btn btn-dark" style="margin-top:18px" data-action="confirmEnroll" data-index="${i}">${state.enrolled.includes(i)?'Already enrolled':'Enroll in demo class'}</button>`);break;
case'confirmEnroll':if(!state.enrolled.includes(i)){state.enrolled.push(i);state.points+=40;save()}close();route();toast('Demo enrollment saved.');break;
case'apply':show(`<h2>${d.job}</h2><p>${d.seller} • ${d.district} • ${d.work}</p><div class="result"><strong>Illustrative pay: ${d.pay}</strong><p>Confirm real pay, safety conditions, schedule and employer identity before accepting any work.</p></div><button class="btn btn-dark" style="margin-top:18px" data-action="confirmApply" data-index="${i}">Save demo application</button>`);break;
case'confirmApply':if(!state.applied.includes(i)){state.applied.push(i);save()}close();route();toast('Demo application saved locally.');break;
case'product':show(`${photo(d.image,d.title)}<h2 style="margin-top:18px">${d.product}</h2><p>${d.seller} • ${d.district}</p><div class="mini-row"><strong>Illustrative price</strong><strong>${currency(d.price)}</strong></div><button class="btn btn-dark" style="width:100%" data-action="add" data-index="${i}">Add to demo basket</button>`);break;
case'add':state.cart.push(i);save();close();route();toast('Added to demo basket.');break;case'cart':cart();break;case'remove':state.cart.splice(i,1);save();cart();document.querySelector('[data-action="cart"]').textContent='Basket ('+state.cart.length+')';break;case'checkout':state.cart=[];save();close();route();toast('Demo checkout completed — no purchase made.');break;
case'tool':businessTab=x.dataset.tool;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tool===businessTab));businessContent();break;
case'editprofile':show(`<h2>Edit demo profile</h2><form id="profileForm"><label><span class="label">Display name (use a fictional name)</span><input name="name" value="${esc(state.name)}" required maxlength="50"></label><button class="btn btn-dark" style="margin-top:16px">Save profile</button></form>`);break;
case'record':show('<h2>Add example work record</h2><p>This will be clearly marked as a self-reported demonstration record.</p><form id="recordForm"><label><span class="label">Project or milestone</span><input name="name" placeholder="Completed a basket collection" required maxlength="100"></label><button class="btn btn-dark" style="margin-top:16px">Save demo record</button></form>');break;
case'copy':navigator.clipboard?.writeText(document.querySelector('#captionText').value).then(()=>toast('Caption copied.')).catch(()=>toast('Select and copy the caption manually.'));break;
}})
document.addEventListener('input',e=>{if(['marketDistrict','marketSearch'].includes(e.target.id)){marketDistrict=document.querySelector('#marketDistrict').value;renderMarket()}if(['jobDistrict','jobSearch'].includes(e.target.id))renderJobs();});
document.addEventListener('change',e=>{if(e.target.id==='leaderOpt'){state.leader=e.target.checked;save();leaderboard()}if(e.target.id==='qualityPhoto'){const f=e.target.files[0];if(f){const image=document.querySelector('#qualityPreview');if(image.src.startsWith('blob:'))URL.revokeObjectURL(image.src);image.src=URL.createObjectURL(f);image.hidden=false}}});
document.addEventListener('submit',e=>{const f=e.target;if(!f.id)return;e.preventDefault();const v=Object.fromEntries(new FormData(f));let out=document.getElementById('businessResult');const result=(el,html)=>{if(el)el.innerHTML='<div class="result">'+html+'</div>'};switch(f.id){
case'learnForm':{let d=data.find(x=>x.skill===v.skill),local=data.find(x=>x.district===v.district);result(document.querySelector('#learnResult'),`<h3>Suggested path: ${esc(v.skill)}</h3><p>${esc(d.title)} is a sample learning option associated with ${esc(d.district)}. Your chosen district is ${esc(v.district)}; a local option to explore is ${esc(local.title)}. You can choose either.</p><p><strong>Access path:</strong> ${v.budget.includes('low-cost')?'Explore a supervised paid apprenticeship or low-cost lesson.':v.budget.includes('sponsored')?'Explore verified sponsored training openings.':'Source supplies independently or from a participating mentor.'}</p><p class="form-note">Illustrative recommendations, not verified openings.</p>`);break}
case'verifyForm':if(!state.verified.includes(v.skill)){state.verified.push(v.skill);state.points+=25;save()}result(document.querySelector('#verifyResult'),`<h3>Review request saved</h3><p>${esc(v.skill)} • ${esc(v.experience)}. In a live system, a mentor reviews sample quality and practical competency. No verified credential awarded.</p>`);break;
case'travelForm':marketDistrict=v.district;document.querySelector('#marketDistrict').value=v.district;document.querySelector('#marketSearch').value='';renderMarket();document.querySelector('#marketResults').scrollIntoView({behavior:'smooth'});break;
case'roadmapForm':result(out,`<h3>Sample roadmap: ${esc(v.skill)}</h3><p>Starting in ${esc(v.district)} with ${currency(v.budget)}.</p><ol><li>Identify local materials and practice one product design.</li><li>Request feedback from a mentor, then prepare a quality sample.</li><li>Check buyer interest and calculate materials, labor and overhead.</li><li>Publish a seller-approved listing and start with confirmed orders.</li><li>Track quality, income and customer feedback before scaling.</li></ol>`);break;
case'priceForm':{let cost=Number(v.materials)+Number(v.labor)+Number(v.other),price=cost*(1+Number(v.margin)/100);result(out,`<h3>Suggested unit price: ${currency(Math.round(price))}</h3><p>Cost: ${currency(cost)} • Markup amount: ${currency(Math.round(price-cost))}</p><p>Confirm buyer demand, fees, delivery and fair compensation before choosing a price.</p>`);break}
case'qualityForm':result(out,`<h3>Inspection checklist • ${esc(v.skill)}</h3><p>ছবি যাচাইয়ের তালিকা — human review recommended.</p><ul>${(v.skill==='Pottery'?['Check for visible cracks and uneven surfaces','Confirm dimensions and stability','Review finish and safe packaging']:v.skill==='Embroidery'?['Check stitch consistency and loose threads','Verify edges and fabric cleanliness','Compare pattern and dimensions with buyer specifications']:['Check finishing and loose fibers','Check size, shape and consistency','Confirm packaging and buyer specifications']).map(x=>'<li>'+x+'</li>').join('')}</ul><p>This checklist does not analyze the photo.</p>`);break;
case'marketingForm':{let caption=window.BinduLanguage.current()==='bn'?`যত্নে হাতে তৈরি। ${window.BinduLanguage.translate(v.district)} থেকে আমাদের ${window.BinduLanguage.translate(v.product)} উপভোগ করুন, দৈনন্দিন সৌন্দর্যের জন্য তৈরি। মূল্য: ${currency(v.price)}। ${window.BinduLanguage.translate(v.audience)}-এর জন্য উপযুক্ত। আরও জানতে আমাদের বার্তা দিন। #BinduPara #MadeInBangladesh`:`Made by hand, with care. Discover our ${v.product} from ${v.district}, crafted for everyday beauty. Price: ${currency(v.price)}. Perfect for ${v.audience.toLowerCase()}. Message us to learn more. #BinduParaAI #MadeInBangladesh`;result(out,`<h3>Your editable caption</h3><textarea id="captionText" rows="5">${esc(caption)}</textarea><button type="button" class="btn btn-outline small" data-action="copy">Copy caption</button><p class="form-note">Review product details, permissions and pricing before posting.</p>`);break}
case'bulkForm':{let d=data.find(x=>x.product===v.product),unit=Number(v.budget)/Number(v.qty);result(document.querySelector('#bulkResult'),`<h3>Sample matching summary</h3><p>${esc(v.product)} • ${esc(v.qty)} units • ${currency(Math.round(unit))} budget per unit.</p><div class="mini-row"><div><strong>${d?d.seller:'Furniture cooperative (illustrative)'}</strong><p>${d?d.district:'District to be confirmed'} • Capacity unverified</p></div><span class="badge neutral">Candidate</span></div><p>Delivery target: ${esc(v.date)}. Confirm actual capacity, production cost, fair pay and transportation before accepting.</p>`);break}
case'profileForm':state.name=v.name.trim()||'Demo artisan';save();close();route();toast('Demo profile updated.');break;
case'recordForm':state.records.push(v.name.trim());save();close();route();toast('Example work record saved.');break;
}});
document.addEventListener('click',e=>{const jump=e.target.closest('[data-scroll]');if(jump)document.getElementById(jump.dataset.scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
// Keep animation responsive and accessible; play visible clips only.
let storyVideoCleanup = () => {};
function stopStoryVideos(){storyVideoCleanup();storyVideoCleanup=()=>{}}
function initStoryVideos(){
  const videos=[...app.querySelectorAll('.story-video')];
  if(!videos.length)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set();
  const visibleEnough=v=>{const r=v.getBoundingClientRect();return Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>Math.min(r.height,innerHeight)*.20};
  const listeners=[];
  const on=(target,event,handler)=>{target.addEventListener(event,handler);listeners.push(()=>target.removeEventListener(event,handler))};
  function sync(v){
    if(visible.has(v)&&!document.hidden&&!reduce.matches){v.muted=true;v.play()?.catch(()=>{});}
    else v.pause();
  }
  function refresh(){videos.forEach(sync)}
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting&&entry.intersectionRatio>=.18)visible.add(entry.target);else visible.delete(entry.target);sync(entry.target)});
  },{threshold:[0,.18,.3]}):null;
  function updateFallback(){videos.forEach(v=>{if(visibleEnough(v))visible.add(v);else visible.delete(v);sync(v)})}
  videos.forEach(v=>{
    v.muted=true;
    const markError=()=>v.classList.add('video-unavailable');
    on(v,'error',markError);
    on(v.querySelector('source'),'error',markError);
    observer?.observe(v);
  });
  if(!observer){on(window,'scroll',updateFallback);on(window,'resize',updateFallback);updateFallback()}
  on(document,'visibilitychange',refresh);
  on(reduce,'change',refresh);
  storyVideoCleanup=()=>{observer?.disconnect();listeners.forEach(remove=>remove());videos.forEach(v=>v.pause())};
}
// Frontend-only demo navigation state. No authentication or real identity verification.
const AUTH_SESSION='bindupara-demo-auth-v1';
const AUTH_PENDING='bindupara-demo-next-v1';
// These public, fictional demonstration values are not personal credentials.
const DEMO_USERNAME='demo@example.com';
const DEMO_PASSWORD='BinduDemo123!';
let afterLogin=null;
function isSignedIn(){return sessionStorage.getItem(AUTH_SESSION)==='yes'}
function getPending(){try{return JSON.parse(sessionStorage.getItem(AUTH_PENDING)||'null')}catch{return null}}
function requestAuth(target,replace=false){
  sessionStorage.setItem(AUTH_PENDING,JSON.stringify(target));
  if(replace)location.replace('#login');else if(location.hash!=='#login')location.hash='login';else route();
}
function authPage(signup){
  const target=getPending();
  const requested=target?.type==='route'?modules.find(m=>m[0]===target.path)?.[2]:null;
  return `<section class="auth-screen" aria-labelledby="auth-title">
  <div class="auth-language lang-switch" role="group" aria-label="Language"><button type="button" data-lang="en" lang="en" aria-pressed="true">English</button><button type="button" data-lang="bn" lang="bn" aria-pressed="false">বাংলা</button></div><a class="auth-back" href="#home" data-auth-back><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12 4 6 10l6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Back to home</a>
  <div class="auth-layout">
   <div class="auth-card">
    <div class="auth-brand" aria-label="BinduPara"><span class="brand-symbol" aria-hidden="true"></span><span class="brand-label"><span class="brand-wordmark" aria-hidden="true"></span><small lang="bn" data-no-translate>বিন্দুপাড়া</small></span></div>
    <div class="auth-intro"><span class="auth-kicker">✺ &nbsp; YOUR JOURNEY STARTS HERE</span><h1 id="auth-title">${signup?'Create an account':'Welcome back.'}</h1><p>${signup?'Take the first step toward new skills and opportunities.':'Sign in to continue your journey with BinduPara.'}</p></div>
    <div class="auth-tabs" aria-label="Account options"><a href="#login" class="${!signup?'active':''}" ${!signup?'aria-current="page"':''}>Log in</a><a href="#signup" class="${signup?'active':''}" ${signup?'aria-current="page"':''}>Sign up</a></div>
    ${requested?`<p class="auth-next">Continue to <strong>${esc(requested)}</strong> after signing in.</p>`:''}
    <form id="authForm" data-mode="${signup?'signup':'login'}" novalidate autocomplete="off">
      <p class="auth-prefill-note"><strong>Judges' demo</strong><span>Demo details are prefilled. Just click the button below.</span></p>
      <label for="auth-username">Mobile number or email</label>
      <input id="auth-username" name="username" type="text" value="${DEMO_USERNAME}" readonly placeholder="e.g. demo@example.com" autocomplete="off" required maxlength="160" spellcheck="false">
      <label for="auth-password">${signup?'Create password':'Password'}</label>
      <div class="auth-pass"><input id="auth-password" name="password" type="password" value="${DEMO_PASSWORD}" readonly placeholder="${signup?'At least 8 characters':'Enter demo password'}" required maxlength="128" autocomplete="off"><button type="button" class="auth-show" data-password="auth-password" aria-label="Show password">Show</button></div>
      ${signup?`<label for="auth-confirm">Confirm password</label><div class="auth-pass"><input id="auth-confirm" name="confirm" type="password" value="${DEMO_PASSWORD}" readonly placeholder="Re-enter password" required maxlength="128" autocomplete="off"><button type="button" class="auth-show" data-password="auth-confirm" aria-label="Show confirmation password">Show</button></div>`:''}
      <p id="auth-error" class="auth-error" role="alert" hidden></p>
      <button type="submit" class="auth-submit">${signup?'Sign up':'Log in'}</button>
    </form>
    <p class="auth-note">Demo only. The prefilled account works on both tabs; no real account is created. Do not use your actual email or password.</p>
    <p class="auth-switch">${signup?'Already have an account? <a href="#login">Log in</a>':'New to BinduPara? <a href="#signup">Sign up</a>'}</p>
   </div>
  </div><div class="auth-footer">Rooted in community. Growing together.</div>
 </section>`;
}
function finishAuth(){
  sessionStorage.setItem(AUTH_SESSION,'yes');
  const pending=getPending();sessionStorage.removeItem(AUTH_PENDING);
  if(pending?.type==='route'&&modules.some(m=>m[0]===pending.path)){go(pending.path);return}
  // General login/signup opens the original learning and mentorship page.
  // A feature CTA keeps its original destination after authentication.
  afterLogin=null;
  go('learning');
}
// Round 1 only: clicking either demo form opens the mock interface.
// No authentication, credential validation, storage, account creation or network requests.
function submitAuth(form){
  finishAuth();
}
document.addEventListener('submit',e=>{if(e.target.id==='authForm'){e.preventDefault();e.stopImmediatePropagation();submitAuth(e.target)}},true);
document.addEventListener('click',e=>{
  const target=e.target.closest('button,a');
  if(!target)return;
  if(target.matches('[data-opening-scroll]')){e.preventDefault();document.querySelector('.site-header').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
  if(target.matches('[data-auth-back]')){sessionStorage.removeItem(AUTH_PENDING);return}
  if(target.matches('[data-password]')){const field=document.getElementById(target.dataset.password),show=field.type==='password';field.type=show?'text':'password';target.textContent=show?'Hide':'Show';target.setAttribute('aria-label',(show?'Hide':'Show')+(field.id==='auth-confirm'?' confirmation password':' password'));return}
  if(target.matches('[data-auth-demo]')){finishAuth();return}
  if(target.dataset.action==='signout'){
    e.preventDefault();e.stopImmediatePropagation();sessionStorage.removeItem(AUTH_SESSION);sessionStorage.removeItem(AUTH_PENDING);afterLogin=null;go('home');toast('Signed out of the demo.');return
  }
  if(document.body.classList.contains('home-page')&&(target.dataset.landingStop||target.matches('.site-header .brand'))){
    e.preventDefault();e.stopImmediatePropagation();
    const requestedStop=target.dataset.landingStop||'chapter-opening';
    const stop=requestedStop==='chapter-bulk'&&matchMedia('(max-width:850px)').matches?'directory-bulk':requestedStop;
    document.getElementById(stop)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    return;
  }
  if(target.matches('[data-account-link][href="#login"]'))sessionStorage.removeItem(AUTH_PENDING);
  if(isSignedIn()||!document.body.classList.contains('home-page'))return;
  // Keep the landing navigation and language switch accessible to visitors.
  if(target.matches('[data-lang]')||target.getAttribute('href')==='#home')return;
  let pending;
  const href=target.getAttribute('href');
  if(target.dataset.featureRoute&&modules.some(m=>m[0]===target.dataset.featureRoute))pending={type:'route',path:target.dataset.featureRoute};
  else if(href?.startsWith('#')&&modules.some(m=>m[0]===href.slice(1)))pending={type:'route',path:href.slice(1)};
  else if(target.dataset.scroll)pending={type:'scroll',path:target.dataset.scroll};
  else if(target.dataset.action==='join')pending={type:'join'};
  if(pending){e.preventDefault();e.stopImmediatePropagation();requestAuth(pending)}
},true);
window.addEventListener('hashchange',route);route();
