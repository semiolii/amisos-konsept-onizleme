const azHareket=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];

// Tam ekran menü (dar ekranlar)
const menu=$("#menu"),acBtn=$(".ustbar .menu-dugme");
function menuAc(a){menu.classList.toggle("acik",a);acBtn.setAttribute("aria-expanded",a);document.body.classList.toggle("kilit",a);
  $("main").inert=a;if(a)$("[data-kapat]").focus();else acBtn.focus()}
if(menu&&acBtn){acBtn.addEventListener("click",()=>menuAc(true));$("[data-kapat]").addEventListener("click",()=>menuAc(false));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("acik"))menuAc(false)});
  $$("a",menu).forEach(a=>a.addEventListener("click",()=>{const h=a.getAttribute("href");if(h.startsWith("#")||h===(location.pathname.split("/").pop()||"index.html"))menuAc(false)}))}
$$("[data-yil]").forEach(e=>e.textContent=new Date().getFullYear());

// Kaydırınca belirme
const bel=$$(".belir");
if(!("IntersectionObserver"in window))bel.forEach(e=>e.classList.add("gorundu"));
else{const o=new IntersectionObserver(g=>g.forEach(x=>{if(x.isIntersecting){x.target.classList.add("gorundu");o.unobserve(x.target)}}),{threshold:.1});
bel.forEach(e=>e.getBoundingClientRect().top<innerHeight?e.classList.add("gorundu"):o.observe(e))}

// Rakam sayacı
const say=$$("[data-say]");
if(say.length&&"IntersectionObserver"in window&&!azHareket){
  const o=new IntersectionObserver(g=>g.forEach(x=>{if(!x.isIntersecting)return;o.unobserve(x.target);
    const h=+x.target.dataset.say,t0=performance.now();
    const a=t=>{const k=Math.min(1,(t-t0)/1200),v=Math.round(h*(1-Math.pow(1-k,3)));x.target.textContent=v.toLocaleString("tr-TR");if(k<1)requestAnimationFrame(a)};requestAnimationFrame(a)}),{threshold:.6});
  say.forEach(e=>{e.textContent="0";o.observe(e)});
}else say.forEach(e=>e.textContent=(+e.dataset.say).toLocaleString("tr-TR"));

// Hero videosu
const hv=$("[data-hero]");
if(hv){if(azHareket){hv.removeAttribute("autoplay");hv.pause()}else hv.play().catch(()=>{})}

// Yatay şeritler: ok düğmeleri
$$("[data-serit]").forEach(s=>{
  const kap=s.closest("[data-serit-kap]")||s.parentElement;
  const adim=()=>{const k=s.firstElementChild;return k?k.offsetWidth+20:300};
  $("[data-ileri]",kap)?.addEventListener("click",()=>s.scrollBy({left:adim(),behavior:"smooth"}));
  $("[data-geri]",kap)?.addEventListener("click",()=>s.scrollBy({left:-adim(),behavior:"smooth"}));
});

