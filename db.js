// ═══════════════════════════════════════════════════════════════════
//  NEWSMANIA v3.2 · db.js  — Engine · ML · Data · News Fetcher
//  Adithya AG · 23DBCAD004 · CMR University BCA Data Science
// ═══════════════════════════════════════════════════════════════════

var NM_CONFIG = {
  GNEWS_KEY: 'd6b3ce80368c72b11de2899b8f9477cc',
  NEWS_KEY:  'd9237dba65c948a7ba04ebb71b33827b',
  CACHE_TTL: 25 * 60 * 1000,
  VERSION:   '3.2.0'
};

// ── CORS PROXY (tries each in order) ─────────────────────────────────
async function proxyFetch(rawUrl, ms) {
  ms = ms || 8000;
  var proxies = [
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(rawUrl),
    'https://corsproxy.io/?' + encodeURIComponent(rawUrl),
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(rawUrl)
  ];
  for (var i = 0; i < proxies.length; i++) {
    try {
      var ctrl = new AbortController();
      var tid = setTimeout(function(){ ctrl.abort(); }, ms);
      var r = await fetch(proxies[i], { signal: ctrl.signal });
      clearTimeout(tid);
      if (!r.ok) continue;
      var txt = await r.text();
      return JSON.parse(txt);
    } catch(e) {}
  }
  return null;
}

// ── SOURCE REPUTATION DB (60+ outlets) ───────────────────────────────
var NM_SOURCE_DB = {
  'reuters.com':90,'bbc.com':89,'bbc.co.uk':88,'apnews.com':90,'bloomberg.com':85,
  'nytimes.com':84,'theguardian.com':83,'wsj.com':83,'economist.com':88,'ft.com':85,
  'washingtonpost.com':82,'time.com':80,'forbes.com':77,'ndtv.com':74,'thehindu.com':79,
  'hindustantimes.com':73,'timesofindia.indiatimes.com':72,'indianexpress.com':78,
  'livemint.com':76,'economictimes.indiatimes.com':77,'businesstoday.in':72,
  'cnbc.com':78,'cnn.com':73,'abc.com':76,'cbsnews.com':78,'nbcnews.com':75,
  'techcrunch.com':79,'theverge.com':78,'wired.com':82,'arstechnica.com':80,
  'zdnet.com':75,'venturebeat.com':73,'engadget.com':74,'gizmodo.com':68,
  'buzzfeed.com':45,'huffpost.com':55,'breitbart.com':20,'infowars.com':5,
  'dailymail.co.uk':38,'nypost.com':48,'foxnews.com':56,'msnbc.com':58,
  'rt.com':25,'sputniknews.com':18,'naturalnews.com':8,
  'sciencedaily.com':85,'nature.com':95,'sciencemag.org':94,'who.int':92,'cdc.gov':91,'nih.gov':93,
  'aljazeera.com':72,'moneycontrol.com':74,'zeenews.india.com':65,'news18.com':67,
  'firstpost.com':70,'scroll.in':73,'thewire.in':72,'deccanherald.com':70,
  'financialexpress.com':76,'business-standard.com':78,'cnbctv18.com':74,
  'cricbuzz.com':80,'espncricinfo.com':82,'axios.com':80,'theatlantic.com':82
};

// ── NLP FAKE PATTERNS ────────────────────────────────────────────────
var NM_FAKE_PATTERNS = [
  {re:/\b(BREAKING|SHOCKING|EXPOSED|BOMBSHELL|LEAKED|CENSORED)\b/i,  w:15, label:'Sensational keyword'},
  {re:/\b(you won't believe|they don't want you|deep state)\b/i,     w:20, label:'Conspiracy phrase'},
  {re:/\b(miracle cure|conspiracy|hoax|false flag)\b/i,              w:18, label:'Conspiracy term'},
  {re:/!{2,}/,                                                        w:10, label:'Excessive exclamation'},
  {re:/[A-Z]{8,}/,                                                    w:12, label:'ALL-CAPS text'},
  {re:/\b(must see|share before|goes viral)\b/i,                      w:15, label:'Viral bait'},
  {re:/\b(100%|proven|guaranteed|scientists hate)\b/i,                w:14, label:'Absolute claim'},
  {re:/\b(URGENT|ALERT)\b/i,                                          w:10, label:'Urgency bait'}
];

