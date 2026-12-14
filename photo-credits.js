(() => {
 "use strict";
 const items=new Map((window.ACTIVITIES||[]).map(item=>[item.id,item]));
 function link(href,text){const a=document.createElement("a");const u=new URL(href,document.baseURI.startsWith("about:")?"https://example.invalid/":document.baseURI);if(!["https:","http:","file:"].includes(u.protocol))return document.createTextNode(text);a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=text;return a;}
 function updateCredit(host,id){
  if(!host)return;const item=items.get(id);const previous=host.querySelector(":scope > [data-photo-credit]");
  if(previous?.dataset.photoCredit===id)return;
  previous?.remove();if(!item)return;
  const p=document.createElement("div");p.className="photo-credit";p.dataset.photoCredit=id;
  if(item.imageType==="illustration"){const note=document.createElement("p");note.textContent="Yapay zekâ ile oluşturulmuş temsili görsel";p.append(note);}
  else if(item.imageArtist){const author=document.createElement("span");author.textContent=item.imageArtist;p.append(author," · ");}
  if(item.imageLicense){if(item.imageLicenseUrl)p.append(link(item.imageLicenseUrl,item.imageLicense));else p.append(document.createTextNode(item.imageLicense));p.append(" · ");}
  if(item.imageSource)p.append(link(item.imageSource,"Görsel kaynağı"));
  if(item.imageRightsStatus==="unverified"){const note=document.createElement("p");note.textContent="Yeniden kullanım izni doğrulanmadı.";p.append(note);}
  host.append(p);
 }
 const root=document.getElementById("route-directory");
 function cards(){root?.querySelectorAll(".route-detail[data-route-id]").forEach(card=>updateCredit(card.querySelector(".route-detail-content"),card.dataset.routeId));}
 if(root){new MutationObserver(cards).observe(root,{childList:true});cards();}
 const dialog=document.getElementById("detail");if(dialog){const update=()=>{if(dialog.open)updateCredit(dialog.querySelector("article"),dialog.dataset.routeId);};new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:["open","data-route-id"]});update();}
 const tour=document.getElementById("tour-scene");if(tour){const host=document.createElement("div");host.className="atlas-photo-credit";tour.after(host);const update=()=>updateCredit(host,tour.dataset.routeId);new MutationObserver(update).observe(tour,{attributes:true,attributeFilter:["data-route-id"]});update();}
})();