// Mekan ayrıntı penceresi
const mekanAc=id=>{const d=$("#mekan-"+id);if(d&&d.showModal){d.showModal();document.body.classList.add("kilit")}};
$$("[data-mekan]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();mekanAc(a.dataset.mekan)}));
$$("dialog.mekan-pen").forEach(d=>{
  d.addEventListener("close",()=>document.body.classList.remove("kilit"));
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
  $("[data-pen-kapat]",d)?.addEventListener("click",()=>d.close());
});

// Galeri: filtre + lightbox
const gal=$("[data-galeri]");
if(gal){
  const ogeler=$$("[data-kat]",gal),dugmeler=$$("[data-filtre]"),daha=$("[data-daha]");
  let kat="hepsi",hepsi=false;
  const uygula=()=>{const f=kat!=="hepsi";gal.classList.toggle("filtrelendi",f);
    ogeler.forEach(o=>o.hidden=f?!o.dataset.kat.split(" ").includes(kat):(o.classList.contains("ek")&&!hepsi));
    const gor=ogeler.filter(o=>!o.hidden);gal.dataset.n=gor.length;ogeler.forEach(o=>o.classList.remove("son2","son3"));if(f){const n=gor.length;if(n===5)gor.slice(3).forEach(o=>o.classList.add("son2"));if(n===7)gor.slice(4).forEach(o=>o.classList.add("son3"))}daha.parentElement.hidden=f;daha.textContent=hepsi?"Daha az göster":"Tüm organizasyonları incele";daha.setAttribute("aria-expanded",hepsi)};
  dugmeler.forEach(b=>b.addEventListener("click",()=>{dugmeler.forEach(x=>x.setAttribute("aria-pressed",x===b));kat=b.dataset.filtre;uygula()}));
  daha.addEventListener("click",()=>{hepsi=!hepsi;uygula()});uygula();
  const lb=$("#lb"),lbImg=$("img",lb),lbYazi=$("[data-lb-yazi]",lb);let liste=[],i=0;
  const goster=n=>{i=(n+liste.length)%liste.length;const im=$("img",liste[i]);lbImg.src=im.src;lbImg.alt=im.alt;lbYazi.textContent=im.alt+" · "+(i+1)+"/"+liste.length};
  ogeler.forEach(o=>o.addEventListener("click",()=>{liste=ogeler.filter(x=>!x.hidden);goster(liste.indexOf(o));lb.showModal();document.body.classList.add("kilit")}));
  $("[data-lb-ileri]",lb).addEventListener("click",()=>goster(i+1));
  $("[data-lb-geri]",lb).addEventListener("click",()=>goster(i-1));
  $("[data-lb-kapat]",lb).addEventListener("click",()=>lb.close());
  lb.addEventListener("close",()=>document.body.classList.remove("kilit"));
  lb.addEventListener("click",e=>{if(e.target===lb)lb.close()});
  lb.addEventListener("keydown",e=>{if(e.key==="ArrowRight")goster(i+1);if(e.key==="ArrowLeft")goster(i-1)});
}

// Galeri: sabit ızgara, kategori süzgeci, "tümünü göster"; tıklayınca büyük görüntüleyici
const gr=$("[data-gr]");
if(gr){
  const hepsi=$$(".gk",gr),dBtn=$("[data-gr-daha]"),gv=$("#gv"),gm=$("[data-gv-m]"),gy=$("[data-gv-y]"),ILK=+gr.dataset.ilk||8;
  let kat="hepsi",acik=false,liste=[],gi=0;
  const uygula=()=>{const eslesen=hepsi.filter(k=>kat==="hepsi"||k.dataset.kat===kat);
    hepsi.forEach(k=>{const i=eslesen.indexOf(k);k.hidden=i<0||(!acik&&i>=ILK);const v=$("video",k);if(v&&k.hidden)v.pause()});
    dBtn.parentElement.hidden=eslesen.length<=ILK;
    dBtn.textContent=acik?"Daha az göster":"Tümünü göster ("+eslesen.length+")"};
  $$("[data-gf]").forEach(b=>b.addEventListener("click",()=>{kat=b.dataset.gf;acik=false;dBtn.setAttribute("aria-expanded","false");$$("[data-gf]").forEach(x=>x.classList.toggle("on",x===b));uygula();gr.scrollLeft=0}));
  dBtn.addEventListener("click",()=>{acik=!acik;dBtn.setAttribute("aria-expanded",acik);uygula()});
  if("IntersectionObserver"in window&&!azHareket){
    const io=new IntersectionObserver(g=>g.forEach(x=>{const v=$("video",x.target);if(!v)return;
      if(x.isIntersecting&&!x.target.hidden){v.preload="auto";v.play().catch(()=>{})}else v.pause()}),{threshold:.6});
    hepsi.forEach(k=>{if(k.classList.contains("gk-v"))io.observe(k)})}
  const goster=n=>{gi=(n+liste.length)%liste.length;const k=liste[gi];gm.replaceChildren();
    if(k.dataset.tip==="video"){const v=document.createElement("video");v.src=k.dataset.src;v.controls=true;v.autoplay=true;v.playsInline=true;gm.appendChild(v)}
    else{const im=document.createElement("img");im.src=k.dataset.src;im.alt=$("img",k).alt;gm.appendChild(im)}
    gy.textContent=k.dataset.cap+" · "+(gi+1)+" / "+liste.length};
  hepsi.forEach(k=>k.addEventListener("click",()=>{liste=hepsi.filter(x=>!x.hidden);goster(liste.indexOf(k));gv.showModal();document.body.classList.add("kilit")}));
  $("[data-gv-ileri]").addEventListener("click",()=>goster(gi+1));
  $("[data-gv-geri]").addEventListener("click",()=>goster(gi-1));
  $("[data-gv-kapat]").addEventListener("click",()=>gv.close());
  gv.addEventListener("close",()=>{gm.replaceChildren();document.body.classList.remove("kilit")});
  gv.addEventListener("click",e=>{if(e.target===gv)gv.close()});
  gv.addEventListener("keydown",e=>{if(e.key==="ArrowRight")goster(gi+1);if(e.key==="ArrowLeft")goster(gi-1)});
  uygula();
}

// Harita: tıklayınca yüklenir (çerezsiz açılış)
const hr=$("[data-harita]");
if(hr)$("[data-harita-ac]",hr).addEventListener("click",()=>{
  const f=document.createElement("iframe");f.src="https://www.google.com/maps?q="+encodeURIComponent(hr.dataset.q)+"&output=embed";
  f.title="Amisos Organizasyon ofis konumu";f.loading="lazy";f.referrerPolicy="no-referrer-when-downgrade";f.allowFullscreen=true;hr.replaceChildren(f)});

// Referans şeridi: sonsuz kayma için liste bir kez çoğaltılır
const ry=$("[data-ref]");
if(ry&&!azHareket){[...ry.children].forEach(li=>{const k=li.cloneNode(true);k.setAttribute("aria-hidden","true");$("img",k).alt="";ry.appendChild(k)});ry.classList.add("kayiyor")}

// Planlama sihirbazı: adım adım sorar, bilgileri WhatsApp mesajı olarak açar (sunucu yok)
const KAPASITE={"Amisos Garden":[["Davet düzeni",null,200,""],["Nikah düzeni",null,300,""]],"Teras Kat":[["Davet düzeni",null,200,""],["Nikah düzeni",null,300,""]],"Nişan Salonu":[["Nişan salonu",null,200,""]],"Kına Salonu":[["Kına salonu",null,200,""]]};
// Aynı sihirbaz hem açılır pencerede hem Hakkımızda bölümünde çalışır
const pencere=$("#pw"),gomulu=$("[data-pw-gomulu]");
// tür kartlarına simge (iki formda da)
if(pencere){
  const IKON={"Düğün ve Nikah":'<circle cx="9" cy="14" r="6"/><circle cx="15" cy="14" r="6"/><path d="M12 3v2"/>',"Nişan":'<circle cx="12" cy="15" r="6"/><path d="M9.5 6L12 3l2.5 3L12 9z"/>',"Kına Gecesi":'<path d="M12 3c3 3 3 5 0 7-3-2-3-4 0-7zM9 13h6v8H9z"/>',"Sünnet":'<path d="M4 18h16M4 18L3 7l5.5 4L12 5l3.5 6L21 7l-1 11"/>',"Mezuniyet":'<path d="M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.7 8.5 2.7 12 0v-5.500M22 9v6"/>',"Kurumsal Davet":'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',"Diğer":'<path d="M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'};
  $$("[name=tur]",pencere).forEach(r=>r.nextElementSibling.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IKON[r.value]+'</svg>'));
}
if(pencere&&gomulu){const k=$(".pw-sag",pencere).cloneNode(true);$("[data-pw-kapat]",k).remove();
  gomulu.appendChild(k)}
