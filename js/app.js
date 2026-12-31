(function(){
  var root=document.documentElement;
  var calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var docs=[].slice.call(document.querySelectorAll('.doc'));
  var L1_ORDER=['이슈브리핑 월간','이슈브리핑 주간','이슈브리핑 용어','모의투자','대가클래스','대가클래스 인물','딥테크','특강'];
  var L2_ORDER={'대가클래스 인물':['제럴드 로브','하워드 막스','100배 주식','제시 리버모어','찰리 멍거','워런 버핏'],'이슈브리핑 용어':['용어 사전'],'이슈브리핑 월간':['2026년 1월','2026년 2월','2026년 3월','2026년 4월','2026년 5월','2026년 6월','2026년 7월','2026년 8월','2026년 9월','2026년 10월','2026년 11월','2026년 12월'],'모의투자':['모의투자 1기 OT','모의투자 1기 FU 1차','모의투자 1기 FU 2차','모의투자 1기 종강','모의투자 2기 OT','모의투자 2기 FU 1차','모의투자 2기 FU 2차','모의투자 2기 FU 3차','모의투자 2기 강평','모의투자 2기 대회 데이터','모의투자 3기 OT','모의투자 3기 FU 1차','모의투자 3기 FU 2차','모의투자 3기 FU 3차','모의투자 3기 강평','모의투자 4기 OT','모의투자 4기 FU 1차','모의투자 4기 FU 2차','모의투자 4기 FU 3차','2026 마지막 강평','2027 모의투자 1기 OT','2027 모의투자 1기 FU 1차'],'이슈브리핑 주간':['1월 1주차','1월 2주차','1월 3주차','1월 4주차','2월 1주차','2월 2주차','2월 3주차','2월 4주차','3월 1주차','3월 2주차','3월 3주차','3월 4주차','4월 1주차','4월 2주차','4월 3주차','4월 4주차','5월 1주차','5월 2주차','5월 3주차','5월 4주차','6월 1주차','6월 2주차','6월 3주차','6월 4주차','7월 1주차','7월 2주차','7월 3주차','7월 4주차','8월 1주차','8월 2주차','8월 3주차','8월 4주차','9월 1주차','9월 2주차','9월 3주차','9월 4주차','10월 1주차','10월 2주차','10월 3주차','10월 4주차','11월 1주차','11월 2주차','11월 3주차','11월 4주차','12월 1주차','12월 2주차','12월 3주차','12월 4주차'],'대가클래스':['시즌1','시즌2','시즌3'],'딥테크':['반도체','반도체 용어','에너지','에너지 용어','전기'],'특강':['상장사 특강','차트 특강']};
  function $(id){return document.getElementById(id);}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function rank(list,v){var i=(list||[]).indexOf(v);return i<0?999:i;}

  /* ---------- 문서 정보 ---------- */
  var items=docs.map(function(d,i){
    var by=d.querySelector('.byline');
    var date=by?(/20\d\d\.\d\d\.\d\d/.exec(by.textContent)||[''])[0]:'';
    var read='';
    if(by){[].forEach.call(by.querySelectorAll('span'),function(s){
      if(/읽는 시간|개 용어/.test(s.textContent)) read=s.textContent.trim();
    });}
    var lead=d.querySelector('.brief li');
    return {el:d,i:i,l1:d.dataset.l1,l2:d.dataset.l2,date:date,read:read,
            range:by&&/~/.test(by.textContent)?(/20\d\d\.\d\d\.\d\d\s*~\s*20\d\d\.\d\d\.\d\d/.exec(by.textContent)||[''])[0]:'',
            lead:lead?lead.textContent.trim():''};
  });
  items.forEach(function(it){
    it.order=rank(L1_ORDER,it.l1)*1000+rank(L2_ORDER[it.l1],it.l2);
  });
  function title(it){return it.l1+' : '+it.l2;}

  /* ---------- Part 단위로 나눠 보기 (지정한 강의만) ---------- */
  var PART_SPLIT=['대가클래스','특강','딥테크'],partSeq=0;
  items.forEach(function(it){
    it.parts=[];
    if(PART_SPLIT.indexOf(it.l1)<0) return;
    var sheet=it.el.querySelector('.sheet');
    if(!sheet) return;
    var cur=null,total=0;
    /* Part 구분이 없는 글은 섹션 하나를 한 단위로 나눔 */
    var bySection=!sheet.querySelector('.part-head');
    [].forEach.call(sheet.children,function(ch){
      if(ch.tagName==='FOOTER') return;
      if(!bySection&&ch.classList.contains('part-head')){
        var lab=ch.querySelector('.part-label'),h=ch.querySelector('h2'),ld=ch.querySelector('.part-lead');
        cur={it:it,k:it.parts.length+1,gi:partSeq++,unit:'Part',
             label:lab?lab.textContent.replace(/\s+/g,' ').trim():'Part '+(it.parts.length+1),
             name:h?h.textContent.trim():'',lead:ld?ld.textContent.trim():'',els:[ch],chars:0};
        it.parts.push(cur);
      }else if(bySection&&ch.tagName==='SECTION'){
        var n=it.parts.length+1,h2=ch.querySelector('.sec-head h2')||ch.querySelector('h2');
        var first=ch.querySelector('h3')||ch.querySelector('li');
        var lead='';
        if(first){var c=first.cloneNode(true);[].forEach.call(c.querySelectorAll('.num, ul'),function(x){x.remove();});lead=c.textContent.replace(/\s+/g,' ').trim();}
        cur={it:it,k:n,gi:partSeq++,unit:'Section',label:'Section '+(n<10?'0':'')+n,
             name:h2?h2.textContent.trim():'',lead:lead,els:[ch],chars:0};
        it.parts.push(cur);
      }else if(cur) cur.els.push(ch);
      if(cur){cur.chars+=ch.textContent.length;total+=ch.textContent.length;}
    });
    var m=/약\s*(\d+)\s*분/.exec(it.read||'');
    it.parts.forEach(function(p){
      p.read=m&&total?'읽는 시간 약 '+Math.max(1,Math.round(parseInt(m[1],10)*p.chars/total))+'분':'';
    });
  });
  function applyPart(it,part){
    [].forEach.call(it.el.querySelectorAll('.part-hidden'),function(e){e.classList.remove('part-hidden');});
    it.el.classList.toggle('is-part',!!part);
    if(part){
      it.parts.forEach(function(p){
        if(p!==part) p.els.forEach(function(e){e.classList.add('part-hidden');});
      });
    }
    if(it.el.__toc) it.el.__toc.refresh();
  }

  /* ---------- 진행 바, 맨 위로 ---------- */
  var bar=$('progress'),toTop=$('to-top');
  function onScroll(){
    var max=root.scrollHeight-root.clientHeight;
    var y=root.scrollTop||document.body.scrollTop||0;
    root.style.setProperty('--prog',(root.classList.contains('view-doc')&&max>0?Math.min(100,y/max*100):0).toFixed(2));
    toTop.classList.toggle('show',y>900);
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:calm?'auto':'smooth'});});

  /* ---------- 표는 좁은 화면에서 가로 스크롤 ---------- */
  [].forEach.call(document.querySelectorAll('table'),function(t){
    var w=el('div','table-wrap');t.parentNode.insertBefore(w,t);w.appendChild(t);
  });

  /* ---------- 목차 바 : 글 위쪽에 붙어 현재 위치를 보여주고, 누르면 목차가 펼쳐짐 ---------- */
  var veil=$('tocveil');
  function closeToc(){
    root.classList.remove('toc-open');
    [].forEach.call(document.querySelectorAll('.tocbar.is-open'),function(b){
      b.classList.remove('is-open');
      b.querySelector('.tocbar-btn').setAttribute('aria-expanded','false');
    });
  }
  function jump(target){
    target.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
    target.setAttribute('tabindex','-1');
    try{target.focus({preventScroll:true});}catch(err){target.focus();}
    target.classList.remove('is-target');void target.offsetWidth;target.classList.add('is-target');
    setTimeout(function(){target.classList.remove('is-target');},1300);
  }
  function buildTocBar(scope){
    var toc=scope.querySelector('.toc'),sheet=scope.querySelector('.sheet');
    if(!toc||!sheet||scope.querySelector('.tocbar')) return;
    var barEl=el('div','tocbar'),inner=el('div','tocbar-in');
    var btn=el('button','tocbar-btn');btn.type='button';btn.setAttribute('aria-expanded','false');
    var cur=el('span','tb-cur'),pos=el('span','tb-pos');
    btn.appendChild(el('span','tb-label','목차'));btn.appendChild(cur);btn.appendChild(pos);
    var chev=el('span','tb-chev');chev.setAttribute('aria-hidden','true');btn.appendChild(chev);
    var panel=el('nav','tocpanel');panel.setAttribute('aria-label','목차');
    var ol=el('ol'),targets=[],parent=null;
    [].forEach.call(toc.querySelectorAll('a[href^="#"]'),function(src){
      var id=src.getAttribute('href').slice(1),target=document.getElementById(id);
      if(!target) return;
      var sub=src.classList.contains('sub');
      var nt=(src.querySelector('.n')||{textContent:''}).textContent;
      var text=src.textContent.replace(nt,'').trim();
      var li=el('li'),a=el('a',sub?'sub':null);a.href='#'+id;
      a.appendChild(el('span','n',nt));a.appendChild(el('span',null,text));
      a.addEventListener('click',function(e){e.preventDefault();closeToc();jump(target);});
      li.appendChild(a);ol.appendChild(li);
      if(!sub) parent=nt;
      targets.push({el:target,link:a,n:nt,text:text,parent:sub?parent:null});
    });
    if(!targets.length) return;
    var back=el('button','tocbar-back');back.type='button';back.setAttribute('aria-label','목록으로 돌아가기');
    back.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>목록</span>';
    back.addEventListener('click',function(){closeToc();backToList();});
    panel.appendChild(ol);inner.appendChild(back);inner.appendChild(btn);inner.appendChild(panel);barEl.appendChild(inner);
    sheet.parentNode.insertBefore(barEl,sheet);
    btn.addEventListener('click',function(){
      var open=!barEl.classList.contains('is-open');
      closeToc();closeGnb();
      if(open){
        barEl.classList.add('is-open');root.classList.add('toc-open');btn.setAttribute('aria-expanded','true');
        var on=panel.querySelector('.is-current');
        if(on){
          var pr=panel.getBoundingClientRect(),or=on.getBoundingClientRect();
          panel.scrollTop=Math.max(0,panel.scrollTop+(or.top-pr.top)-panel.clientHeight/2+or.height/2);
        }
      }
    });
    var active=targets;
    function mark(t){
      targets.forEach(function(x){
        var on=x.el===t;
        x.link.classList.toggle('is-current',on);
        if(on){
          cur.textContent='';
          if(x.parent&&active.length===targets.length) cur.appendChild(el('span','p',x.parent+' ›'));
          cur.appendChild(document.createTextNode((x.n?x.n+'  ':'')+x.text));
          pos.textContent=(active.indexOf(x)+1)+' / '+active.length;
        }
      });
    }
    /* Part 하나만 볼 때는 보이는 항목만 목차에 남김 */
    scope.__toc={refresh:function(){
      active=targets.filter(function(x){return !x.el.closest('.part-hidden');});
      if(!active.length) active=targets;
      targets.forEach(function(x){x.link.parentNode.style.display=active.indexOf(x)>=0?'':'none';});
      mark(active[0].el);
    }};
    if('IntersectionObserver' in window){
      var seen=[];
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          var i=seen.indexOf(en.target);
          if(en.isIntersecting){if(i<0)seen.push(en.target);}else if(i>=0){seen.splice(i,1);}
        });
        if(seen.length){
          var hit=active.filter(function(t){return seen.indexOf(t.el)>=0;});
          if(hit.length) mark(hit[hit.length-1].el);
        }
      },{rootMargin:'-18% 0px -72% 0px',threshold:0});
      targets.forEach(function(t){io.observe(t.el);});
    }
    mark(targets[0].el);
  }
  docs.forEach(buildTocBar);
  veil.addEventListener('click',closeToc);
  $('backdrop').addEventListener('click',function(){closeToc();closeGnb();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeToc();closeGnb();}});

  /* ---------- 글자 크기 ---------- */
  var sizes=['s','m','l'],fsName={s:'작게',m:'보통',l:'크게'},fsBtn=$('fs-btn'),fsTip=$('fs-tip'),fsTimer=null;
  function fsShow(cur,tip){
    var next=sizes[(sizes.indexOf(cur)+1)%sizes.length];
    fsBtn.setAttribute('data-step',cur);
    fsBtn.setAttribute('aria-label','글자 크기 : '+fsName[cur]+'. 누르면 '+fsName[next]);
    fsBtn.title='글자 크기 : '+fsName[cur]+' (누르면 '+fsName[next]+')';
    if(tip){
      fsTip.textContent='글자 크기 : '+fsName[cur];
      fsTip.classList.add('show');
      clearTimeout(fsTimer);fsTimer=setTimeout(function(){fsTip.classList.remove('show');},1400);
    }
  }
  fsBtn.addEventListener('click',function(){
    var cur=root.getAttribute('data-fs')||'m';
    var next=sizes[(sizes.indexOf(cur)+1)%sizes.length];
    if(next==='m') root.removeAttribute('data-fs'); else root.setAttribute('data-fs',next);
    fsShow(next,true);
  });
  fsShow(root.getAttribute('data-fs')||'m',false);

  /* ---------- GNB (강의 분류 메뉴) ---------- */
  var gnb=$('gnb');
  /* 여러 강의를 한 메뉴로 묶음. 묶인 메뉴는 목록 화면에서 하위 탭으로 나뉨 */
  var MENU_GROUPS={'이슈브리핑':['이슈브리핑 월간','이슈브리핑 주간','이슈브리핑 용어'],'대가클래스':['대가클래스','대가클래스 인물']};
  function isGloss(it){return /용어$/.test(it.l1)&&menuOf(it.l1)==='이슈브리핑';}
  /* 2단계 탭 : 메뉴 아래 분류.  3단계 칩 : 탭 아래 분류(있을 때만) */
  var TABS={
    '대가클래스':[
      {k:'시즌1',parts:true,f:function(it){return it.l1==='대가클래스'&&it.l2==='시즌1';}},
      {k:'시즌2',parts:true,f:function(it){return it.l1==='대가클래스'&&it.l2==='시즌2';}},
      {k:'시즌3',parts:true,f:function(it){return it.l1==='대가클래스'&&it.l2==='시즌3';}},
      {k:'대가 소개',f:function(it){return it.l1==='대가클래스 인물';}}
    ],
    '모의투자':[
      {k:'2026',f:function(it){return it.l1==='모의투자'&&!/^2027/.test(it.l2);},chip:mockChip,chipOrder:['1기','2기','3기','4기','총평']},
      {k:'2027',f:function(it){return it.l1==='모의투자'&&/^2027/.test(it.l2);},chip:mockChip,chipOrder:['1기','2기','3기','4기','총평']}
    ],
    '특강':[
      {k:'상장사 특강',parts:true,f:function(it){return it.l2==='상장사 특강';}},
      {k:'차트 특강',parts:true,f:function(it){return it.l2==='차트 특강';}}
    ],
    '딥테크':[
      {k:'1. 반도체',parts:true,f:function(it){return /^반도체/.test(it.l2)&&!/용어/.test(it.l2);}},
      {k:'2. 원유와 패권',parts:true,f:function(it){return /^에너지/.test(it.l2)&&!/용어/.test(it.l2);}},
      {k:'3. 전기와 원자력',parts:true,f:function(it){return /^전기/.test(it.l2)&&!/용어/.test(it.l2);}},
      {k:'용어정리',f:function(it){return /용어/.test(it.l2);}}
    ]
  };
  function mockChip(it){var m=/모의투자 (\d)기/.exec(it.l2);return m?m[1]+'기':'총평';}
  /* 이슈브리핑은 시기별로 묶음 : 탭은 반기(최신순), 칩은 월. 월간·주간 구분은 카드 라벨로만 남김 */
  var PERIOD_MENUS=['이슈브리핑'];
  function periodOf(it){
    var y=null,m=null,a=/(20\d\d)년\s*(\d{1,2})월/.exec(it.l2),b=/^(\d{1,2})월/.exec(it.l2),d=/^(20\d\d)\.(\d\d)/.exec(it.date);
    if(a){y=+a[1];m=+a[2];}
    else if(b&&d){m=+b[1];y=+d[1];if(m===12&&+d[2]===1) y-=1;if(m===1&&+d[2]===12) y+=1;}
    else if(d){y=+d[1];m=+d[2];}
    if(!y||!m) return null;
    return {y:y,m:m,half:y+' '+(m<=6?'상반기':'하반기'),key:y*100+m,label:y+'년 '+m+'월'};
  }
  PERIOD_MENUS.forEach(function(menu){
    var halves=[];
    items.forEach(function(it){
      if(menuOf(it.l1)!==menu) return;
      it.per=isGloss(it)?null:periodOf(it);
      if(it.per&&!halves.some(function(h){return h.k===it.per.half;})) halves.push({k:it.per.half,o:it.per.y*10+(it.per.m<=6?1:2)});
    });
    halves.sort(function(a,b){return b.o-a.o;});
    TABS[menu]=halves.map(function(h){
      return {k:h.k,f:function(it){return !!it.per&&it.per.half===h.k;},chip:function(it){return it.per?it.per.m+'월':'';}};
    });
    /* 시기와 무관한 용어 사전은 마지막 탭으로 따로 둠 */
    if(items.some(function(it){return menuOf(it.l1)===menu&&isGloss(it);})) TABS[menu].push({k:'용어',f:function(it){return isGloss(it);}});
  });
  function perSort(a,b){
    var ka=a.per?a.per.key:0,kb=b.per?b.per.key:0;
    if(ka!==kb) return kb-ka;
    var ma=/월간/.test(a.l1)?0:1,mb=/월간/.test(b.l1)?0:1;
    if(ma!==mb) return ma-mb;
    if(a.date!==b.date) return a.date<b.date?1:-1;
    return b.order-a.order;
  }
  function tabFor(it){
    var defs=TABS[menuOf(it.l1)]||[];
    for(var i=0;i<defs.length;i++){if(defs[i].f(it)) return defs[i].k;}
    return null;
  }
  function menuOf(l1){
    for(var k in MENU_GROUPS){if(MENU_GROUPS[k].indexOf(l1)>=0) return k;}
    return l1;
  }
  function menus(){
    var o=[];
    items.slice().sort(function(a,b){return rank(L1_ORDER,a.l1)-rank(L1_ORDER,b.l1);})
      .forEach(function(it){var m=menuOf(it.l1);if(o.indexOf(m)<0)o.push(m);});
    return o;
  }
  function inMenu(it,m){return m==='전체'||menuOf(it.l1)===m;}
  var burger=$('menu-btn');
  /* 메뉴별 포인트 컬러. mark : 어두운 바탕 위 강조와 형광펜, tag : 흰 바탕 위 라벨 글자 */
  var ACCENT={
    '전체':{mark:'#FF5000',tag:'#E64800'},
    '이슈브리핑':{mark:'#2F5BFF',tag:'#2F5BFF'},
    '모의투자':{mark:'#00D48E',tag:'#00996B'},
    '대가클래스':{mark:'#BE2536',tag:'#BE2536'},
    '딥테크':{mark:'#7A3FF2',tag:'#7A3FF2'},
    '특강':{mark:'#FFBE1A',tag:'#B07C00'}
  };
  function hexA(h,a){
    var n=parseInt(h.slice(1),16);
    return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';
  }
  function paint(node,menu){
    var c=ACCENT[menu]||ACCENT['전체'];
    node.style.setProperty('--mark',c.mark);node.style.setProperty('--tag',c.tag);
    node.style.setProperty('--hl',hexA(c.mark,.26));
  }
  function closeGnb(){
    root.classList.remove('gnb-open');
    burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','메뉴 열기');
  }
  burger.addEventListener('click',function(){
    closeToc();
    var open=root.classList.toggle('gnb-open');
    burger.setAttribute('aria-expanded',open?'true':'false');
    burger.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
  });
  window.addEventListener('resize',function(){if(window.innerWidth>=768)closeGnb();});
  function renderGnb(active,activeTab){
    gnb.textContent='';
    ['전체'].concat(menus()).forEach(function(v){
      var b=el('button','gnb-item'+(active===v?' is-on':''),v);b.type='button';
      if(active===v) b.setAttribute('aria-current','page');
      b.addEventListener('click',function(){closeGnb();tabOf[v]=null;goCat(v);});
      gnb.appendChild(b);
    });
    gnb.appendChild(el('div','gnb-foot','Lecture Archiving · 전체 '+items.length+'편'));
  }

  /* ---------- 섬네일 ----------
     이미지를 넣는 곳. 값은 이미지 파일 경로나 data URI.
     THUMBS : 글 하나에 지정 (키는 '강의/회차').  CAT_THUMBS : 강의 전체의 기본 이미지.
     비워 두면 강의별 색상의 글자 커버가 대신 나옴 */
  var THUMBS={"대가클래스 인물/제럴드 로브": "assets/img/img-007-d8cf082d.jpg", "대가클래스 인물/하워드 막스": "assets/img/img-008-c510662c.jpg", "대가클래스 인물/제시 리버모어": "assets/img/img-009-35b1073e.jpg", "대가클래스 인물/찰리 멍거": "assets/img/img-010-9ddcd649.jpg", "대가클래스 인물/워런 버핏": "assets/img/img-011-c65f7890.jpg", "이슈브리핑 주간/11월 3주차": "assets/img/img-012-6775ff13.jpg", "이슈브리핑 주간/1월 1주차": "assets/img/img-013-be8d596b.jpg", "이슈브리핑 주간/1월 2주차": "assets/img/img-014-ef986bfa.jpg", "이슈브리핑 주간/1월 3주차": "assets/img/img-015-4ff3c82e.jpg", "이슈브리핑 주간/1월 4주차": "assets/img/img-016-80257d07.jpg", "이슈브리핑 월간/2026년 1월": "assets/img/img-017-3424081f.jpg", "이슈브리핑 주간/2월 1주차": "assets/img/img-018-d92c7fba.jpg", "이슈브리핑 주간/2월 2주차": "assets/img/img-019-af000cf1.jpg", "이슈브리핑 주간/2월 3주차": "assets/img/img-020-2c425f75.jpg", "이슈브리핑 주간/2월 4주차": "assets/img/img-021-0d72fe23.jpg", "이슈브리핑 월간/2026년 2월": "assets/img/img-022-0e679ef8.jpg", "이슈브리핑 주간/3월 1주차": "assets/img/img-023-41ac4ca3.jpg", "이슈브리핑 주간/3월 2주차": "assets/img/img-024-26dd06df.jpg", "이슈브리핑 주간/3월 3주차": "assets/img/img-025-96f350be.jpg", "이슈브리핑 주간/3월 4주차": "assets/img/img-026-055f0353.jpg", "이슈브리핑 월간/2026년 3월": "assets/img/img-027-935c7094.jpg", "이슈브리핑 주간/11월 4주차": "assets/img/img-028-24f09afe.jpg", "이슈브리핑 주간/11월 2주차": "assets/img/img-029-67a55c2d.jpg", "이슈브리핑 주간/10월 4주차": "assets/img/img-030-44d764cd.jpg", "이슈브리핑 주간/7월 3주차": "assets/img/img-031-3c1c8a04.jpg", "이슈브리핑 주간/7월 2주차": "assets/img/img-032-0b05ba42.jpg", "이슈브리핑 주간/9월 2주차": "assets/img/img-033-f24be87d.jpg", "이슈브리핑 주간/12월 2주차": "assets/img/img-034-3a2a488e.jpg", "이슈브리핑 주간/9월 4주차": "assets/img/img-035-fc9b3fd7.jpg", "이슈브리핑 주간/12월 1주차": "assets/img/img-036-fbaf5ff3.jpg", "이슈브리핑 주간/10월 2주차": "assets/img/img-037-bf2bde8d.jpg", "이슈브리핑 월간/2026년 9월": "assets/img/img-038-0ca19eb7.jpg", "이슈브리핑 주간/9월 3주차": "assets/img/img-039-76b88193.jpg", "이슈브리핑 월간/2026년 7월": "assets/img/img-040-c6849341.jpg", "이슈브리핑 주간/8월 2주차": "assets/img/img-041-fb9c5e6c.jpg", "이슈브리핑 월간/2026년 11월": "assets/img/img-042-69300359.jpg", "이슈브리핑 월간/2026년 10월": "assets/img/img-043-bc51010b.jpg", "이슈브리핑 주간/10월 1주차": "assets/img/img-044-9f86bad4.jpg", "이슈브리핑 주간/8월 4주차": "assets/img/img-045-ed8f191f.jpg", "이슈브리핑 주간/11월 1주차": "assets/img/img-046-56f717ee.jpg", "대가클래스/시즌3": "assets/img/img-047-66f182bf.jpg", "이슈브리핑 주간/8월 1주차": "assets/img/img-048-172ba8c3.jpg", "이슈브리핑 월간/2026년 8월": "assets/img/img-049-751aa912.jpg", "이슈브리핑 주간/4월 2주차": "assets/img/img-050-6eb79396.jpg", "이슈브리핑 주간/4월 4주차": "assets/img/img-051-d92c4486.jpg", "이슈브리핑 주간/6월 2주차": "assets/img/img-052-35c0d657.jpg", "이슈브리핑 주간/5월 2주차": "assets/img/img-053-76b603d6.jpg", "이슈브리핑 월간/2026년 4월": "assets/img/img-054-2f2c6996.jpg", "이슈브리핑 월간/2026년 5월": "assets/img/img-055-fa149d6c.jpg", "이슈브리핑 주간/5월 4주차": "assets/img/img-056-7f662b18.jpg", "이슈브리핑 주간/6월 1주차": "assets/img/img-057-1a776e1d.jpg", "이슈브리핑 주간/9월 1주차": "assets/img/img-058-d50355de.jpg", "이슈브리핑 월간/2026년 6월": "assets/img/img-059-604a7b73.jpg", "이슈브리핑 주간/4월 1주차": "assets/img/img-060-639a86b7.jpg", "이슈브리핑 주간/4월 3주차": "assets/img/img-061-a38c0d2a.jpg", "이슈브리핑 주간/7월 1주차": "assets/img/img-062-bc0c00e8.jpg", "이슈브리핑 주간/7월 4주차": "assets/img/img-063-0bbeb118.jpg", "이슈브리핑 주간/5월 3주차": "assets/img/img-064-bf3930f2.jpg", "이슈브리핑 주간/6월 3주차": "assets/img/img-065-b97549e2.jpg", "이슈브리핑 주간/6월 4주차": "assets/img/img-066-a7610f2b.jpg", "이슈브리핑 주간/5월 1주차": "assets/img/img-067-2c31c90d.jpg", "이슈브리핑 주간/10월 3주차": "assets/img/img-068-84d499dc.jpg", "모의투자/모의투자 1기 FU 1차": "assets/img/img-069-861e87f9.jpg", "모의투자/모의투자 1기 FU 2차": "assets/img/img-070-afda9d70.jpg", "모의투자/모의투자 1기 종강": "assets/img/img-071-7f28d7bf.jpg", "모의투자/모의투자 2기 OT": "assets/img/img-072-adbad58d.jpg", "모의투자/모의투자 2기 FU 1차": "assets/img/img-073-a474bd50.jpg", "모의투자/모의투자 2기 FU 2차": "assets/img/img-074-ec130874.jpg", "모의투자/모의투자 2기 FU 3차": "assets/img/img-075-53b63a5e.jpg", "모의투자/모의투자 2기 강평": "assets/img/img-076-15be52c0.jpg", "모의투자/모의투자 3기 FU 1차": "assets/img/img-077-d489afa6.jpg", "모의투자/모의투자 3기 FU 3차": "assets/img/img-078-0d68b5a4.jpg", "모의투자/모의투자 4기 OT": "assets/img/img-079-90a8ea9f.jpg", "모의투자/모의투자 4기 FU 1차": "assets/img/img-080-7059f95e.jpg", "모의투자/모의투자 4기 FU 2차": "assets/img/img-081-e8451da7.jpg", "모의투자/2026 마지막 강평": "assets/img/img-082-c983d6c9.jpg", "모의투자/2027 모의투자 1기 OT": "assets/img/img-083-ffb182c0.jpg", "딥테크/전기": "assets/img/img-084-11d28e6f.jpg", "딥테크/에너지": "assets/img/img-085-d230bc64.jpg", "딥테크/에너지/Part 04 · 1교시": "assets/img/img-086-7daf3f95.jpg", "딥테크/에너지/Part 07 · 2교시": "assets/img/img-087-c27253d9.jpg", "대가클래스/시즌1": "assets/img/img-088-27fa9be4.jpg", "대가클래스/시즌1/Part 01": "assets/img/img-089-5e8512c0.jpg", "대가클래스/시즌1/Part 02": "assets/img/img-090-a16ee4ea.jpg", "대가클래스/시즌1/Part 03": "assets/img/img-091-40578920.jpg", "대가클래스/시즌1/Part 05": "assets/img/img-092-19c09a94.jpg", "대가클래스/시즌1/Part 07": "assets/img/img-093-c9a43812.jpg", "대가클래스/시즌1/Part 08": "assets/img/img-094-d31c46fb.jpg", "대가클래스/시즌2": "assets/img/img-095-c54d6244.jpg", "대가클래스/시즌2/Part 01": "assets/img/img-096-7716e13b.jpg", "대가클래스/시즌2/Part 02": "assets/img/img-097-4c5fa3b6.jpg", "대가클래스/시즌2/Part 03": "assets/img/img-098-72a838f9.jpg", "대가클래스/시즌2/Part 06": "assets/img/img-099-408a8310.jpg", "대가클래스/시즌2/Part 07": "assets/img/img-100-8d258224.jpg", "대가클래스/시즌2/Part 08": "assets/img/img-101-c8ea73ae.jpg", "대가클래스 인물/100배 주식": "assets/img/img-102-22f843b5.jpg", "대가클래스/시즌3/Part 01": "assets/img/img-103-88826173.jpg", "대가클래스/시즌3/Part 02": "assets/img/img-104-7c5344e7.jpg", "대가클래스/시즌3/Part 04": "assets/img/img-105-bb1c8a0b.jpg", "대가클래스/시즌3/Part 05": "assets/img/img-106-aa91baf0.jpg", "대가클래스/시즌3/Part 06": "assets/img/img-107-f2562e53.jpg", "대가클래스/시즌3/Part 08": "assets/img/img-108-df57c6af.jpg", "대가클래스/시즌3/Part 03": "assets/img/img-109-c7d2ce4a.jpg", "대가클래스/시즌2/Part 04": "assets/img/img-110-1b7f3c8c.jpg", "대가클래스/시즌1/Part 06": "assets/img/img-111-57f4993a.jpg", "모의투자/모의투자 1기 OT": "assets/img/img-112-1f154d57.jpg", "모의투자/모의투자 2기 대회 데이터": "assets/img/img-113-7c3f0a98.jpg", "모의투자/모의투자 3기 OT": "assets/img/img-114-a47ae8a8.jpg", "모의투자/모의투자 3기 FU 2차": "assets/img/img-115-b7723b85.jpg", "모의투자/모의투자 3기 강평": "assets/img/img-116-70bfc8ac.jpg", "모의투자/모의투자 4기 FU 3차": "assets/img/img-117-08e65f08.jpg", "딥테크/전기/Part 01 · 1교시": "assets/img/img-118-ad33e80e.jpg", "딥테크/전기/Part 02 · 1교시": "assets/img/img-119-9ec28268.jpg", "딥테크/전기/Part 03 · 1교시": "assets/img/img-120-295c0eda.jpg", "딥테크/전기/Part 04 · 1교시": "assets/img/img-121-c4fadd40.jpg", "딥테크/전기/Part 05 · 1교시": "assets/img/img-122-9b391e99.jpg", "딥테크/전기/Part 06 · 1교시": "assets/img/img-123-2a188c61.jpg", "딥테크/전기/Part 14 · 3교시": "assets/img/img-124-f48fd148.jpg", "딥테크/전기/Part 10 · 2교시": "assets/img/img-125-4974b8fc.jpg", "딥테크/전기/Part 12 · 3교시": "assets/img/img-126-c1ee7e4c.jpg", "딥테크/전기/Part 09 · 2교시": "assets/img/img-127-2e9c46b4.jpg", "딥테크/전기/Part 13 · 3교시": "assets/img/img-128-8c823199.jpg", "딥테크/전기/Part 15 · 3교시": "assets/img/img-129-06aa9e6d.jpg", "딥테크/전기/Part 16 · 3교시": "assets/img/img-130-b3bdb351.jpg", "딥테크/전기/Part 07 · 2교시": "assets/img/img-131-de92e050.jpg", "딥테크/전기/Part 08 · 2교시": "assets/img/img-132-4d56dce1.jpg", "딥테크/전기/Part 11 · 2교시": "assets/img/img-133-59e6bf06.jpg", "딥테크/반도체": "assets/img/img-134-2d74b625.jpg", "딥테크/반도체/Part 01 · 1교시": "assets/img/img-135-4f7d832c.jpg", "딥테크/반도체/Part 02 · 1교시": "assets/img/img-136-c8977580.jpg", "딥테크/반도체/Part 03 · 1교시": "assets/img/img-137-1b218c3f.jpg", "딥테크/반도체/Part 04 · 1교시": "assets/img/img-138-6b3bfd92.jpg", "딥테크/반도체/Part 06 · 1교시": "assets/img/img-139-e4458d42.jpg", "딥테크/반도체/Part 07 · 1교시": "assets/img/img-140-e5ba265b.jpg", "딥테크/반도체/Part 09 · 2교시": "assets/img/img-141-38eea532.jpg", "딥테크/반도체/Part 10 · 3교시": "assets/img/img-142-907687f9.jpg", "딥테크/반도체/Part 05 · 1교시": "assets/img/img-143-0d553737.jpg", "딥테크/반도체/Part 08 · 2교시": "assets/img/img-144-ff5fe87b.jpg", "딥테크/반도체/Part 11 · 3교시": "assets/img/img-145-8edb383b.jpg", "딥테크/반도체/Part 12 · 4교시": "assets/img/img-146-17bb7190.jpg", "딥테크/반도체/Part 13 · 4교시": "assets/img/img-147-a5cfec31.jpg", "딥테크/반도체/Part 14": "assets/img/img-148-b11666c8.jpg", "이슈브리핑 주간/12월 4주차": "assets/img/img-149-c7dd3650.jpg", "이슈브리핑 주간/12월 3주차": "assets/img/img-150-d90f8915.jpg", "모의투자/2027 모의투자 1기 FU 1차": "assets/img/img-151-4badbcab.jpg", "딥테크/전기/Part 22": "assets/img/img-152-df9a4466.jpg", "이슈브리핑 월간/2026년 12월": "assets/img/img-153-ade236a5.jpg", "딥테크/전기/Part 19 · 4교시": "assets/img/img-154-73e87d75.jpg", "딥테크/전기/Part 20 · 4교시": "assets/img/img-155-5368150f.jpg", "딥테크/전기/Part 21 · 4교시": "assets/img/img-156-b753d276.jpg", "딥테크/에너지/Part 02 · 1교시": "assets/img/img-157-70cc6052.jpg", "딥테크/에너지/Part 03 · 1교시": "assets/img/img-158-7edc2748.jpg", "딥테크/에너지/Part 05 · 2교시": "assets/img/img-159-cabf9c1d.jpg", "딥테크/에너지/Part 06 · 2교시": "assets/img/img-160-da966665.jpg", "딥테크/에너지/Part 08 · 2교시": "assets/img/img-161-74c14af4.jpg", "딥테크/에너지/Part 17": "assets/img/img-162-9aa5a9e8.jpg", "딥테크/에너지/Part 01 · 1교시": "assets/img/img-163-f1be226d.jpg", "딥테크/에너지/Part 09 · 3교시": "assets/img/img-164-66ca04fc.jpg", "딥테크/에너지/Part 10 · 3교시": "assets/img/img-165-d8b436c1.jpg", "딥테크/에너지/Part 11 · 3교시": "assets/img/img-166-eadd0555.jpg", "딥테크/에너지/Part 12 · 3교시": "assets/img/img-128-8c823199.jpg", "딥테크/에너지/Part 13 · 4교시": "assets/img/img-167-86e8e3a7.jpg", "딥테크/에너지/Part 14 · 4교시": "assets/img/img-168-0ad25828.jpg", "딥테크/에너지/Part 15 · 4교시": "assets/img/img-169-45950c0b.jpg", "딥테크/에너지/Part 16 · 4교시": "assets/img/img-170-41226013.jpg", "딥테크/에너지 용어": "assets/img/img-171-78dab253.jpg"}; /* art/thumbs.json 에서 주입 */
  var CAT_THUMBS={
    /* '이슈브리핑 주간':'thumbs/weekly.jpg', */
  };
  var CAT_TINT={'이슈브리핑 월간':'#1b2a4a','이슈브리핑 주간':'#111315','모의투자':'#4a3620','대가클래스':'#23402f','딥테크':'#2e2552','특강':'#4f2630'};
  /* 임시 섬네일 : 정식 이미지를 받기 전까지 목록 카드에만 돌려 가며 씀.
     정식 이미지는 위 THUMBS, CAT_THUMBS 에 넣으면 그쪽이 먼저 적용됨. 다 바꾼 뒤에는 이 배열을 비우면 됨 */
  var TEMP_THUMBS=["assets/img/img-172-79cc9598.jpg", "assets/img/img-173-f9ddcf15.jpg", "assets/img/img-174-fedbd1ae.jpg", "assets/img/img-175-a0b9b5b6.jpg", "assets/img/img-176-9b6fe84d.jpg", "assets/img/img-177-ebfae338.jpg", "assets/img/img-178-8ddf3ed6.jpg", "assets/img/img-179-1f186840.jpg", "assets/img/img-180-b00bb394.jpg", "assets/img/img-181-c227a76e.jpg", "assets/img/img-182-8fd6f0c7.jpg", "assets/img/img-183-d8781a93.jpg", "assets/img/img-184-97af3476.jpg", "assets/img/img-185-485e540d.jpg", "assets/img/img-186-e3343200.jpg", "assets/img/img-187-83996197.jpg", "assets/img/img-188-b460169e.jpg", "assets/img/img-189-71ee5c2c.jpg", "assets/img/img-190-dff60725.jpg", "assets/img/img-191-a5fe2070.jpg"];
  var tempOrder=items.slice().sort(function(a,b){
    if(a.date!==b.date) return a.date<b.date?1:-1;
    return a.order-b.order;
  });
  function thumbSrc(it,part){
    var n=TEMP_THUMBS.length;
    if(part) return THUMBS[it.l1+'/'+it.l2+'/'+part.label]||(n?TEMP_THUMBS[(8+part.gi)%n]:'');
    return THUMBS[it.l1+'/'+it.l2]||CAT_THUMBS[it.l1]||(n?TEMP_THUMBS[tempOrder.indexOf(it)%n]:'');
  }
  function makeThumb(it,idx,part){
    var box=el('span','cthumb');
    box.style.setProperty('--tc',CAT_TINT[it.l1]||'#111315');
    var src=thumbSrc(it,part);
    if(src){
      var img=el('img');img.src=src;img.alt='';img.loading='lazy';
      img.onerror=function(){var n=TEMP_THUMBS.length,fb=(!part&&n)?TEMP_THUMBS[tempOrder.indexOf(it)%n]:'';if(fb&&img.src!==fb&&!img.dataset.fb){img.dataset.fb='1';img.src=fb;return;}img.remove();box.appendChild(placeholder(it,idx,part));};
      box.appendChild(img);
    }else{
      box.appendChild(placeholder(it,idx,part));
    }
    return box;
  }
  function placeholder(it,idx,part){
    var ph=el('span','ph');
    ph.appendChild(el('span','ph-cat',it.l1));
    ph.appendChild(el('span','ph-ttl',part?part.label:it.l2));
    ph.appendChild(el('span','ph-no',(idx<9?'0':'')+(idx+1)));
    return ph;
  }
  /* 지정된 이미지가 있는 글은 본문 머리에도 커버로 보여줌 */
  items.forEach(function(it){
    var src=THUMBS[it.l1+'/'+it.l2];
    var mast=it.el.querySelector('.masthead');
    if(!src||!mast) return;
    var fig=el('figure','cover'),img=el('img');
    img.src=src;img.alt='';img.loading='lazy';
    img.onerror=function(){fig.remove();};
    fig.appendChild(img);mast.parentNode.insertBefore(fig,mast.nextSibling);
  });

  /* ---------- 홈 (목록) ---------- */
  var cardsBox=$('cards'),heroTitle=$('hero-title'),heroDesc=$('hero-desc'),SITE=heroTitle.innerHTML;
  /* 최신순이 아니라 회차 순서(1, 2, 3)대로 보여줄 메뉴 */
  var ORDERED_MENUS=['대가클래스'];
  /* Hero 위쪽 작은 영문 라벨 : 메뉴마다 다르게 */
  var HERO_LABEL={
    '전체':'PJH Lecture Archiving',
    '이슈브리핑':'Issue Briefing',
    '모의투자':'The Investment Club',
    '대가클래스':'The Masters Class',
    '딥테크':'The Deep Tech Class',
    '특강':'Special Lecture'
  };
  /* Hero 설명 줄 : 메뉴마다 그 강의를 한 줄로 요약 */
  var HERO_DESC={
    '이슈브리핑':'한 주와 한 달의 시장을 움직인 이슈를 맥락으로 잇다',
    '모의투자':'실전 전에 매매 습관 교정, 시나리오 수립과 일지 복기',
    '대가클래스':'대가의 책 함께 읽기, 그들의 생각을 나의 투자 원칙으로',
    '딥테크':'산업 하나를 밑바닥부터 학습, 공정·기업·패권을 한 장의 지도로',
    '특강':'자본조달, 차트 등 한 가지 주제를 깊게 파고드는 강의'
  };
  /* Hero 배경 사진 : 홈은 기본 사진, 메뉴는 순서대로 hm1~hm5 */
  var HERO_PHOTO=['이슈브리핑','모의투자','대가클래스','딥테크','특강'];
  var tabBox=$('l2tabs'),chipBox=$('chips'),tabOf={},chipOf={};
  function renderHome(cat){
    var defs=TABS[cat]||[],tab=defs.length?(tabOf[cat]||null):null;
    var def=defs.filter(function(d){return d.k===tab;})[0]||null;
    if(!def) tab=null;
    var all=items.filter(function(it){return inMenu(it,cat);});
    var list=def?all.filter(def.f):all;
    /* 시기별 메뉴의 전체 탭에는 시기가 없는 글(용어 사전)을 넣지 않음 */
    if(!def&&PERIOD_MENUS.indexOf(cat)>=0) list=list.filter(function(it){return !!it.per;});
    /* 칩 */
    var ckey=cat+'/'+tab,chip=null,chipKeys=[],isPeriod=PERIOD_MENUS.indexOf(cat)>=0;
    if(def&&def.chip){
      list.slice().sort(isPeriod?perSort:function(a,b){return a.date<b.date?1:-1;}).forEach(function(it){
        var k=def.chip(it);if(k&&chipKeys.indexOf(k)<0) chipKeys.push(k);
      });
      if(def.chipOrder) chipKeys.sort(function(x,y){return def.chipOrder.indexOf(x)-def.chipOrder.indexOf(y);});
      chip=chipOf[ckey]||null;
      if(chipKeys.indexOf(chip)<0) chip=null;
      if(chip) list=list.filter(function(it){return def.chip(it)===chip;});
    }
    list.sort(function(a,b){
      if(isPeriod) return perSort(a,b);
      if(ORDERED_MENUS.indexOf(cat)>=0) return a.order-b.order;
      if(a.date!==b.date) return a.date<b.date?1:-1;
      return a.order-b.order;
    });
    /* 홈 상단 강의 수 : 용어집과 대가 소개 같은 정리용 글은 세지 않음 */
    var hc=$('hero-count'),nLec=items.filter(function(it){return !/용어/.test(it.l1)&&!/용어/.test(it.l2)&&it.l1!=='대가클래스 인물';}).length;
    hc.textContent='총 '+nLec+'개 강의';hc.hidden=cat!=='전체';
    $('hero-eyebrow').textContent=HERO_LABEL[cat]||HERO_LABEL['전체'];
    var heroBox=$('hero'),hk=HERO_PHOTO.indexOf(cat);
    heroBox.className='hero'+(hk>=0?' hm'+(hk+1):'');
    if(cat==='전체')heroTitle.innerHTML=SITE;else heroTitle.textContent=cat;
    heroDesc.textContent=cat==='전체'
      ? '지식에 대한 투자가 가장 높은 이자를 낸다'
      : (HERO_DESC[cat]||cat+' '+all.length+'편');
    tabBox.textContent='';
    if(defs.length){
      [null].concat(defs.map(function(d){return d.k;})).forEach(function(k){
        var b=el('button','l2tab'+(tab===k?' is-on':''),k||'전체');b.type='button';
        b.setAttribute('role','tab');b.setAttribute('aria-selected',tab===k?'true':'false');
        b.addEventListener('click',function(){tabOf[cat]=k;renderGnb(cat,k);renderHome(cat);});
        tabBox.appendChild(b);
      });
    }
    chipBox.textContent='';
    if(chipKeys.length>1||(def&&def.chipOrder&&chipKeys.length)){
      [null].concat(chipKeys).forEach(function(k){
        var b=el('button','chip'+(chip===k?' is-on':''),k||'전체');b.type='button';
        b.setAttribute('aria-pressed',chip===k?'true':'false');
        b.addEventListener('click',function(){chipOf[ckey]=k;renderHome(cat);});
        chipBox.appendChild(b);
      });
    }
    /* 카드 목록 : 글 전체 카드 뒤에, 나눠 볼 수 있는 강의는 Part 카드를 이어 붙임 */
    var entries=list.map(function(it){return {it:it};});
    if(def&&def.parts){
      list.forEach(function(it){it.parts.forEach(function(p){entries.push({it:it,part:p});});});
    }
    cardsBox.textContent='';
    /* 시기별 메뉴 : 달을 고르지 않았으면 달별로 묶어 보여주고, 달을 고르면 월간을 대표 카드로 올림 */
    var grouped=isPeriod&&!chip,lastKey=null;
    entries.forEach(function(en,idx){
      var it=en.it,p=en.part,feat=idx===0&&entries.length>3;
      if(isPeriod) feat=!grouped&&idx===0&&entries.length>1&&/월간/.test(it.l1);
      if(grouped&&it.per&&it.per.key!==lastKey){
        lastKey=it.per.key;
        var n=list.filter(function(x){return x.per&&x.per.key===lastKey;}).length;
        var mh=el('div','month-head');
        mh.appendChild(el('h2',null,it.per.label));mh.appendChild(el('span','c',n+'편'));
        cardsBox.appendChild(mh);
      }
      var c=el('button','card'+(feat?' feat':''));c.type='button';
      paint(c,menuOf(it.l1));
      c.appendChild(makeThumb(it,idx,p));
      var body=el('div','cbody');
      body.appendChild(el('p','cat',p?it.l1+' · '+it.l2+' · '+p.label:it.l1));
      var t=el('h2','ttl');
      t.appendChild(el('span',null,p?p.name:(def&&def.parts&&it.parts.length?it.l2+' 전체':it.l2)));
      body.appendChild(t);
      var lead=p?p.lead:it.lead;
      if(lead) body.appendChild(el('p','ex',lead));
      body.appendChild(el('p','meta',p?p.read:[it.range||it.date,it.read].filter(Boolean).join(' · ')));
      c.appendChild(body);
      c.addEventListener('click',function(){go(it,p);});
      cardsBox.appendChild(c);
    });
  }

  /* ---------- 화면 전환 ---------- */
  var prevBtn=$('pn-prev'),nextBtn=$('pn-next'),baseTitle=document.title,current=null,currentPart=null;
  function siblings(it){
    return items.filter(function(x){return x.l1===it.l1;}).sort(function(a,b){return a.order-b.order;});
  }
  function setPn(btn,it,label,part){
    btn.hidden=!it;
    if(!it) return;
    btn.querySelector('.d').textContent=label;
    btn.querySelector('.t').textContent=part?part.label+' · '+part.name:it.l2;
    btn.onclick=function(){go(it,part);};
  }
  function show(r){
    closeToc();closeGnb();
    var it=r.doc||null,cat=it?menuOf(it.l1):(r.cat||'전체');
    current=it;currentPart=it?(r.part||null):null;
    docs.forEach(function(d){d.classList.toggle('is-active',!!it&&d===it.el);});
    root.classList.toggle('view-doc',!!it);
    root.classList.toggle('view-home',!it);
    renderGnb(cat,it?tabFor(it):(tabOf[cat]||null));
    paint(root,cat);
    if(it){
      applyPart(it,currentPart);
      if(currentPart){
        document.title=title(it)+' · '+currentPart.label+' | '+baseTitle;
        var ps=it.parts,pk=ps.indexOf(currentPart);
        setPn(prevBtn,ps[pk-1]?it:null,'이전 '+currentPart.unit,ps[pk-1]);
        setPn(nextBtn,ps[pk+1]?it:null,'다음 '+currentPart.unit,ps[pk+1]);
      }else{
        document.title=title(it)+' | '+baseTitle;
        var sib=siblings(it),k=sib.indexOf(it);
        setPn(prevBtn,sib[k-1],'이전 글');
        setPn(nextBtn,sib[k+1],'다음 글');
      }
      $('back-home').textContent=menuOf(it.l1)+(tabFor(it)?' '+tabFor(it):'')+' 목록으로';
      $('back-home').onclick=backToList;
    }else{
      document.title=cat==='전체'?baseTitle:cat+' | '+baseTitle;
      renderHome(cat);
    }
    window.scrollTo({top:0,behavior:'auto'});
    if(pendingJump&&it&&it.el.contains(pendingJump)){
      var tgt=pendingJump;pendingJump=null;
      setTimeout(function(){jump(tgt);},80);
    }else pendingJump=null;
    onScroll();
  }
  /* 글이 속한 목록(메뉴, 탭, 칩)으로 돌아가기 : 글 끝 버튼과 본문 상단 뒤로가기가 함께 씀 */
  function backToList(){
    var it=current;
    if(!it){goCat('전체');return;}
    var m=menuOf(it.l1),tb=tabFor(it);
    tabOf[m]=tb;
    if(tb&&it.per&&PERIOD_MENUS.indexOf(m)>=0) chipOf[m+'/'+tb]=it.per.m+'월';
    if(tb&&m==='모의투자') chipOf[m+'/'+tb]=mockChip(it);
    goCat(m);
  }
  function hashOf(it,part){return '#/'+encodeURIComponent(it.l1)+'/'+encodeURIComponent(it.l2)+(part?'/p'+part.k:'');}
  function route(){
    var h=location.hash||'';
    if(h.indexOf('#/')!==0) return {cat:'전체'};
    var p=h.slice(2).split('/');
    try{
      var a=decodeURIComponent(p[0]||''),b=decodeURIComponent(p[1]||'');
      if(!a) return {cat:'전체'};
      if(!b) return {cat:menus().indexOf(a)>=0?a:'전체'};
      var it=items.filter(function(x){return x.l1===a&&x.l2===b;})[0];
      if(!it) return {cat:'전체'};
      var pm=/^p(\d+)$/.exec(p[2]||'');
      return {doc:it,part:pm?(it.parts[parseInt(pm[1],10)-1]||null):null};
    }catch(err){return {cat:'전체'};}
  }
  function nav(h){
    if(location.hash===h){show(route());return;}
    try{location.hash=h;}catch(err){show(route());}
  }
  function go(it,part){nav(hashOf(it,part));}
  function goCat(cat){nav(cat==='전체'?'#/':'#/'+encodeURIComponent(cat));}
  window.addEventListener('hashchange',function(){
    var h=location.hash||'';
    if(h&&h.indexOf('#/')!==0) return;
    show(route());
  });
  $('brand').addEventListener('click',function(){goCat('전체');});

  /* ---------- 검색 ---------- */
  var sBox=$('search'),sInput=$('search-input'),sOut=$('search-out'),sIndex=null,sHits=[],sSel=-1,sTimer=null,pendingJump=null;
  function norm(s){return (s||'').replace(/\s+/g,' ').trim();}
  function buildIndex(){
    var SEL='section > ul > li, .wrap > ul > li, .brief li, .term, .q, .pull, .memo blockquote, .part-lead, .timeline .step, figcaption, .standings tbody tr';
    sIndex=[];
    items.forEach(function(it){
      var d=it.el;
      function headOf(node){
        var box=node.closest('section, .part-head, .brief, .memo, .pull');
        if(!box) return '';
        var h=box.querySelector('.sec-head h2')||box.querySelector('h2');
        if(h) return norm(h.textContent);
        var lab=box.querySelector('.label');
        if(lab) return norm(lab.textContent);
        if(box.classList.contains('pull')) return '인용';
        return '';
      }
      function add(node,text,head,kind){
        text=norm(text);if(!text) return;
        sIndex.push({it:it,el:node,text:text,low:text.toLowerCase(),head:head,kind:kind});
      }
      [].forEach.call(d.querySelectorAll('.sec-head h2, .part-head h2, .sheet h3'),function(h){
        var t=h.cloneNode(true),n=t.querySelector('.num');if(n) n.remove();
        add(h.closest('section, .part-head')&&h.tagName==='H2'?h.closest('section, .part-head'):h,t.textContent,h.tagName==='H3'?headOf(h):'','h');
      });
      [].forEach.call(d.querySelectorAll(SEL),function(node){
        var text;
        if(node.classList.contains('term')){
          var dt=node.querySelector('dt'),dd=node.querySelector('dd');
          text=(dt?dt.textContent:'')+' : '+(dd?dd.textContent:'');
        }else if(node.classList.contains('q')){
          var st=node.querySelector('.stem');text=st?st.textContent:node.textContent;
        }else text=node.textContent;
        add(node,text,headOf(node),'b');
      });
    });
  }
  function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function markUp(text,toks){
    var low=text.toLowerCase(),spans=[];
    toks.forEach(function(t){
      var i=0;while((i=low.indexOf(t,i))>=0){spans.push([i,i+t.length]);i+=t.length;}
    });
    spans.sort(function(a,b){return a[0]-b[0];});
    var out='',pos=0;
    spans.forEach(function(sp){
      if(sp[0]<pos) return;
      out+=esc(text.slice(pos,sp[0]))+'<mark>'+esc(text.slice(sp[0],sp[1]))+'</mark>';pos=sp[1];
    });
    return out+esc(text.slice(pos));
  }
  function snippet(e,toks){
    var first=e.text.length;
    toks.forEach(function(t){var i=e.low.indexOf(t);if(i>=0&&i<first) first=i;});
    var from=Math.max(0,first-34),to=Math.min(e.text.length,from+132);
    return (from>0?'… ':'')+markUp(e.text.slice(from,to),toks)+(to<e.text.length?' …':'');
  }
  function runSearch(committed){
    var q=norm(sInput.value).toLowerCase(),shown=norm(sInput.value);
    sOut.textContent='';sHits=[];sSel=-1;
    if(!q){
      var hint=el('p','search-hint','본문, 제목, 용어 설명에서 찾습니다. 단어를 띄어 쓰면 모두 들어간 곳만 나옵니다.');
      sOut.appendChild(hint);
      var sg=el('div','search-sugg');
      ['엔비디아','금리','호르무즈','HBM','레버리지','버핏'].forEach(function(w){
        var c=el('button','chip',w);c.type='button';
        c.addEventListener('click',function(){sInput.value=w;runSearch();sInput.focus();});
        sg.appendChild(c);
      });
      sOut.appendChild(sg);
      return;
    }
    if(!sIndex) buildIndex();
    var toks=q.split(' ').filter(Boolean),res=[],perDoc={};
    sIndex.forEach(function(e,i){
      var ttl=(e.it.l1+' '+e.it.l2).toLowerCase(),score=0;
      for(var k=0;k<toks.length;k++){
        var t=toks[k],inText=e.low.indexOf(t)>=0;
        if(!inText&&!(e.kind==='h'&&ttl.indexOf(t)>=0)) return;
        if(inText) score+=2;
      }
      if(!score) return;
      if(e.kind==='h') score+=6;
      if(e.head&&toks.every(function(t){return e.head.toLowerCase().indexOf(t)>=0;})) score+=2;
      res.push({e:e,score:score,i:i});
    });
    res.sort(function(a,b){
      if(b.score!==a.score) return b.score-a.score;
      if(a.e.it.date!==b.e.it.date) return a.e.it.date<b.e.it.date?1:-1;
      return a.i-b.i;
    });
    res.forEach(function(r){perDoc[r.e.it.i]=1;});
    var docN=Object.keys(perDoc).length,MAX=80;
    var info=el('p','search-info');
    /* 엔터로 확정한 검색은 검색어를 함께 보여주고 결과 화면을 그대로 둠 */
    var head=committed?'<b>\u2018'+esc(shown)+'\u2019</b> 검색 결과 · ':'';
    info.innerHTML=res.length?head+'<b>'+res.length+'</b>곳 · 글 <b>'+docN+'</b>편':head+'찾은 결과가 없습니다. 다른 단어로 찾아보세요.';
    sOut.appendChild(info);
    res.slice(0,MAX).forEach(function(r){
      var e=r.e,b=el('button','hit');b.type='button';
      paint(b,menuOf(e.it.l1));
      var path=el('span','hit-path');
      path.appendChild(document.createTextNode(e.it.l1+' · '+e.it.l2));
      if(e.head){var s=el('span','s','  ›  '+e.head);path.appendChild(s);}
      b.appendChild(path);
      if(e.kind==='h'){
        var t=el('span','hit-ttl');t.innerHTML=markUp(e.text,toks);b.appendChild(t);
      }else{
        var sn=el('span','hit-snip');sn.style.marginTop='0';sn.innerHTML=snippet(e,toks);b.appendChild(sn);
      }
      b.addEventListener('click',function(){openHit(e);});
      sOut.appendChild(b);sHits.push({btn:b,e:e});
    });
    if(res.length>MAX) sOut.appendChild(el('p','search-more','앞의 '+MAX+'곳만 보여줍니다. 단어를 더 넣어 좁혀 보세요.'));
    $('search-body').scrollTop=0;
  }
  function openHit(e){
    closeSearch();
    if(current===e.it&&!currentPart){jump(e.el);return;}
    pendingJump=e.el;go(e.it);
  }
  function openSearch(){
    closeToc();closeGnb();
    root.classList.add('search-open');sBox.setAttribute('aria-hidden','false');
    runSearch(!!sDone&&sDone===norm(sInput.value));
    setTimeout(function(){sInput.focus();sInput.select();},60);
  }
  function closeSearch(){
    root.classList.remove('search-open');sBox.setAttribute('aria-hidden','true');
    sInput.blur();
  }
  function moveSel(d){
    if(!sHits.length) return;
    if(sSel>=0) sHits[sSel].btn.classList.remove('is-sel');
    sSel=(sSel+d+sHits.length)%sHits.length;
    var b=sHits[sSel].btn;b.classList.add('is-sel');b.scrollIntoView({block:'nearest'});
  }
  $('search-btn').addEventListener('click',openSearch);
  $('search-close').addEventListener('click',closeSearch);
  var sDone='';
  sInput.addEventListener('input',function(){sDone='';clearTimeout(sTimer);sTimer=setTimeout(function(){runSearch(false);},140);});
  sInput.addEventListener('keydown',function(ev){
    if(ev.isComposing||ev.keyCode===229) return;
    if(ev.key==='ArrowDown'){ev.preventDefault();moveSel(1);}
    else if(ev.key==='ArrowUp'){ev.preventDefault();moveSel(-1);}
    else if(ev.key==='Enter'){
      ev.preventDefault();clearTimeout(sTimer);
      if(sSel>=0){openHit(sHits[sSel].e);return;}
      sDone=norm(sInput.value);runSearch(true);
      if(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches) sInput.blur();
    }
  });
  document.addEventListener('keydown',function(ev){
    var open=root.classList.contains('search-open');
    if(ev.key==='Escape'&&open){closeSearch();return;}
    var tag=(ev.target&&ev.target.tagName)||'';
    if(open||tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
    if(ev.key==='/'||((ev.ctrlKey||ev.metaKey)&&(ev.key==='k'||ev.key==='K'))){ev.preventDefault();openSearch();}
  });

  /* ---------- 문서별 동작 : PDF, 퀴즈 ---------- */
  function buildAnswers(doc){
    var box=doc.querySelector('.print-only');
    if(!box) return;
    var qs=[].slice.call(doc.querySelectorAll('.q'));
    if(!qs.length) return;
    box.textContent='';
    box.appendChild(el('h2','pa-title','정답 및 해설'));
    box.appendChild(el('p','pa-key','정답 : '+qs.map(function(q,i){return 'Q'+(i+1)+'('+q.dataset.answer+')';}).join(', ')));
    qs.forEach(function(q,i){
      var ans=q.dataset.answer;
      var optText=q.querySelector('.opt[data-o="'+ans+'"] .t');
      var ex=q.querySelector('.explain p');
      var item=el('div','pa-item');
      item.appendChild(el('p','pa-head','Q'+(i+1)+'. 정답 '+ans+') '+(optText?optText.textContent:'')));
      if(ex) item.appendChild(el('p','pa-body',ex.textContent.replace(/^정답은\s*[A-E]\.\s*/,'')));
      box.appendChild(item);
    });
  }
  window.addEventListener('beforeprint',function(){if(current)buildAnswers(current.el);});

  /* ---------- MD로 복사 : 이슈브리핑 본문 하단 ---------- */
  function mdText(n){return (n?n.textContent:'').replace(/\s+/g,' ').trim();}
  function mdOwn(li){
    var s='';[].forEach.call(li.childNodes,function(c){
      if(c.nodeType===3) s+=c.textContent;
      else if(c.nodeType===1&&!/^(UL|OL)$/.test(c.tagName)) s+=c.textContent;
    });
    return s.replace(/\s+/g,' ').trim();
  }
  function mdList(ul,depth){
    var out=[];
    [].forEach.call(ul.children,function(li){
      if(li.tagName!=='LI') return;
      out.push(new Array(depth+1).join('  ')+'- '+mdOwn(li));
      [].forEach.call(li.children,function(c){if(/^(UL|OL)$/.test(c.tagName)) out=out.concat(mdList(c,depth+1));});
    });
    return out;
  }
  function mdBlock(node,out){
    [].forEach.call(node.children,function(c){
      var cl=c.classList,tag=c.tagName;
      if(cl.contains('sec-head')||cl.contains('score')||cl.contains('answer-key')||cl.contains('print-only')||cl.contains('md-copy')) return;
      if(tag==='H3'){
        var num=c.querySelector('.num'),t=mdText(c);
        if(num) t=t.slice(mdText(num).length).trim();
        out.push('','### '+t,'');
      }else if(tag==='UL'||tag==='OL'){
        out.push.apply(out,mdList(c,0));
      }else if(cl.contains('pull')){
        var ps=c.querySelectorAll('p'),ci=c.querySelector('cite');
        out.push('');
        if(ps.length) [].forEach.call(ps,function(p){out.push('> '+mdText(p));}); else out.push('> '+mdText(c));
        if(ci) out.push('> ('+mdText(ci)+')');
        out.push('');
      }else if(cl.contains('timeline')){
        out.push('');
        [].forEach.call(c.querySelectorAll('.step'),function(st){out.push('- '+mdText(st.querySelector('.when'))+' : '+mdText(st.querySelector('.what')));});
        out.push('');
      }else if(tag==='DL'){
        [].forEach.call(c.querySelectorAll('.term'),function(tm){
          var dt=tm.querySelector('dt'),en=dt?dt.querySelector('.en'):null,name=mdText(dt);
          if(en){name=name.slice(0,name.length-mdText(en).length).trim()+' ('+mdText(en)+')';}
          out.push('- '+name+' : '+mdText(tm.querySelector('dd')));
        });
      }else if(cl.contains('quiz')){
        [].forEach.call(c.querySelectorAll('.q'),function(q,i){
          out.push((i+1)+'. '+mdText(q.querySelector('.stem')));
          [].forEach.call(q.querySelectorAll('.opt'),function(o){
            out.push('   - '+o.getAttribute('data-o')+') '+mdText(o.querySelector('.t')));
          });
          var ex=q.querySelector('.explain p');
          if(ex) out.push('   - 해설 : '+mdText(ex));
        });
      }else if(tag==='P'){
        var t2=mdText(c);if(t2) out.push('',t2,'');
      }else if(tag==='DIV'||tag==='SECTION'){
        mdBlock(c,out);
      }
    });
  }
  function toMarkdown(doc){
    var sheet=doc.querySelector('.sheet'),out=[];
    var wm=mdText(sheet.querySelector('.wordmark')),by=sheet.querySelector('.byline'),bits=[];
    if(by) [].forEach.call(by.children,function(s){if(s.tagName==='SPAN'&&!s.classList.contains('dot')) bits.push(mdText(s));});
    out.push('# '+wm+(bits.length?' · '+bits[0]:''));
    if(bits.length>1) out.push('',bits.slice(1).join(' · '));
    var brief=sheet.querySelector('.brief');
    if(brief){out.push('','## '+mdText(brief.querySelector('.label')),'');out.push.apply(out,mdList(brief.querySelector('ul'),0));}
    [].forEach.call(sheet.children,function(c){
      var cl=c.classList;
      if(cl.contains('part-head')){
        out.push('','## '+mdText(c.querySelector('h2')),'');
        var lead=c.querySelector('.part-lead');if(lead) out.push(mdText(lead),'');
      }else if(c.tagName==='SECTION'){
        out.push('','## '+mdText(c.querySelector('.sec-head h2')||c.querySelector('h2')),'');
        mdBlock(c,out);
      }else if(cl.contains('memo')){
        out.push('','## '+mdText(c.querySelector('.label')),'');
        var p=c.querySelector('blockquote p');
        if(p) p.innerHTML.split(/<br\s*\/?>/i).forEach(function(h){
          var d=document.createElement('div');d.innerHTML=h;var t=mdText(d);if(t) out.push('> '+t);
        });
      }else if(cl.contains('pull')){
        mdBlock({children:[c]},out);
      }else if(c.tagName==='FOOTER'){
        var f=[];[].forEach.call(c.querySelectorAll('span'),function(s){f.push(mdText(s));});
        out.push('','---','',f.join(' · '));
      }
    });
    return out.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n';
  }
  function copyText(text,done){
    function fallback(){
      var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();
      var ok=false;try{ok=document.execCommand('copy');}catch(e){}
      document.body.removeChild(ta);done(ok);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){done(true);},fallback);
    }else fallback();
  }
  items.forEach(function(it){
    if(!/^이슈브리핑/.test(it.l1)) return;
    var sheet=it.el.querySelector('.sheet'),foot=sheet&&sheet.querySelector(':scope > footer');
    if(!sheet) return;
    var box=el('div','md-copy'),btn=el('button','md-btn'),lab=el('span','md-lab','MD로 복사'),msg=el('span','md-msg','본문 전체를 마크다운 텍스트로 복사합니다');
    btn.type='button';
    btn.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11"/><path d="M5 15V4h11"/></svg>';
    btn.appendChild(lab);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
    box.appendChild(btn);box.appendChild(msg);
    if(foot) sheet.insertBefore(box,foot); else sheet.appendChild(box);
    var timer=null;
    btn.addEventListener('click',function(){
      copyText(toMarkdown(it.el),function(ok){
        lab.textContent=ok?'복사했습니다':'복사하지 못했습니다';
        msg.textContent=ok?'메모 앱이나 문서에 붙여 넣으면 됩니다':'브라우저가 복사를 막았습니다. 다시 눌러 주세요';
        btn.classList.toggle('done',ok);
        clearTimeout(timer);
        timer=setTimeout(function(){lab.textContent='MD로 복사';msg.textContent='본문 전체를 마크다운 텍스트로 복사합니다';btn.classList.remove('done');},2200);
      });
    });
  });
  window.__toMarkdown=toMarkdown;

  docs.forEach(function(doc){
    var pdfBtn=doc.querySelector('.pdf-btn'),printHint=doc.querySelector('.print-hint');
    if(pdfBtn){
      pdfBtn.addEventListener('click',function(){
        var keep=document.title;
        try{
          document.title=pdfBtn.getAttribute('data-filename')||keep;
          buildAnswers(doc);window.print();
          setTimeout(function(){document.title=keep;},1000);
        }catch(err){
          document.title=keep;
          if(printHint) printHint.classList.add('show');
        }
      });
    }
    var qs=[].slice.call(doc.querySelectorAll('.q'));
    if(!qs.length) return;
    var scoreBox=doc.querySelector('.score'),scoreVal=doc.querySelector('.score .val');
    var resetBtn=doc.querySelector('.score .reset')||doc.querySelector('.score button');
    var keyBox=doc.querySelector('.answer-key');
    var palette=['#0A7D4B',(ACCENT[menuOf(doc.dataset.l1)]||ACCENT['전체']).mark,'#16181B','#0A7D4B','#8A9097'];
    function burst(host,count,originX){
      if(calm) return;
      for(var i=0;i<count;i++){
        var bit=el('span','confetti'+(i%3===0?' round':''));
        var angle=(-140+Math.random()*100)*Math.PI/180,dist=42+Math.random()*74;
        bit.style.setProperty('--x',originX||'22px');
        bit.style.setProperty('--dx',(Math.cos(angle)*dist*(Math.random()<.5?-1:1.25)).toFixed(1)+'px');
        bit.style.setProperty('--dy',(Math.sin(angle)*dist).toFixed(1)+'px');
        bit.style.setProperty('--rot',Math.round(-220+Math.random()*440)+'deg');
        bit.style.background=palette[i%palette.length];
        bit.style.animationDelay=(Math.random()*90).toFixed(0)+'ms';
        bit.addEventListener('animationend',function(){this.remove();});
        host.appendChild(bit);
      }
    }
    function renderScore(){
      var done=0,right=0;
      qs.forEach(function(q){if(q.dataset.picked){done++;if(q.dataset.picked===q.dataset.answer)right++;}});
      if(!done){
        scoreVal.textContent='문항을 선택하면 정답과 해설이 바로 표시됩니다';
        if(keyBox) keyBox.classList.remove('show');
        return;
      }
      scoreVal.innerHTML=qs.length+'문항 중 <span class="n">'+right+'</span>개 정답 · '+done+'문항 응답';
      if(done===qs.length){
        if(keyBox){
          keyBox.textContent='정답 : '+qs.map(function(q,i){return 'Q'+(i+1)+'('+q.dataset.answer+')';}).join(', ');
          keyBox.classList.add('show');
        }
        if(right===qs.length){
          scoreVal.innerHTML='전 문항 정답 <span class="n">'+right+'/'+qs.length+'</span>';
          burst(scoreBox,26,'50%');
        }
      }
    }
    qs.forEach(function(q){
      var opts=[].slice.call(q.querySelectorAll('.opt'));
      var explain=q.querySelector('.explain'),verdict=explain.querySelector('.verdict');
      opts.forEach(function(btn){
        btn.addEventListener('click',function(){
          if(q.dataset.picked) return;
          var picked=btn.dataset.o,answer=q.dataset.answer,ok=(picked===answer);
          q.dataset.picked=picked;
          opts.forEach(function(o){
            o.disabled=true;
            if(o.dataset.o===answer){o.classList.add('is-right');o.querySelector('.mark').textContent='정답';}
          });
          if(!ok){btn.classList.add('is-wrong');btn.querySelector('.mark').textContent='내 선택';}
          else{btn.classList.add('celebrate');burst(btn,16);setTimeout(function(){btn.classList.remove('celebrate');},600);}
          verdict.textContent=ok?'정답입니다':'아쉽습니다';
          verdict.className='verdict '+(ok?'right':'wrong');
          explain.classList.add('show');
          renderScore();
        });
      });
    });
    if(resetBtn){
      resetBtn.addEventListener('click',function(){
        [].forEach.call(doc.querySelectorAll('.confetti'),function(c){c.remove();});
        qs.forEach(function(q){
          delete q.dataset.picked;
          q.querySelector('.explain').classList.remove('show');
          [].forEach.call(q.querySelectorAll('.opt'),function(o){
            o.disabled=false;o.classList.remove('is-right','is-wrong','celebrate');
            o.querySelector('.mark').textContent='';
          });
        });
        renderScore();
        var quiz=doc.querySelector('.quiz');
        if(quiz) quiz.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
      });
    }
    renderScore();
  });

  /* ---------- 시작 : 여기까지 왔을 때만 화면 전환 모드로 바꿈 ---------- */
  root.className+=' js';
  show(route());
})();