// ── ML ENGINE ─────────────────────────────────────────────────────────
function nmRunML(article) {
  var srcScore = 55, srcMatched = 'unknown';
  var url = (article.url || article.link || '');
  var domain = url.replace(/https?:\/\/(www\.)?/, '').split('/')[0].toLowerCase();
  for (var d in NM_SOURCE_DB) {
    if (domain.indexOf(d) !== -1) { srcScore = NM_SOURCE_DB[d]; srcMatched = d; break; }
  }
  var title = article.title || '';
  var nlpPenalty = 0, nlpFlags = [];
  NM_FAKE_PATTERNS.forEach(function(p){ if(p.re.test(title)){nlpPenalty+=p.w;nlpFlags.push(p.label);} });
  if (title.split(' ').length < 4) nlpPenalty += 8;
  var caps = title.match(/\b[A-Z]{4,}\b/g) || [];
  nlpPenalty += caps.length * 5;
  var nlpScore = Math.max(0, 100 - nlpPenalty);
  var urlScore = 60;
  if (url.indexOf('https') === 0) urlScore += 15;
  if (/\.(gov|edu)/.test(domain)) urlScore += 25;
  if (/\.org/.test(domain)) urlScore += 8;
  if (/clickbait|viral|shock/.test(url)) urlScore -= 25;
  urlScore = Math.min(100, Math.max(0, urlScore));
  var total = Math.round(srcScore * 0.45 + nlpScore * 0.35 + urlScore * 0.20);
  var sname = (article.source && article.source.name) ? article.source.name : srcMatched;
  var aiAnalysis = srcScore >= 80
    ? '"' + sname + '" is a highly reputable outlet (score: ' + srcScore + '/100), strongly supporting credibility.'
    : srcScore >= 60
    ? 'The source has moderate credibility (' + srcScore + '/100). Cross-reference before sharing.'
    : 'Low-credibility source (' + srcScore + '/100). Verify with trusted publishers.';
  if (nlpFlags.length) aiAnalysis += ' Flags: ' + nlpFlags.slice(0,3).join(', ') + '.';
  return { total:total, srcScore:srcScore, nlpScore:nlpScore, urlScore:urlScore, domain:domain, nlpFlags:nlpFlags, aiAnalysis:aiAnalysis };
}
function nmGetVerdict(score) {
  if (score >= 70) return { text:'Likely Credible',    icon:'✅', cls:'credible', color:'#10b981' };
  if (score >= 45) return { text:'Needs Verification', icon:'⚠️', cls:'neutral',  color:'#f59e0b' };
  return              { text:'Potential Fake News', icon:'🚨', cls:'fake',     color:'#f43f5e' };
}
function nmBuildSummary(article) {
  var title = article.title || '';
  var desc = ((article.description || article.content || '').replace(/\[.*?\]/g,'')).trim();
  var src = (article.source && article.source.name) ? article.source.name : 'the publisher';
  var dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})
    : 'recently';
  var score = nmRunML(article);
  var verdict = nmGetVerdict(score.total);
  var body = 'According to ' + src + ' (' + dateStr + '): ' + title + '. '
    + (desc || 'This article covers developments related to "' + title.split(' ').slice(0,5).join(' ') + '".') + ' '
    + 'NEWSMANIA ML scores this ' + score.total + '/100 — ' + verdict.text
    + ' (Source: ' + score.srcScore + '/100, NLP: ' + score.nlpScore + '/100, URL: ' + score.urlScore + '/100). '
    + 'Read the complete story through the source link.';
  return { body:body, score:score, verdict:verdict };
}