const sihirbaz=(pw,pf)=>{
  const tr=n=>(+n).toLocaleString("tr-TR");
  const val=n=>{const e=pf.elements[n];return e?(e.value||"").trim():""};
  const tarihYaz=d=>d?new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}):"";
  const bolumler=$$("[data-adim]",pf),bar=$("[data-pw-bar]",pw),hata=$("[data-pw-hata]",pf),geri=$("[data-pw-geri]",pf),ileri=$("[data-pw-ileri]",pf);
  let sira=[],n=0;
  const alanlar=()=>KAPASITE[val("mekan")]||null;
  const hesapla=()=>{sira=["tur","mekan"];const L=alanlar();if(L&&L.length>1)sira.push("alan");sira.push("tarih","kisi","iletisim")};
  const secAlan=()=>{const L=alanlar();return L?L[Math.max(0,+(val("alan")||0))]:null};
  const alanListe=()=>{const L=alanlar();const k=$("[data-alan-liste]",pf);
    k.innerHTML=L&&L.length>1?L.map((a,i)=>{const t=a[1]&&a[2]?tr(a[1])+" – "+tr(a[2])+" kişi":a[1]?tr(a[1])+"+ kişi":tr(a[2])+" kişiye kadar";
      return '<label class="pw-k"><input type="radio" name="alan" value="'+i+'"><span>'+a[0]+'<small>'+t+(a[3]?" · "+a[3]:"")+'</small></span></label>'}).join(""):"";
    $("[data-alan-baslik]",pf).textContent=(val("mekan")||"Mekan")+" için hangi alan?"};
  // kapasite müşterinin verdiği rakamlar; alanı belli olmayanda mekanın en yüksek rakamı (300) sınırdır
  const sinir=()=>{const a=secAlan();return a&&a[2]?a[2]:300};
  const yerAdi=()=>{const a=secAlan();return a?val("mekan")+" ("+a[0].toLocaleLowerCase("tr-TR")+")":"Mekanımız"};
  const ipucu=()=>{const e=$("[data-kisi-ipucu]",pf),k=+val("kisi"),m=sinir(),asim=k>m;e.classList.toggle("uyari",asim);
    e.textContent=asim?yerAdi()+" en fazla "+tr(m)+" kişi alır. Sayıyı azaltın ya da başka alan seçin.":yerAdi()+": en fazla "+tr(m)+" kişi"};
  const bugunYazi=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
  const adGecerli=()=>/\p{L}{2,}\s+\p{L}{2,}/u.test(val("ad"));
  const telGecerli=()=>/^[2-5]\d{9}$/.test(val("tel").replace(/\D/g,"").replace(/^(90|0)/,""))&&!/[^\d\s()+-]/.test(val("tel"));
  // bir adımda devam etmeye engel olan şeyi söyler; engel yoksa boş döner
  const engel=ad=>{
    if(ad==="tur"&&!val("tur"))return "Bir organizasyon türü seçin.";
    if(ad==="mekan"&&!val("mekan"))return "Bir alan seçin. Karar vermediyseniz \"Henüz karar vermedim\" yeterli.";
    if(ad==="alan"&&val("alan")==="")return "Bir düzen seçin.";
    if(ad==="tarih"){if(!val("tarih"))return "Devam etmek için bir tarih seçin.";if(val("tarih")<bugunYazi())return "Geçmiş bir tarih seçilemez."}
    if(ad==="kisi"){const k=Number(val("kisi"));if(!val("kisi"))return "Davetli sayısını seçin ya da yazın.";if(!Number.isInteger(k)||k<1)return "Geçerli bir kişi sayısı yazın.";if(k>sinir())return yerAdi()+" en fazla "+tr(sinir())+" kişi alır."}
    if(ad==="iletisim"){if(!adGecerli())return "Adınızı ve soyadınızı yazın.";if(!telGecerli())return "Telefonu 05xx xxx xx xx biçiminde yazın."}
    return ""};
  const durum=()=>{const ad=sira[n];
    if(ad==="tarih"||ad==="kisi")ileri.setAttribute("aria-disabled",!!engel(ad));else ileri.removeAttribute("aria-disabled");
    if(ad==="kisi"){ipucu();$$(".ks button",pf).forEach(b=>b.disabled=+b.dataset.n>sinir())}};
  const satirlar=()=>{const a=secAlan(),L=alanlar();
    return [["Tür",val("tur")],["Mekan",val("mekan")+(a&&L.length>1?" · "+a[0]:"")],["Tarih",tarihYaz(val("tarih"))],["Davetli",val("kisi")?tr(val("kisi"))+" kişi":""]].filter(x=>x[1])};
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const ozet=()=>{$("[data-pw-ozet]",pf).innerHTML=satirlar().map(x=>"<div><dt>"+esc(x[0])+"</dt><dd>"+esc(x[1])+"</dd></div>").join("")};
  const modal=pw.tagName==="DIALOG";
  const goster=(odak=true)=>{hesapla();const ad=sira[n];setTimeout(durum,0);
    bolumler.forEach(b=>b.hidden=b.dataset.adim!==ad);
    const son=n===sira.length-1;
    $("[data-pw-rozet]",bolumler.find(b=>b.dataset.adim===ad)).textContent=son?"Son adım":"Adım "+(n+1)+" / "+sira.length;
    bar.style.width=Math.round((n+1)/sira.length*100)+"%";
    geri.hidden=n===0;ileri.innerHTML=son?"WhatsApp ile gönder <span aria-hidden=\"true\">→</span>":"Devam Et <span aria-hidden=\"true\">→</span>";
    hata.hidden=true;pw.dispatchEvent(new CustomEvent("adim",{detail:n}));if(ad==="alan")alanListe();if(ad==="kisi")ipucu();if(ad==="iletisim")ozet();
    const f=$("input:not([type=radio]),textarea",bolumler.find(b=>b.dataset.adim===ad));if(f&&odak&&modal&&window.innerWidth>800)f.focus()};
  const gec=()=>{hesapla();const ad=sira[n],m=engel(ad);
    if(ad==="iletisim"){pf.elements.ad.setAttribute("aria-invalid",!adGecerli());pf.elements.tel.setAttribute("aria-invalid",!telGecerli())}
    if(m){hata.textContent=m;hata.hidden=ad==="kisi";if(ad==="kisi")ipucu();return false}
    hata.hidden=true;
    if(ad==="iletisim"){gonder();return true}
    n++;goster();return true};
  const gonder=()=>{const satir=[["Ad Soyad",val("ad")],["Telefon",val("tel")]].concat([["Organizasyon türü",val("tur")]],satirlar().slice(1).map(x=>[x[0]==="Davetli"?"Tahmini davetli sayısı":x[0],x[1]]),[["Not",val("mesaj")]]).filter(x=>x[1]).map(x=>x[0]+": "+x[1]);
    const metin="Merhaba, Amisos Konsept için bilgi almak istiyorum.\n"+satir.join("\n");
    window.open("https://wa.me/"+pf.dataset.wa+"?text="+encodeURIComponent(metin),"_blank","noopener");
    $("[data-teklif-not]",pf).hidden=false};
  ileri.addEventListener("click",gec);
  geri.addEventListener("click",()=>{if(n>0){n--;goster()}});
  pf.addEventListener("submit",e=>{e.preventDefault();gec()});
  pf.addEventListener("change",e=>{const t=e.target;
    if(t.name==="mekan"){pf.elements.alan&&[...pf.querySelectorAll('[name=alan]')].forEach(x=>x.checked=false)}});
  // seçeneğe tıklamak (daha önce seçili olana da) sonraki adıma geçirir; art arda tıklama adım atlatmaz
  let bekle=0;
  pf.addEventListener("click",e=>{if(e.target.type==="radio"){clearTimeout(bekle);bekle=setTimeout(gec,220)}});
  pf.addEventListener("input",e=>{const t=e.target;hata.hidden=true;t.removeAttribute("aria-invalid");durum()});
  const gun=pf.elements.tarih;if(gun&&gun.type==="date")gun.min=bugunYazi();
  if(!modal){goster(false);return}
  const ac=()=>{n=0;goster();pw.showModal();document.body.classList.add("kilit")};
  $$("[data-plan-ac]").forEach(b=>b.addEventListener("click",ac));
  $("[data-pw-kapat]",pw).addEventListener("click",()=>pw.close());
  pw.addEventListener("close",()=>document.body.classList.remove("kilit"));
  pw.addEventListener("click",e=>{if(e.target===pw)pw.close()});
  hesapla();
};
if(pencere){const f=$("[data-pw]",pencere);sihirbaz(pencere,f);takvim(f);davetli(f)}
// Hakkımızda fotoğrafı: form ilerledikçe kare yumuşakça değişir
if(gomulu&&pencere){const ilk=$("#hakkinda .o-iki>img");
  if(ilk){const kutu=document.createElement("div"),serit=document.createElement("div");kutu.className="o-slayt";ilk.replaceWith(kutu);kutu.appendChild(serit);serit.appendChild(ilk);
    // yalnız iyi kareler; her adımda karışık sırayla gelir, hepsi gösterilmeden tekrar etmez
    const KARE=[["garden-aksam","Amisos Garden akşam düzeni"],["garden-havadan","Amisos Garden havadan görünüm"],["garden-nikah","Teras katta nikah düzeni"],["salon-genis","Kapalı salon"],["salon-sahne","Salon sahnesi"],["kis-yol","Gece ışıkları altında çiçekli kemer"],["kis-kemer","Kış bahçesinde ateş ve şemsiye"],["kis-semsiye","Mekanın gece havadan görünümü"]]
      .map(x=>{const i=new Image();i.src="img/g/"+x[0]+".webp?n=3";i.alt=x[1];return i});
    const karistir=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
    let deste=[],simdi=ilk,son=0;
    gomulu.addEventListener("adim",e=>{if(e.detail===son)return;son=e.detail;
      if(!deste.length)deste=karistir(KARE.filter(i=>i.getAttribute("src")!==simdi.getAttribute("src")));
      const yeni=deste.pop().cloneNode();simdi=yeni;
      // kare çözülmeden gösterilmez; yeni kare eskisinin üstünde yavaşça belirir ve hafif yakından yerine oturur
      yeni.decode().catch(()=>{}).then(()=>{if(simdi!==yeni)return;serit.appendChild(yeni);
        const temizle=()=>{while(serit.firstChild!==yeni&&serit.contains(yeni))serit.firstChild.remove()};
        if(azHareket)return temizle();
        yeni.animate([{opacity:0},{opacity:1}],{duration:1200,easing:"cubic-bezier(.4,0,.2,1)"}).finished.then(temizle,temizle);
        yeni.animate([{transform:"scale(1.07)"},{transform:"scale(1)"}],{duration:2600,easing:"cubic-bezier(.16,1,.3,1)"})})})}
  sihirbaz(gomulu,$("[data-pw]",gomulu));takvim($("[data-pw]",gomulu));davetli($("[data-pw]",gomulu))}
