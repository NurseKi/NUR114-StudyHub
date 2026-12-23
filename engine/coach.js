/* Coach tools — two self-contained practice sections that mount into lesson blocks.
   <span class="pk-mount"></span>  → Professor K Quiz: his practice-test method (state what the question asks,
                                      judge every option with a reason before checking, tag each miss, track patterns).
   <span class="fd-mount" data-set="KEY"></span> → FDAR charting practice; scenarios come from FDAR_SETS[KEY] (module content).
   Saved per course + module in localStorage: <course>-m<N>:profk and <course>-m<N>:fdar. */
(function(){
"use strict";
var app = document.getElementById("app");
if(!app || typeof MODULE === "undefined") return;
var COURSE = document.documentElement.getAttribute("data-course") || "nur114", MOD = +MODULE.num;
var KEYP = COURSE + "-m" + MOD + ":profk", KEYF = MODULE.fdarKey || (COURSE + "-m" + MOD + ":fdar");
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function load(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : d; }catch(e){ return d; } }
function save(k, o){ try{ localStorage.setItem(k, JSON.stringify(o)); }catch(e){} }
function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var LET = ["A","B","C","D","E","F","G"];

/* ======================= Professor K Quiz ======================= */
var SKIP_UNIT = /overview|games|sky|worksheet|practice|med math|quick ref|chart|professor k|fdar/i;
var ASKS = ["Priority or first action","What to assess or expect","Best intervention","Teaching","Did it work? (evaluate)","Complication to watch for","Delegation or scope","Something else"];
var TAGS = [
  ["content","Content gap","I didn't know the information."],
  ["misread","Misread the question","I missed a keyword or what it was really asking."],
  ["priority","Failed to prioritize","I knew the facts but chose something that wasn't the priority."]];
var ADVICE = {
  content:"Most misses are content gaps. Reread the lessons listed above before your next sitting.",
  misread:"Most misses are misreads. Before looking at the options, find the keyword (first, priority, best, most important, initially) and say what the question is asking.",
  priority:"Most misses are priority misses. Run each option through ABCs, Maslow, safety first, and unstable before stable, but only when the stem supports it."};
var BANK = null;
function buildBank(){
  if(BANK) return BANK;
  BANK = [];
  UNITS.concat(typeof PROFK_EXTRA !== "undefined" ? PROFK_EXTRA : []).forEach(function(u){
    if(SKIP_UNIT.test(String(u.title))) return;
    u.lessons.forEach(function(l){
      var qs = (typeof QUIZ !== "undefined" && QUIZ[l.id]) ? QUIZ[l.id].slice() : [];
      if(l.check) qs.push(l.check);
      qs.forEach(function(q){
        if(!q || q.caseId || !Array.isArray(q.options) || !q.why) return;
        var t = q.type || "mc";
        if(t === "mc" && typeof q.answer === "number") BANK.push({q:q, sata:false, lid:l.id, lt:l.title, ut:String(u.title)});
        else if(t === "sata" && Array.isArray(q.answers)) BANK.push({q:q, sata:true, lid:l.id, lt:l.title, ut:String(u.title)});
      });
    });
  });
  return BANK;
}
function lt(id){ if(L[id]) return L[id].title; var b = buildBank().find(function(x){ return x.lid === id; }); return b ? b.lt : id; }
function plain(h){ return String(h).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"); }
var P = {stage:"setup", unit:"all", n:10};
function store(){ var o = load(KEYP, null); if(!o || !o.tally) o = {v:1, tally:{content:0, misread:0, priority:0}, sittings:[], lessons:{}}; return o; }

function pkSetup(){
  var bank = buildBank(), units = {}, h = "";
  bank.forEach(function(b){ units[b.ut] = (units[b.ut] || 0) + 1; });
  h += '<div class="pk-card"><p class="pk-lead">Professor K\'s practice method: work 10–15 questions at a sitting, slowly. For each one, say what the question is asking, then mark <strong>every</strong> option and write why before you check. When you miss one, name the reason.</p>';
  h += '<label class="pk-lab">Topic <select data-pk-unit>' + '<option value="all">All Module ' + MOD + ' topics (' + bank.length + ' questions)</option>' +
       Object.keys(units).map(function(t){ return '<option value="' + esc(plain(t)) + '"' + (P.unit === plain(t) ? " selected" : "") + '>' + esc(plain(t)) + ' (' + units[t] + ')</option>'; }).join("") + '</select></label>';
  h += '<div class="pk-row"><span class="pk-lab">Questions</span>' + [10,15].map(function(n){ return '<button type="button" class="pk-chip' + (P.n === n ? " on" : "") + '" data-pk-n="' + n + '">' + n + '</button>'; }).join("") + '</div>';
  h += '<p class="pk-dim">Plan on about 30 minutes for 10 questions. Missing some is expected: these are application-level questions.</p>';
  h += '<div class="acts"><button type="button" data-pk-start="1">Start a sitting</button></div></div>';
  h += pkPatterns();
  return h;
}
function pkPatterns(){
  var o = store(), t = o.tally, tot = t.content + t.misread + t.priority, h = '<div class="pk-card"><h4>My miss patterns</h4>';
  if(!o.sittings.length){ return h + '<p class="pk-dim">Finish a sitting to start your tally.</p></div>'; }
  TAGS.forEach(function(g){ var n = t[g[0]] || 0, pc = tot ? Math.round(100 * n / tot) : 0;
    h += '<div class="pk-bar"><span>' + g[1] + '</span><span class="pk-track"><i style="width:' + pc + '%"></i></span><b>' + n + '</b></div>'; });
  var top = tot ? TAGS.map(function(g){ return [g[0], t[g[0]] || 0]; }).sort(function(a, b){ return b[1] - a[1]; })[0] : null;
  if(top && top[1]) h += '<p class="pk-tip">' + ADVICE[top[0]] + '</p>';
  h += '<p class="pk-dim">Sittings: ' + o.sittings.length + ' · last 5: ' + o.sittings.slice(-5).map(function(s){ return s.score + '/' + s.n; }).join(", ") + '</p>';
  var weak = Object.keys(o.lessons).map(function(k){ return [k, o.lessons[k]]; }).filter(function(x){ return typeof L !== "undefined" && L[x[0]]; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 5);
  if(weak.length) h += '<p class="pk-dim">Content gaps by lesson:</p><div class="pk-links">' + weak.map(function(x){ return '<button type="button" data-l="' + x[0] + '">' + lt(x[0]) + ' (' + x[1] + ')</button>'; }).join("") + '</div>';
  h += '<div class="acts"><button type="button" class="pk-quiet" data-pk-reset="1">' + (P.armReset ? "Tap again to clear my tally" : "Clear my tally") + '</button></div>';
  return h + '</div>';
}
function pkStart(){
  var bank = buildBank().filter(function(b){ return P.unit === "all" || plain(b.ut) === P.unit; });
  P.list = shuffle(bank).slice(0, P.n).map(function(b){ return {b:b, order:shuffle(b.q.options.map(function(_, i){ return i; }))}; });
  P.i = 0; P.stage = "q"; P.res = []; pkFresh();
}
function pkFresh(){ P.ask = null; P.askText = ""; P.marks = {}; P.why = {}; P.sub = false; P.tag = null; }
function pkCorrectSet(b){ return b.sata ? b.q.answers.slice() : [b.q.answer]; }
function pkQuestion(){
  var it = P.list[P.i], b = it.b, q = b.q, h = '<div class="pk-card">';
  h += '<p class="count">Question ' + (P.i + 1) + ' of ' + P.list.length + ' · ' + esc(plain(b.ut)) + '</p>';
  if(b.sata) h += '<div class="sata-note">Select all that apply: judge each option on its own, as if it were a true/false question.</div>';
  h += '<p class="stem">' + q.stem + '</p>';
  h += '<div class="pk-step"><b>1. What is this question asking?</b><div class="pk-chips">' + ASKS.map(function(a, i){
    return '<button type="button" class="pk-chip' + (P.ask === i ? " on" : "") + '" data-pk-ask="' + i + '"' + (P.sub ? " disabled" : "") + '>' + a + '</button>'; }).join("") + '</div>';
  h += '<input class="pk-in" data-pk-asktext="1" placeholder="In your own words (optional)" value="' + esc(P.askText) + '"' + (P.sub ? " disabled" : "") + '></div>';
  h += '<div class="pk-step"><b>2. Mark every option and say why</b>';
  var right = pkCorrectSet(b);
  it.order.forEach(function(oi, k){
    var m = P.marks[oi], cls = "pk-opt";
    if(P.sub){ var isR = right.indexOf(oi) >= 0, ok = (m === "r") === isR; cls += ok ? " good" : " bad"; }
    h += '<div class="' + cls + '"><div class="pk-otext"><b>' + LET[k] + '</b> ' + q.options[oi] + '</div><div class="pk-marks">' +
      '<button type="button" class="pk-m' + (m === "r" ? " on r" : "") + '" data-pk-mark="' + oi + ':r"' + (P.sub ? " disabled" : "") + '>✓ ' + (b.sata ? "Select" : "The answer") + '</button>' +
      '<button type="button" class="pk-m' + (m === "w" ? " on w" : "") + '" data-pk-mark="' + oi + ':w"' + (P.sub ? " disabled" : "") + '>✗ ' + (b.sata ? "Don\'t select" : "Not it") + '</button></div>';
    h += '<input class="pk-in" data-pk-why="' + oi + '" placeholder="Why?" value="' + esc(P.why[oi] || "") + '"' + (P.sub ? " disabled" : "") + '>';
    if(P.sub) h += '<div class="pk-key">' + (isR ? (b.sata ? "✓ Should be selected" : "✓ This is the answer") : (b.sata ? "✗ Should not be selected" : "✗ Not the answer")) + ((m === "r") === isR ? " · your mark matches" : " · your mark doesn\'t match") + '</div>';
    h += '</div>';
  });
  h += '</div>';
  if(!P.sub){
    var nR = it.order.filter(function(oi){ return P.marks[oi] === "r"; }).length, allMarked = it.order.every(function(oi){ return P.marks[oi]; });
    var msg = P.ask === null ? "Pick what the question is asking." : !allMarked ? "Mark every option." : (!b.sata && nR !== 1) ? "Mark exactly one option as the answer." : (b.sata && nR === 0) ? "Select at least one option." : "";
    h += '<div class="acts"><button type="button" data-pk-submit="1"' + (msg ? " disabled" : "") + '>Check my reasoning</button></div>' + (msg ? '<p class="pk-dim">' + msg + '</p>' : "");
  } else {
    var got = P.res[P.i].ok;
    h += '<p class="verdict ' + (got ? "y" : "n") + '">' + (got ? "Correct" : "Missed: correct " + (b.sata ? "options are " : "option is ") + right.map(function(oi){ return LET[it.order.indexOf(oi)]; }).sort().join(", ")) + '</p><p>' + q.why + '</p>';
    if(!got){
      h += '<div class="pk-step"><b>3. Why did you miss it?</b>' + TAGS.map(function(g){
        return '<button type="button" class="pk-tag' + (P.tag === g[0] ? " on" : "") + '" data-pk-tag="' + g[0] + '"><strong>' + g[1] + '</strong><small>' + g[2] + '</small></button>'; }).join("") + '</div>';
      h += '<div class="pk-links"><button type="button" data-l="' + b.lid + '">Review the lesson: ' + b.lt + '</button></div>';
    }
    h += '<div class="acts"><button type="button" data-pk-next="1"' + (!got && !P.tag ? " disabled" : "") + '>' + (P.i < P.list.length - 1 ? "Next question" : "See my results") + '</button></div>';
    if(!got && !P.tag) h += '<p class="pk-dim">Name the reason first. That is the step that shows your patterns.</p>';
  }
  return h + '</div>';
}
function pkSubmit(){
  var it = P.list[P.i], right = pkCorrectSet(it.b);
  var ok = it.order.every(function(oi){ return (P.marks[oi] === "r") === (right.indexOf(oi) >= 0); });
  P.res[P.i] = {ok:ok, lid:it.b.lid, lt:it.b.lt, tag:null}; P.sub = true;
}
function pkNext(){
  P.res[P.i].tag = P.tag;
  if(P.i < P.list.length - 1){ P.i++; pkFresh(); return; }
  var o = store(), score = P.res.filter(function(r){ return r.ok; }).length;
  P.res.forEach(function(r){ if(r.ok || !r.tag) return; o.tally[r.tag] = (o.tally[r.tag] || 0) + 1; if(r.tag === "content") o.lessons[r.lid] = (o.lessons[r.lid] || 0) + 1; });
  o.sittings.push({at:Date.now(), n:P.list.length, score:score, unit:P.unit}); if(o.sittings.length > 40) o.sittings = o.sittings.slice(-40);
  save(KEYP, o); P.stage = "done";
}
function pkDone(){
  var score = P.res.filter(function(r){ return r.ok; }).length, h = '<div class="pk-card"><p class="big">' + score + '/' + P.res.length + '</p>';
  var c = {content:0, misread:0, priority:0}; P.res.forEach(function(r){ if(!r.ok && r.tag) c[r.tag]++; });
  h += '<p>This sitting: ' + TAGS.map(function(g){ return g[1].toLowerCase() + ' ' + c[g[0]]; }).join(" · ") + '</p>';
  var gaps = {}; P.res.forEach(function(r){ if(!r.ok && r.tag === "content") gaps[r.lid] = r.lt; });
  var gk = Object.keys(gaps);
  if(gk.length) h += '<p class="pk-dim">Lessons to reread:</p><div class="pk-links">' + gk.map(function(k){ return '<button type="button" data-l="' + k + '">' + gaps[k] + '</button>'; }).join("") + '</div>';
  h += '<p class="pk-dim">Then compare: where did your written reasons differ from the rationales? That gap is what to work on.</p>';
  h += '<div class="acts"><button type="button" data-pk-start="1">Another sitting</button><button type="button" data-pk-setup="1">Change topic</button></div></div>';
  return h + pkPatterns();
}
function pkRender(el){ el.innerHTML = P.stage === "q" ? pkQuestion() : P.stage === "done" ? pkDone() : pkSetup(); }

/* ======================= FDAR charting practice ======================= */
var F = {set:null, i:-1, model:false};
var PARTS = [["f","F · Focus","The topic: a nursing diagnosis, symptom, event, or teaching topic. A word or short phrase."],
             ["d","D · Data","What you saw and measured, and what the client said. Numbers, times, quotes, baseline."],
             ["a","A · Action","What you did. Dose, route, time; positions in degrees; device settings; who you notified and when."],
             ["r","R · Response","How the client responded, with new numbers and a time. A follow-up plan if it didn't work."]];
var VAGUE = /^(pain|vitals?|breathing( problems?)?|patient|client|nursing care|care|education|assessment|problem|issue|resp(iratory)?)$/i;
var TIME = /\b(?:[01]\d|2[0-3])[0-5]\d\b/;
function fChecks(k, t){
  t = String(t || "").trim(); if(!t) return [];
  var out = [];
  if(k === "f"){ var w = t.split(/\s+/).length;
    out.push([!VAGUE.test(t), "Specific topic, not a vague word like \u201cbreathing\u201d or \u201cnursing care\u201d"]);
    out.push([w <= 8, "Short: a word or phrase"]); }
  if(k === "d"){
    out.push([/\d/.test(t), "Numbers (vital signs, SpO\u2082, pain rating, output)"]);
    out.push([TIME.test(t), "A time (e.g., 0840)"]);
    out.push([/["\u201c\u201d']/.test(t) || /\bstates\b|\breports\b/i.test(t), "The client's own words, quoted"]);
    out.push([/\bfrom\b|baseline|previous|was\b|\(.*\d.*\)/i.test(t), "Compared to baseline or an earlier value"]); }
  if(k === "a"){
    out.push([TIME.test(t), "Times on what you did"]);
    if(/\b(gave|given|administer|med|mg|mcg|units?|neb|albuterol|epinephrine|morphine|heparin)\b/i.test(t)) out.push([/\d\s*(mg|mcg|units?|mL)\b/i.test(t) && /\b(PO|IV|IVP|IM|subq|SubQ|nebuli[sz]er|via)\b/i.test(t), "Medication with dose and route"]);
    if(/\b(HOB|head of (the )?bed|position|turned|reposition)/i.test(t)) out.push([/\d+\s*(\u00b0|degrees)|left side|right side|lateral|Trendelenburg|prone/i.test(t), "Position in degrees or named exactly"]);
    if(/\bO\u2082|O2|oxygen|cannula|mask/i.test(t)) out.push([/\d+\s*(L|%)/i.test(t), "Oxygen device and flow"]);
    out.push([/notified|called|paged|informed/i.test(t) ? TIME.test(t) : true, "Notification has a time and who"]); }
  if(k === "r"){
    out.push([/\d/.test(t), "Measurable result (new numbers, not \u201cbetter\u201d)"]);
    out.push([TIME.test(t), "A time"]);
    out.push([!/^\s*(better|improved|fine|ok(ay)?|tolerated well)\.?\s*$/i.test(t), "More than one vague word"]); }
  return out;
}
var SELF = ["Focus is a specific clinical topic","Data has every vital sign as a number and a direct quote","Data compares to baseline","Action has medication dose, route, and time","Action has positions in degrees, not \u201crepositioned\u201d","Action has the time the provider was notified and what was reported","Response is measurable, with new numbers","Response has a follow-up plan if the client did not improve","A nurse who was off duty could reconstruct what happened"];
function fStore(){ return load(KEYF, {v:1, notes:{}}); }
function fList(el){
  var set = FDAR_SETS[F.set] || [], st = fStore(), h = '<div class="pk-card"><p class="pk-lead">Write a short, focused note for each scenario. The checks under each box look for specifics (numbers, times, doses, degrees, quotes); they can\'t judge clinical accuracy, so compare with the model note when you finish.</p><div class="fd-list">';
  set.forEach(function(s, i){ var n = st.notes[s.id], done = n && n.f && n.d && n.a && n.r;
    h += '<button type="button" class="fd-item" data-fd-open="' + i + '"><strong>' + s.title + '</strong><small>' + s.tag + (done ? " · note written" : n ? " · draft saved" : "") + '</small></button>'; });
  return h + '</div></div>';
}
function fScenario(){
  var s = FDAR_SETS[F.set][F.i], n = fStore().notes[s.id] || {}, h = '<div class="pk-card"><p class="count">Scenario ' + (F.i + 1) + ' of ' + FDAR_SETS[F.set].length + ' · ' + s.tag + '</p><h4>' + s.title + '</h4>';
  h += '<div class="fd-scene">' + s.scene.map(function(p){ return '<p>' + p + '</p>'; }).join("") + '</div>';
  PARTS.forEach(function(p){
    h += '<label class="fd-lab"><b>' + p[1] + '</b><small>' + p[2] + '</small><textarea class="fd-ta" rows="' + (p[0] === "f" ? 1 : 3) + '" data-fd-field="' + p[0] + '">' + esc(n[p[0]] || "") + '</textarea></label><ul class="fd-checks" id="fdc-' + p[0] + '">' + fCheckHTML(p[0], n[p[0]]) + '</ul>';
  });
  h += '<div class="pk-step"><b>Self-check before you compare</b>' + SELF.map(function(x, i){ return '<label class="fd-self"><input type="checkbox" data-fd-self="' + i + '"' + ((n.self || {})[i] ? " checked" : "") + '> ' + x + '</label>'; }).join("") + '</div>';
  h += '<div class="acts"><button type="button" data-fd-model="1">' + (F.model ? "Hide the model note" : "Show a model note") + '</button><button type="button" class="pk-quiet" data-fd-clear="1">' + (F.armClear ? "Tap again to clear" : "Clear my note") + '</button></div>';
  if(F.model){
    h += '<div class="tbl-wrap"><table class="fd-model"><tbody>' + PARTS.map(function(p){ return '<tr><th>' + p[1].charAt(0) + '</th><td>' + s.model[p[0]] + '</td></tr>'; }).join("") + '</tbody></table></div>';
    if(s.note) h += '<p class="pk-tip">' + s.note + '</p>';
  }
  h += '<div class="acts">' + (F.i > 0 ? '<button type="button" data-fd-open="' + (F.i - 1) + '">Previous scenario</button>' : "") + (F.i < FDAR_SETS[F.set].length - 1 ? '<button type="button" data-fd-open="' + (F.i + 1) + '">Next scenario</button>' : "") + '<button type="button" data-fd-list="1">All scenarios</button></div>';
  return h + '</div>';
}
function fCheckHTML(k, t){ return fChecks(k, t).map(function(c){ return '<li class="' + (c[0] ? "y" : "n") + '">' + (c[0] ? "\u2713 " : "\u2022 ") + c[1] + '</li>'; }).join(""); }
function fRender(el){ if(typeof FDAR_SETS === "undefined" || !FDAR_SETS[F.set]){ el.innerHTML = "<p><em>Scenarios coming soon.</em></p>"; return; } el.innerHTML = F.i < 0 ? fList(el) : fScenario(); }

/* ======================= mounting + events ======================= */
function mountAll(){
  document.querySelectorAll(".pk-mount:not([data-ready])").forEach(function(el){ el.setAttribute("data-ready", "1"); pkRender(el); });
  document.querySelectorAll(".fd-mount:not([data-ready])").forEach(function(el){ el.setAttribute("data-ready", "1"); var k = el.getAttribute("data-set"); if(F.set !== k){ F.set = k; F.i = -1; } fRender(el); });
}
mountAll();
new MutationObserver(function(){ if(document.querySelector(".pk-mount:not([data-ready]),.fd-mount:not([data-ready])")) mountAll(); }).observe(document.body, {childList:true, subtree:true});
function pkEl(){ return document.querySelector(".pk-mount"); }
function fdEl(){ return document.querySelector(".fd-mount"); }
app.addEventListener("click", function(e){
  var t = e.target.closest("button,input[type=checkbox]"); if(!t) return;
  var pk = t.closest(".pk-mount"), fd = t.closest(".fd-mount"), d = t.dataset;
  if(pk){
    if(d.pkN){ P.n = +d.pkN; }
    else if(d.pkStart){ pkStart(); }
    else if(d.pkSetup){ P.stage = "setup"; }
    else if(d.pkReset){ if(P.armReset){ save(KEYP, null); try{ localStorage.removeItem(KEYP); }catch(x){} P.armReset = false; } else P.armReset = true; }
    else if(d.pkAsk){ P.ask = +d.pkAsk; }
    else if(d.pkMark){ var mm = d.pkMark.split(":"); P.marks[+mm[0]] = mm[1]; }
    else if(d.pkSubmit){ pkSubmit(); }
    else if(d.pkTag){ P.tag = d.pkTag; }
    else if(d.pkNext){ pkNext(); }
    else return;
    if(!d.pkReset) P.armReset = false;
    pkRender(pk); if(d.pkStart || d.pkNext || d.pkSetup) pk.scrollIntoView({block:"start"});
    return;
  }
  if(fd){
    if(d.fdOpen !== undefined){ F.i = +d.fdOpen; F.model = false; F.armClear = false; fRender(fd); fd.scrollIntoView({block:"start"}); return; }
    if(d.fdList){ F.i = -1; fRender(fd); fd.scrollIntoView({block:"start"}); return; }
    if(d.fdModel){ F.model = !F.model; fRender(fd); return; }
    if(d.fdClear){ if(F.armClear){ var st = fStore(); delete st.notes[FDAR_SETS[F.set][F.i].id]; save(KEYF, st); F.armClear = false; F.model = false; } else F.armClear = true; fRender(fd); return; }
    if(d.fdSelf !== undefined){ var s2 = fStore(), id = FDAR_SETS[F.set][F.i].id, n = s2.notes[id] = s2.notes[id] || {}; n.self = n.self || {}; n.self[d.fdSelf] = t.checked; save(KEYF, s2); return; }
  }
});
app.addEventListener("change", function(e){ var s = e.target.closest("select[data-pk-unit]"); if(s){ P.unit = s.value; } });
app.addEventListener("input", function(e){
  var t = e.target, d = t.dataset || {};
  if(d.pkAsktext){ P.askText = t.value; return; }
  if(d.pkWhy !== undefined){ P.why[+d.pkWhy] = t.value; return; }
  if(d.fdField){ var st = fStore(), id = FDAR_SETS[F.set][F.i].id, n = st.notes[id] = st.notes[id] || {}; n[d.fdField] = t.value; save(KEYF, st);
    var ul = document.getElementById("fdc-" + d.fdField); if(ul) ul.innerHTML = fCheckHTML(d.fdField, t.value); }
});
})();