// ── MOCK DATA (rich fallback — all categories) ────────────────────────
var NM_MOCK = {
  general:[
    {title:"India unveils bold climate action plan at G20 summit",description:"India announced a comprehensive climate action roadmap pledging net-zero by 2070 while expanding renewable energy capacity to 500 GW.",url:"https://thehindu.com/news/climate",urlToImage:"https://picsum.photos/seed/g1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"The Hindu"}},
    {title:"Supreme Court delivers landmark electoral bonds ruling",description:"The Supreme Court's unanimous ruling on electoral bonds has far-reaching implications for political funding transparency in India.",url:"https://indianexpress.com/article/electoral",urlToImage:"https://picsum.photos/seed/g2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"Indian Express"}},
    {title:"RBI holds interest rates steady amid global uncertainty",description:"India's monetary policy committee voted to keep the repo rate unchanged as inflation shows signs of moderation at 4.8%.",url:"https://livemint.com/news/rbi",urlToImage:"https://picsum.photos/seed/g3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"Livemint"}},
    {title:"Delhi Metro Phase IV opens three major new corridors",description:"Delhi Metro Rail Corporation began operations on three new corridors, adding 60 km and 45 stations to the network.",url:"https://ndtv.com/metro",urlToImage:"https://picsum.photos/seed/g4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"NDTV"}},
    {title:"India-UAE sign major bilateral trade agreement",description:"India and UAE signed a trade agreement expected to boost bilateral trade to $100 billion over five years.",url:"https://economictimes.indiatimes.com/trade",urlToImage:"https://picsum.photos/seed/g5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Economic Times"}},
    {title:"ISRO reveals Chandrayaan-4 mission details",description:"ISRO shared detailed plans for the Chandrayaan-4 mission that will attempt to return lunar samples to Earth.",url:"https://thehindu.com/isro",urlToImage:"https://picsum.photos/seed/g7/600/350",publishedAt:new Date(Date.now()-25200000).toISOString(),source:{name:"The Hindu"}},
    {title:"IMF revises India GDP growth forecast upward to 7.4%",description:"The International Monetary Fund revised India's GDP growth forecast to 7.4%, citing strong domestic demand.",url:"https://financialexpress.com/gdp",urlToImage:"https://picsum.photos/seed/g8/600/350",publishedAt:new Date(Date.now()-28800000).toISOString(),source:{name:"Financial Express"}},
    {title:"Government launches EV subsidy scheme under FAME-III",description:"The central government announced an enhanced EV subsidy scheme to support electric two-wheelers and commercial vehicles.",url:"https://business-standard.com/ev",urlToImage:"https://picsum.photos/seed/g9/600/350",publishedAt:new Date(Date.now()-32400000).toISOString(),source:{name:"Business Standard"}}
  ],
  technology:[
    {title:"Google unveils Gemini Ultra 2.0 with breakthrough reasoning",description:"Google DeepMind announced Gemini Ultra 2.0 with major advances in mathematical reasoning, coding, and scientific problem-solving.",url:"https://techcrunch.com/gemini",urlToImage:"https://picsum.photos/seed/t1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"TechCrunch"}},
    {title:"Apple Intelligence expands to 40 countries with new features",description:"Apple's AI suite rolls out globally with enhanced writing tools, smarter Siri, and deep AI integration across all devices.",url:"https://theverge.com/apple",urlToImage:"https://picsum.photos/seed/t2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"The Verge"}},
    {title:"Microsoft deploys 100,000 AI chips in new Azure datacenter",description:"Microsoft completed one of the world's largest AI compute clusters using custom Maia 100 chips at its Phoenix facility.",url:"https://wired.com/microsoft",urlToImage:"https://picsum.photos/seed/t3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"Wired"}},
    {title:"ISRO NavIC navigation system achieves global compatibility",description:"India's NavIC satellite navigation system achieved compatibility with smartphones worldwide, enabling global civilian use.",url:"https://thehindu.com/navic",urlToImage:"https://picsum.photos/seed/t4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"The Hindu"}},
    {title:"Reliance Jio launches 5G home broadband at Rs 599/month",description:"Jio's 5G fixed wireless access plan promises 1 Gbps speeds and directly challenges existing broadband providers.",url:"https://indianexpress.com/jio",urlToImage:"https://picsum.photos/seed/t5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Indian Express"}},
    {title:"OpenAI launches GPT-5 with real-time multimodal reasoning",description:"OpenAI's latest model features dramatically improved reasoning, near-instant voice response, and persistent memory.",url:"https://techcrunch.com/openai",urlToImage:"https://picsum.photos/seed/t6/600/350",publishedAt:new Date(Date.now()-21600000).toISOString(),source:{name:"TechCrunch"}},
    {title:"IIT Bombay spinout raises $50M for quantum computing chip",description:"A deep-tech startup from IIT Bombay alumni raised $50 million to commercialise its photonic quantum computing chip.",url:"https://moneycontrol.com/startup",urlToImage:"https://picsum.photos/seed/t7/600/350",publishedAt:new Date(Date.now()-25200000).toISOString(),source:{name:"Moneycontrol"}}
  ],
  business:[
    {title:"Sensex crosses 80,000 milestone on strong FII inflows",description:"BSE Sensex crossed 80,000 as foreign investors poured over Rs 15,000 crore in a single trading session.",url:"https://economictimes.indiatimes.com/sensex",urlToImage:"https://picsum.photos/seed/b1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"Economic Times"}},
    {title:"Reliance Industries Q4 profit rises 18% to Rs 21,243 crore",description:"Reliance Industries reported strong quarterly performance driven by Jio, Retail and O2C segment growth.",url:"https://livemint.com/reliance",urlToImage:"https://picsum.photos/seed/b2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"Livemint"}},
    {title:"Tata Group to invest Rs 90,000 crore in semiconductor fab",description:"Tata Group got approval to set up India's first fully integrated semiconductor fabrication facility in Gujarat.",url:"https://business-standard.com/tata",urlToImage:"https://picsum.photos/seed/b3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"Business Standard"}},
    {title:"UPI crosses 15 billion transactions in a single month",description:"India's UPI set a world record for digital payment transactions, processing over 15 billion in one calendar month.",url:"https://financialexpress.com/upi",urlToImage:"https://picsum.photos/seed/b4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"Financial Express"}},
    {title:"India startup ecosystem raises $2.5B in Q1 2025",description:"Indian startups raised $2.5 billion in Q1 2025 with fintech, AI, and clean energy leading the resurgence.",url:"https://moneycontrol.com/startup",urlToImage:"https://picsum.photos/seed/b5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Moneycontrol"}},
    {title:"RBI digital rupee sees 1 million daily transactions",description:"The RBI's e-RUPI central bank digital currency crossed 1 million transactions per day ahead of earlier projections.",url:"https://cnbctv18.com/rbi",urlToImage:"https://picsum.photos/seed/b6/600/350",publishedAt:new Date(Date.now()-21600000).toISOString(),source:{name:"CNBC TV18"}}
  ],
  entertainment:[
    {title:"Pushpa 2 shatters box office records with Rs 1800 crore",description:"Allu Arjun's Pushpa 2: The Rule became the highest-grossing Indian film ever, collecting Rs 1800 crore worldwide.",url:"https://ndtv.com/pushpa",urlToImage:"https://picsum.photos/seed/e1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"NDTV"}},
    {title:"Netflix India announces 12 original series for 2025",description:"Netflix India unveiled its packed content slate including thrillers, dramas, and comedies featuring top Bollywood talent.",url:"https://hindustantimes.com/netflix",urlToImage:"https://picsum.photos/seed/e2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"Hindustan Times"}},
    {title:"AR Rahman wins Grammy for AI-collaborated film score",description:"Oscar-winning AR Rahman received a Grammy for his AI-assisted orchestral score blending Indian classical and electronic music.",url:"https://thehindu.com/rahman",urlToImage:"https://picsum.photos/seed/e3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"The Hindu"}},
    {title:"Deepika Padukone becomes global ambassador for Dior",description:"Deepika Padukone is the first Indian actress to serve as global ambassador for French luxury house Dior.",url:"https://ndtv.com/deepika",urlToImage:"https://picsum.photos/seed/e4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"NDTV"}},
    {title:"Amazon Prime Video bags streaming rights for IPL 2026",description:"Amazon secured a landmark digital streaming deal for IPL 2026, reshaping how Indian cricket is consumed online.",url:"https://indianexpress.com/ipl-streaming",urlToImage:"https://picsum.photos/seed/e5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Indian Express"}}
  ],
  health:[
    {title:"AIIMS develops low-cost cancer diagnostic kit for rural India",description:"AIIMS New Delhi developed an affordable diagnostic kit detecting early-stage cervical and breast cancer in remote areas.",url:"https://thehindu.com/aiims",urlToImage:"https://picsum.photos/seed/h1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"The Hindu"}},
    {title:"India mRNA tuberculosis vaccine enters Phase III trials",description:"Serum Institute advanced its mRNA-based TB vaccine to Phase III clinical trials, potentially revolutionising TB prevention.",url:"https://ndtv.com/tb-vaccine",urlToImage:"https://picsum.photos/seed/h2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"NDTV"}},
    {title:"WHO reports 40% decline in global malaria deaths",description:"The WHO reported a 40% decline in malaria deaths over the past decade, attributing success to new vaccine programmes.",url:"https://who.int/malaria",urlToImage:"https://picsum.photos/seed/h3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"WHO"}},
    {title:"Ayushman Bharat expanded to cover 10 crore more families",description:"The government expanded the Ayushman Bharat health insurance scheme to additional vulnerable populations across India.",url:"https://hindustantimes.com/ayushman",urlToImage:"https://picsum.photos/seed/h4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"Hindustan Times"}},
    {title:"Lancet study links air pollution to 20% rise in childhood asthma",description:"A landmark Lancet study linked rising air pollution in Indian cities to a significant increase in childhood asthma cases.",url:"https://indianexpress.com/asthma",urlToImage:"https://picsum.photos/seed/h5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Indian Express"}}
  ],
  science:[
    {title:"ISRO Gaganyaan crew completes final cosmonaut training",description:"India's first astronaut crew for Gaganyaan completed final training at the Gagarin Cosmonaut Training Center in Russia.",url:"https://thehindu.com/gaganyaan",urlToImage:"https://picsum.photos/seed/s1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"The Hindu"}},
    {title:"Scientists confirm water ice deposits in Moon polar craters",description:"NASA and ISRO jointly confirmed significant water ice deposits in permanently shadowed regions of the Moon's south pole.",url:"https://sciencedaily.com/moon",urlToImage:"https://picsum.photos/seed/s2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"Science Daily"}},
    {title:"IIT Madras creates plastic from seaweed that dissolves in water",description:"IIT Madras researchers developed a fully biodegradable plastic from red seaweed that dissolves in seawater in 30 days.",url:"https://indianexpress.com/iit",urlToImage:"https://picsum.photos/seed/s3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"Indian Express"}},
    {title:"James Webb Telescope photographs earliest galaxy ever seen",description:"NASA's JWST captured a galaxy formed just 290 million years after the Big Bang, setting a new cosmic distance record.",url:"https://sciencedaily.com/jwst",urlToImage:"https://picsum.photos/seed/s4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"Science Daily"}},
    {title:"CERN breaks record with most precise Higgs boson measurement",description:"CERN physicists achieved the most precise Higgs boson mass measurement ever, confirming the Standard Model of physics.",url:"https://nature.com/higgs",urlToImage:"https://picsum.photos/seed/s5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Nature"}}
  ],
  sports:[
    {title:"Virat Kohli scores 51st Test century in Perth masterclass",description:"Virat Kohli's commanding century at Perth cements his legacy as one of Test cricket's greatest batsmen of all time.",url:"https://cricbuzz.com/kohli",urlToImage:"https://picsum.photos/seed/sp1/600/350",publishedAt:new Date(Date.now()-3600000).toISOString(),source:{name:"Cricbuzz"}},
    {title:"Neeraj Chopra wins World Athletics Championship gold again",description:"Neeraj Chopra defended his World Athletics title with a stunning 89.45m throw to claim gold in Tokyo.",url:"https://espncricinfo.com/neeraj",urlToImage:"https://picsum.photos/seed/sp2/600/350",publishedAt:new Date(Date.now()-7200000).toISOString(),source:{name:"ESPN Cricinfo"}},
    {title:"Mumbai Indians clinch IPL 2025 title in last-ball thriller",description:"Mumbai Indians claimed their sixth IPL title in a dramatic last-ball finish against Rajasthan Royals in Ahmedabad.",url:"https://cricbuzz.com/ipl",urlToImage:"https://picsum.photos/seed/sp3/600/350",publishedAt:new Date(Date.now()-10800000).toISOString(),source:{name:"Cricbuzz"}},
    {title:"India qualify for FIFA World Cup 2026 for first time in history",description:"India's national football team qualified for the 2026 FIFA World Cup after a stunning playoff victory.",url:"https://ndtv.com/football",urlToImage:"https://picsum.photos/seed/sp4/600/350",publishedAt:new Date(Date.now()-14400000).toISOString(),source:{name:"NDTV"}},
    {title:"PV Sindhu announces comeback targeting Paris Olympics medal",description:"PV Sindhu confirmed her return to competitive play aiming to add a third Olympic medal in Paris.",url:"https://hindustantimes.com/sindhu",urlToImage:"https://picsum.photos/seed/sp5/600/350",publishedAt:new Date(Date.now()-18000000).toISOString(),source:{name:"Hindustan Times"}}
  ]
};

// ── NEWS FETCHER ──────────────────────────────────────────────────────
var GNEWS_TOPICS = {
  general:'breaking-news', technology:'technology', business:'business',
  entertainment:'entertainment', health:'health', science:'science', sports:'sports'
};

var NM_NEWS = {
  fetch: async function(cat, q, force) {
    cat = cat || 'general';
    var ck = 'nm_' + cat + '_' + (q || '');
    if (!force) {
      try {
        var c = JSON.parse(localStorage.getItem(ck) || 'null');
        if (c && Date.now() - c.ts < NM_CONFIG.CACHE_TTL) return c.data;
      } catch(e) {}
    }

    var articles = [];

    // Strategy 1: GNews top-headlines via CORS proxy
    try {
      var topic = GNEWS_TOPICS[cat] || 'breaking-news';
      var qPart = q ? ('&q=' + encodeURIComponent(q)) : '';
      var gnUrl = 'https://gnews.io/api/v4/top-headlines?topic=' + topic + '&lang=en&country=in&max=20' + qPart + '&apikey=' + NM_CONFIG.GNEWS_KEY;
      var gd = await proxyFetch(gnUrl, 9000);
      if (gd && Array.isArray(gd.articles) && gd.articles.length > 0) {
        articles = gd.articles.map(function(a) {
          return { title:a.title, description:a.description, url:a.url, urlToImage:a.image, publishedAt:a.publishedAt, source:{name:(a.source&&a.source.name)?a.source.name:'GNews'}, content:a.content };
        });
      }
    } catch(e) {}

    // Strategy 2: NewsAPI via CORS proxy
    if (articles.length < 5) {
      try {
        var naUrl;
        if (q) {
          naUrl = 'https://newsapi.org/v2/everything?q=' + encodeURIComponent(q) + '&language=en&sortBy=publishedAt&pageSize=20&apiKey=' + NM_CONFIG.NEWS_KEY;
        } else {
          var catPart = (cat !== 'general') ? ('&category=' + cat) : '';
          naUrl = 'https://newsapi.org/v2/top-headlines?language=en' + catPart + '&pageSize=20&apiKey=' + NM_CONFIG.NEWS_KEY;
        }
        var nd = await proxyFetch(naUrl, 9000);
        if (nd && Array.isArray(nd.articles)) {
          var clean = nd.articles.filter(function(a){ return a.title && a.title.indexOf('[Removed]')===-1 && a.url; });
          articles = articles.concat(clean);
        }
      } catch(e) {}
    }

    // Strategy 3: GNews keyword search
    if (articles.length < 5 && !q) {
      try {
        var fbMap = {general:'India news today',technology:'technology AI innovation India',business:'stock market economy India',entertainment:'Bollywood movies OTT',health:'health medicine India',science:'science space ISRO discovery',sports:'cricket IPL sports India'};
        var fbQ = fbMap[cat] || 'India today';
        var gnUrl2 = 'https://gnews.io/api/v4/search?q=' + encodeURIComponent(fbQ) + '&lang=en&max=20&apikey=' + NM_CONFIG.GNEWS_KEY;
        var gd2 = await proxyFetch(gnUrl2, 9000);
        if (gd2 && Array.isArray(gd2.articles)) {
          var extra = gd2.articles.map(function(a){ return {title:a.title,description:a.description,url:a.url,urlToImage:a.image,publishedAt:a.publishedAt,source:{name:(a.source&&a.source.name)?a.source.name:'GNews'}}; });
          articles = articles.concat(extra);
        }
      } catch(e) {}
    }

    // Dedup + sort
    var seen = {};
    articles = articles.filter(function(a){
      var k = (a.url||'')+(a.title||'').slice(0,50);
      if(seen[k]||!a.title||!a.url) return false;
      seen[k]=1; return true;
    }).sort(function(a,b){ return new Date(b.publishedAt||0)-new Date(a.publishedAt||0); }).slice(0,30);

    // Fallback to mock data
    if (articles.length < 3) {
      articles = (NM_MOCK[cat]||NM_MOCK.general).map(function(a){ return Object.assign({},a,{_mock:true}); });
      nmToast('Showing demo articles — check internet or use local server','warn');
    }

    if (articles.length && !articles[0]._mock) {
      try { localStorage.setItem(ck, JSON.stringify({ts:Date.now(),data:articles})); } catch(e) {}
    }
    return articles;
  }
};

// ── STOCK ENGINE ──────────────────────────────────────────────────────
var NM_STOCKS = {
  SYMBOLS:[
    {sym:'RELIANCE.NS',name:'Reliance Industries',sector:'Energy'},
    {sym:'TCS.NS',name:'Tata Consultancy',sector:'IT'},
    {sym:'HDFCBANK.NS',name:'HDFC Bank',sector:'Banking'},
    {sym:'INFY.NS',name:'Infosys',sector:'IT'},
    {sym:'ICICIBANK.NS',name:'ICICI Bank',sector:'Banking'},
    {sym:'WIPRO.NS',name:'Wipro',sector:'IT'},
    {sym:'TATAMOTORS.NS',name:'Tata Motors',sector:'Auto'},
    {sym:'ADANIPORTS.NS',name:'Adani Ports',sector:'Infra'},
    {sym:'SUNPHARMA.NS',name:'Sun Pharma',sector:'Pharma'},
    {sym:'BAJFINANCE.NS',name:'Bajaj Finance',sector:'NBFC'},
    {sym:'MARUTI.NS',name:'Maruti Suzuki',sector:'Auto'},
    {sym:'LTIM.NS',name:'LTIMindtree',sector:'IT'}
  ],
  INDICES:[
    {sym:'^NSEI',name:'NIFTY 50',color:'#3b82f6'},
    {sym:'^BSESN',name:'SENSEX',color:'#10b981'},
    {sym:'^NSEBANK',name:'NIFTY BANK',color:'#f59e0b'},
    {sym:'^CNXIT',name:'NIFTY IT',color:'#8b5cf6'}
  ],
  BASE:{
    'RELIANCE.NS':2945,'TCS.NS':3756,'HDFCBANK.NS':1621,'INFY.NS':1482,
    'ICICIBANK.NS':1102,'WIPRO.NS':468,'TATAMOTORS.NS':912,'ADANIPORTS.NS':1287,
    'SUNPHARMA.NS':1624,'BAJFINANCE.NS':6840,'MARUTI.NS':11240,'LTIM.NS':5120,
    '^NSEI':22483,'^BSESN':73953,'^NSEBANK':48220,'^CNXIT':33615
  },
  _cache:{},
  fetchQuote: async function(sym) {
    if (this._cache[sym] && Date.now()-this._cache[sym].ts < 5*60*1000) return this._cache[sym].data;
    var rawUrl = 'https://query1.finance.yahoo.com/v8/finance/chart/'+sym+'?interval=1d&range=5d';
    var data = await proxyFetch(rawUrl, 6000);
    if (data) {
      try {
        var res = data&&data.chart&&data.chart.result&&data.chart.result[0];
        if (res) {
          var meta=res.meta;
          var price=+(meta.regularMarketPrice||meta.previousClose).toFixed(2);
          var prev=+(meta.previousClose||meta.chartPreviousClose).toFixed(2);
          var change=+(price-prev).toFixed(2);
          var pct=+((change/(prev||1))*100).toFixed(2);
          var closes=(res.indicators&&res.indicators.quote&&res.indicators.quote[0]&&res.indicators.quote[0].close)||[];
          var hist=closes.filter(function(v){return v!=null;}).slice(-10);
          var result={price:price,prev:prev,change:change,pct:pct,hist:hist,live:true,sym:sym};
          this._cache[sym]={ts:Date.now(),data:result};
          return result;
        }
      } catch(e){}
    }
    return this._mock(sym);
  },
  _mock: function(sym) {
    var base=this.BASE[sym]||1000;
    var day=Math.floor(Date.now()/86400000);
    var s=(Math.sin(day*9301+sym.charCodeAt(0)*49297)*0.5+0.5);
    var r=(s-0.5)*0.05;
    var price=+(base*(1+r)).toFixed(2);
    var change=+(price-base).toFixed(2);
    var pct=+((change/base)*100).toFixed(2);
    var hist=[];
    for(var i=0;i<10;i++){var si=(Math.sin((day-9+i)*9301+sym.charCodeAt(0)*49297)*0.5+0.5);hist.push(+(base*(1+(si-0.5)*0.05)).toFixed(2));}
    return {price:price,prev:base,change:change,pct:pct,hist:hist,live:false,sym:sym};
  },
  getMarketStatus: function() {
    var ist=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));
    var tot=ist.getHours()*60+ist.getMinutes(),dow=ist.getDay();
    if(dow<1||dow>5) return {status:'Closed (Weekend)',open:false};
    if(tot>=540&&tot<555) return {status:'Pre-Open Session',open:false};
    if(tot>=555&&tot<=930) return {status:'Market Open',open:true};
    return {status:'Market Closed',open:false};
  },
  fmt: function(n) {
    if(!n&&n!==0) return '₹—';
    return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2});
  }
};

// ── DATA STORE ────────────────────────────────────────────────────────
var NM_DB = {
  getUsers:      function(){return JSON.parse(localStorage.getItem('nm_users')||'[]');},
  saveUsers:     function(u){localStorage.setItem('nm_users',JSON.stringify(u));},
  addUser:       function(u){var us=this.getUsers();us.push(u);this.saveUsers(us);},
  findUser:      function(e){return this.getUsers().find(function(u){return u.email===e;});},
  getSession:    function(){return JSON.parse(localStorage.getItem('nm_session')||'null');},
  setSession:    function(u){localStorage.setItem('nm_session',JSON.stringify(u));},
  clearSession:  function(){localStorage.removeItem('nm_session');},
  getBookmarks:  function(){return JSON.parse(localStorage.getItem('nm_bookmarks')||'[]');},
  saveBookmarks: function(b){localStorage.setItem('nm_bookmarks',JSON.stringify(b));},
  addBookmark:   function(a){var bm=this.getBookmarks();if(!bm.find(function(b){return b.url===a.url;})){bm.push(Object.assign({},a,{savedAt:new Date().toISOString()}));this.saveBookmarks(bm);return true;}return false;},
  removeBookmark:function(url){var bm=this.getBookmarks().filter(function(b){return b.url!==url;});this.saveBookmarks(bm);return bm;},
  isBookmarked:  function(url){return this.getBookmarks().some(function(b){return b.url===url;});},
  getActivity:   function(){return JSON.parse(localStorage.getItem('nm_activity')||'[]');},
  logActivity:   function(uid,name,action,detail){
    detail=detail||'';
    var log=this.getActivity();
    log.unshift({id:Date.now(),userId:uid,userName:name,action:action,detail:detail,timestamp:new Date().toISOString()});
    if(log.length>300)log.splice(300);
    localStorage.setItem('nm_activity',JSON.stringify(log));
  },
  getNotifications:function(){return JSON.parse(localStorage.getItem('nm_notifications')||'[]');},
  addNotification: function(n){var ns=this.getNotifications();ns.unshift(Object.assign({},n,{id:Date.now(),sentAt:new Date().toISOString()}));localStorage.setItem('nm_notifications',JSON.stringify(ns));},
  getPublished:    function(){return JSON.parse(localStorage.getItem('nm_published')||'[]');},
  addPublished:    function(a){var p=this.getPublished();p.unshift(Object.assign({},a,{id:Date.now(),publishedAt:new Date().toISOString()}));localStorage.setItem('nm_published',JSON.stringify(p));},
  getVerifyLog:    function(){return JSON.parse(localStorage.getItem('nm_verifylog')||'[]');},
  logVerify:       function(art,score){
    var log=this.getVerifyLog();
    log.unshift({title:art.title,source:art.source&&art.source.name,score:score.total,srcScore:score.srcScore,nlpScore:score.nlpScore,urlScore:score.urlScore,verdict:nmGetVerdict(score.total).text,at:new Date().toISOString()});
    if(log.length>500)log.splice(500);
    localStorage.setItem('nm_verifylog',JSON.stringify(log));
  },
  getCatLog: function(){return JSON.parse(localStorage.getItem('nm_catlog')||'{}');},
  logCat:    function(cat){var l=this.getCatLog();l[cat]=(l[cat]||0)+1;localStorage.setItem('nm_catlog',JSON.stringify(l));}
};

// ── UTILITIES ─────────────────────────────────────────────────────────
function nmTimeAgo(iso){
  if(!iso)return'';
  var d=Date.now()-new Date(iso).getTime();
  var m=Math.floor(d/60000);
  if(m<1)return'Just now';if(m<60)return m+'m ago';
  var h=Math.floor(m/60);if(h<24)return h+'h ago';
  return Math.floor(h/24)+'d ago';
}
function nmFmtDate(iso){
  if(!iso)return'—';
  return new Date(iso).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
}
function nmToast(msg,type){
  type=type||'info';
  var t=document.getElementById('nm-toast');
  if(!t){t=document.createElement('div');t.id='nm-toast';document.body.appendChild(t);}
  var c={info:'#3b82f6',success:'#10b981',error:'#f43f5e',warn:'#f59e0b'};
  t.style.cssText='position:fixed;bottom:24px;right:24px;z-index:9999;padding:12px 20px;border-radius:10px;background:#1a1a28;border-left:4px solid '+(c[type]||c.info)+';color:#f1f1f8;font-size:14px;font-weight:500;box-shadow:0 8px 32px rgba(0,0,0,.6);transition:all .3s ease;max-width:340px;font-family:sans-serif;';
  t.textContent=msg;t.style.opacity='1';t.style.transform='translateY(0)';
  clearTimeout(t._t);
  t._t=setTimeout(function(){t.style.opacity='0';t.style.transform='translateY(12px)';},3500);
}

// ── BOOTSTRAP — always runs, ensures admin is correct ──────────────────
(function(){
  var DB_VERSION = '3.2';
  // If version mismatch, wipe users so they get recreated cleanly
  if(localStorage.getItem('nm_db_version') !== DB_VERSION){
    localStorage.removeItem('nm_users');
    localStorage.removeItem('nm_session');
    localStorage.setItem('nm_db_version', DB_VERSION);
  }

  // Always ensure admin account exists with correct password
  var adminEmail = 'admin@newsmania.com';
  var adminPass  = btoa('admin@newsmania');
  var users = NM_DB.getUsers();
  var adminIdx = users.findIndex(function(u){ return u.email === adminEmail; });
  var admin = {
    id: 1, name: 'Adithya AG', email: adminEmail,
    password: adminPass, role: 'admin',
    reg: '23DBCAD004',
    createdAt: new Date(Date.now()-30*86400000).toISOString()
  };
  if(adminIdx === -1){
    users.push(admin);
  } else {
    // Fix password in case it was corrupted
    users[adminIdx] = Object.assign(users[adminIdx], { password: adminPass, role: 'admin' });
  }
  NM_DB.saveUsers(users);

  // Demo user
  if(!NM_DB.findUser('user@newsmania.com')){
    NM_DB.addUser({id:2,name:'Demo User',email:'user@newsmania.com',
      password:btoa('demo123'),role:'user',
      createdAt:new Date(Date.now()-5*86400000).toISOString()});
  }

  // Seed sample activity if empty
  if(NM_DB.getActivity().length===0){
    NM_DB.logActivity(1,'Adithya AG','login','Admin panel access');
    NM_DB.logActivity(2,'Demo User','register','New account created');
    NM_DB.logActivity(1,'Adithya AG','publish news','India GDP growth forecast');
    NM_DB.logActivity(2,'Demo User','bookmark','Sensex crosses 80,000');
    NM_DB.logActivity(1,'Adithya AG','verify','Chandrayaan-4 mission details');
  }
})();
console.log('%c NEWSMANIA db.js v3.2 OK — Admin ready','color:#10b981;font-size:14px;font-weight:bold;');