// Gömülü formda kişi sayısı: hazır sayılara dokunulur, istenirse elle yazılır
function davetli(pf){
  const bolum=$('[data-adim="kisi"]',pf),girdi=pf.elements.kisi,ileri=$("[data-pw-ileri]",pf);if(!bolum||!girdi)return;
  const etiket=girdi.closest("label"),kutu=document.createElement("div");kutu.className="ks";
  kutu.innerHTML=[50,100,150,200,250,300].map(n=>'<button type="button" data-n="'+n+'" aria-pressed="false"><b>'+n+"</b><small>kişi</small></button>").join("");
  etiket.before(kutu);
  // asıl alan gizlenir; elle yazma kutusu yalnız kişinin kendi yazdığını gösterir, kart seçimi tekrar etmez
  const elle=document.createElement("input");elle.type="number";elle.min="1";elle.inputMode="numeric";elle.placeholder="Farklı bir sayı yazın";elle.setAttribute("aria-label","Farklı bir davetli sayısı");
  girdi.type="hidden";etiket.replaceChildren(elle,girdi);
  elle.addEventListener("input",()=>{girdi.value=elle.value;girdi.dispatchEvent(new Event("input",{bubbles:true}))});
  const yaz=()=>{$$("button",kutu).forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===girdi.value&&!elle.value));
    if(!bolum.hidden)ileri.innerHTML=(+girdi.value?(+girdi.value).toLocaleString("tr-TR")+" kişi · Devam Et":"Kişi sayısını seçin")+' <span aria-hidden="true">→</span>'};
  kutu.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;elle.value="";girdi.value=girdi.value===b.dataset.n?"":b.dataset.n;girdi.dispatchEvent(new Event("input",{bubbles:true}))});
  pf.addEventListener("input",e=>{if(e.target===girdi)yaz()});
  pf.closest(".pw").addEventListener("adim",()=>setTimeout(yaz,0))}
