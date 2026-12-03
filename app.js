(() => {
 const photos=window.ROTA_PHOTOS||[], grid=document.querySelector("#grid"), count=document.querySelector("#count"), empty=document.querySelector("#empty"), dlg=document.querySelector("#viewer"), full=document.querySelector("#full"), caption=document.querySelector("#caption"), download=document.querySelector("#download");
 let current=0;
 count.textContent=photos.length+" fotografias";
 empty.hidden=photos.length>0;
 photos.forEach((p,i)=>{const b=document.createElement("button");b.className="tile";b.type="button";b.setAttribute("aria-label",p.alt||"Abrir fotografia "+(i+1));const img=document.createElement("img");img.src=p.src;img.alt=p.alt||"";img.loading="lazy";img.decoding="async";b.append(img);b.addEventListener("click",()=>show(i));grid.append(b)});
 function show(i){if(!photos.length)return;current=(i+photos.length)%photos.length;const p=photos[current];full.src=p.src;full.alt=p.alt||"";caption.textContent=p.caption||p.alt||"Fotografia";download.href=p.src;download.download=(p.src.split("/").pop()||"rota-carybe.jpg");if(!dlg.open)dlg.showModal()}
 document.querySelector("#close").onclick=()=>dlg.close();document.querySelector("#prev").onclick=()=>show(current-1);document.querySelector("#next").onclick=()=>show(current+1);dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
 document.addEventListener("keydown",e=>{if(!dlg.open)return;if(e.key==="ArrowLeft")show(current-1);if(e.key==="ArrowRight")show(current+1)});
 let startX=0;dlg.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});dlg.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)show(current+(dx<0?1:-1))},{passive:true});
})();