// Gömülü formda tarih kutusu yerine dokunarak seçilen aylık takvim
function takvim(pf){
  const bolum=$('[data-adim="tarih"]',pf),girdi=pf.elements.tarih,ileri=$("[data-pw-ileri]",pf);if(!bolum||!girdi)return;
  girdi.type="hidden";const etiket=girdi.closest("label");bolum.appendChild(girdi);etiket.remove();$(".pw-ipucu",bolum)?.remove();
  const kutu=document.createElement("div");kutu.className="tk";bolum.appendChild(kutu);
  const bugun=new Date();bugun.setHours(0,0,0,0);let ay=new Date(bugun.getFullYear(),bugun.getMonth(),1);
  const iki=n=>String(n).padStart(2,"0"),deger=d=>d.getFullYear()+"-"+iki(d.getMonth()+1)+"-"+iki(d.getDate());
  const uzun=d=>d.toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"});
  const dugme=()=>{if(bolum.hidden)return;ileri.innerHTML=(girdi.value?uzun(new Date(girdi.value+"T12:00:00"))+" · Devam Et":"Tarih seçin")+' <span aria-hidden="true">→</span>'};
  const ciz=()=>{const y=ay.getFullYear(),m=ay.getMonth(),bos=(ay.getDay()+6)%7,son=new Date(y,m+1,0).getDate(),ilkAy=y===bugun.getFullYear()&&m===bugun.getMonth();
    let h='<div class="tk-bas"><button type="button" data-ay="-1" aria-label="Önceki ay"'+(ilkAy?" disabled":"")+'>‹</button><b aria-live="polite">'+ay.toLocaleDateString("tr-TR",{month:"long",year:"numeric"})+'</b><button type="button" data-ay="1" aria-label="Sonraki ay">›</button></div><div class="tk-g">'+["Pt","Sa","Ça","Pe","Cu","Ct","Pz"].map(g=>"<i>"+g+"</i>").join("")+"<span></span>".repeat(bos);
    for(let g=1;g<=son;g++){const d=new Date(y,m,g),v=deger(d);h+='<button type="button" data-gun="'+v+'" aria-label="'+uzun(d)+'" aria-pressed="'+(girdi.value===v)+'"'+(d<bugun?" disabled":"")+">"+g+"</button>"}
    kutu.innerHTML=h+"<span></span>".repeat(42-bos-son)+"</div>"};
  kutu.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.ay){ay=new Date(ay.getFullYear(),ay.getMonth()+ +b.dataset.ay,1);ciz();$('[data-ay="'+b.dataset.ay+'"]',kutu).focus({preventScroll:true})}
    else{girdi.value=girdi.value===b.dataset.gun?"":b.dataset.gun;$$("[data-gun]",kutu).forEach(x=>x.setAttribute("aria-pressed",x.dataset.gun===girdi.value));dugme();girdi.dispatchEvent(new Event("input",{bubbles:true}))}});
  pf.closest(".pw").addEventListener("adim",dugme);ciz()}

// Menü içindeki planlama butonu menüyü kapatır
if(menu)$$("[data-plan-ac]",menu).forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{menuAc(false);document.body.classList.add("kilit")},0)));

// Yorumlar: alttaki ilerleme çubuğu, 5'erli sayfa, belirli sürede kendiliğinden ilerler
(()=>{const k=$("[data-yr]");if(!k)return;let p=0,zm=null,dur=false;
  const kartBoy=()=>k.children[0].offsetWidth+(parseFloat(getComputedStyle(k).columnGap)||0);
  const say=()=>Math.max(1,Math.floor((k.clientWidth+(parseFloat(getComputedStyle(k).columnGap)||0)+2)/kartBoy()));
  const sayfa=()=>Math.ceil(k.children.length/say());
  const adim=()=>say()*kartBoy();
  const kay=h=>{const b=k.scrollLeft,t0=performance.now(),s=560;
    if(azHareket){k.scrollLeft=h;return}
    const f=t=>{const x=Math.min(1,(t-t0)/s),e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;k.scrollLeft=b+(h-b)*e;if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const git=(i,elle)=>{p=(i+sayfa())%sayfa();kay(p*adim());if(elle)yeniden()};
  const yeniden=()=>{clearInterval(zm);zm=null;if(!azHareket)zm=setInterval(()=>{if(!dur&&!document.hidden)git(p+1)},6000)};
  const bar=$("[data-yr-bar]"),th=bar&&$("i",bar);
  const ciz=()=>{if(!th)return;const mx=k.scrollWidth-k.clientWidth,o=mx>0?k.scrollLeft/mx:0,w=Math.max(.12,k.clientWidth/k.scrollWidth);th.style.width=w*100+"%";th.style.left=o*(1-w)*100+"%"};
  if(bar){const tasi=e=>{const r=bar.getBoundingClientRect(),w=th.getBoundingClientRect().width,o=Math.min(1,Math.max(0,(e.clientX-r.left-w/2)/(r.width-w)));k.scrollLeft=o*(k.scrollWidth-k.clientWidth);yeniden()};
    let s=false;bar.addEventListener("pointerdown",e=>{s=true;bar.setPointerCapture(e.pointerId);tasi(e)});bar.addEventListener("pointermove",e=>{if(s)tasi(e)});bar.addEventListener("pointerup",()=>s=false)}
  k.parentElement.addEventListener("pointerenter",()=>dur=true);k.parentElement.addEventListener("pointerleave",()=>dur=false);
  k.addEventListener("scroll",()=>{ciz();const x=Math.round(k.scrollLeft/adim());if(x!==p&&Math.abs(k.scrollLeft-x*adim())<4)p=x},{passive:true});
  addEventListener("resize",()=>{git(0);ciz()});ciz();yeniden()})();

// İletişim formu: WhatsApp'ta hazır mesaj açar (gönderme kullanıcıda)
(()=>{const f=$("[data-ic-form]");if(!f)return;const h=$("[data-ic-hata]");
  f.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(f),ad=(d.get("ad")||"").trim(),tel=(d.get("tel")||"").trim();
    if(!ad||!tel){h.hidden=false;return}h.hidden=true;
    const m="Merhaba, ben "+ad+". Konu: "+d.get("konu")+"."+(d.get("mesaj").trim()?"\n"+d.get("mesaj").trim():"")+"\nTelefon: "+tel;
    window.open("https://wa.me/905447157790?text="+encodeURIComponent(m),"_blank","noopener")});
  f.addEventListener("input",()=>{h.hidden=true})})();

// Kademeli beliriş: kart gruplarında çocuklar sırayla gelir
(()=>{const g=$$(".hz,.mk-serit,.gr,.rakam-ic,.ic-liste,.sss2,.foot-grid,.hs-liste");if(!g.length)return;
  g.forEach(c=>{c.classList.add("sira");[...c.children].forEach((k,i)=>k.style.setProperty("--i",Math.min(i,8)))});
  if(azHareket||!("IntersectionObserver"in window)){g.forEach(c=>c.classList.add("gorundu"));return}
  const o=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add("gorundu");o.unobserve(x.target)}}),{threshold:.12});
  g.forEach(c=>o.observe(c))})();

/* alt bilgi görünürken WhatsApp düğmesi çekilir (masaüstü) */
(function(){var f=document.querySelector(".o-alt"),w=document.querySelector(".wa-sabit");if(f&&w)new IntersectionObserver(function(e){w.classList.toggle("gizli",e[0].isIntersecting&&matchMedia("(min-width:761px)").matches)}).observe(f)})();

/* üst menü: kaydırınca dolgulu */
(function(){var u=document.querySelector(".ustbar");function d(){u.classList.toggle("dolu",scrollY>40)}addEventListener("scroll",d,{passive:true});d()})();

/* telefonda açılış ekranında WhatsApp düğmesi bilgi bandını kapatmasın */
(function(){var w=document.querySelector(".wa-sabit");if(!w)return;function d(){w.classList.toggle("ust-gizli",scrollY<innerHeight*.5)}addEventListener("scroll",d,{passive:true});d()})();

/* Instagram şeridi: videolar ekrandayken sessiz ve döngüde oynar */
(function(){var v=[].slice.call(document.querySelectorAll("[data-reel]"));if(!v.length||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
function d(){v.forEach(function(x){var r=x.getBoundingClientRect(),g=r.bottom>0&&r.top<innerHeight&&!document.hidden;x.muted=true;if(g){if(x.paused)x.play().catch(function(){})}else if(!x.paused)x.pause()})}
addEventListener("scroll",d,{passive:true});addEventListener("resize",d);document.addEventListener("visibilitychange",d);d()})();

/* alan penceresi: alan kartları sayfa değiştirmeden açılır */
document.querySelectorAll("dialog.ap").forEach(d=>{
  const ana=d.querySelector(".ap-ana"),kler=[...d.querySelectorAll(".ap-k")],ilk=ana.innerHTML;
  const isaretle=k=>kler.forEach(x=>x.toggleAttribute("aria-current",x===k));
  kler.forEach(k=>k.addEventListener("click",()=>{
    isaretle(k);
    const video=k.dataset.tip==="video",e=document.createElement(video?"video":"img");
    if(video){e.controls=e.autoplay=e.muted=e.loop=e.playsInline=true}else e.alt=k.getAttribute("aria-label");
    e.src=k.dataset.src;ana.replaceChildren(e);
  }));
  const kapat=()=>d.close();
  d.querySelector(".ap-kapat").addEventListener("click",kapat);
  d.addEventListener("click",e=>{if(e.target===d)kapat()});
  d.querySelectorAll("[data-plan-ac]").forEach(b=>b.addEventListener("click",kapat));
  d.addEventListener("close",()=>{ana.innerHTML=ilk;isaretle(kler[0]);if(!document.querySelector("dialog[open]"))document.body.classList.remove("kilit")});
  document.querySelectorAll('main a[href="'+d.id.slice(3)+'.html"]').forEach(a=>a.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();d.showModal();d.scrollTop=0;document.body.classList.add("kilit");
  }));
});

/* ana sayfa galerisi: her sekmenin sonunda ilgili bitiş kartı */
document.querySelectorAll("[data-gf]").forEach(b=>b.addEventListener("click",()=>
  document.querySelectorAll("[data-son]").forEach(k=>k.hidden=k.dataset.son!==b.dataset.gf)));
