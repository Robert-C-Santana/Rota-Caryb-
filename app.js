(() => {
 const photos=window.ROTA_PHOTOS||[],grid=document.querySelector("#grid"),count=document.querySelector("#count"),empty=document.querySelector("#empty"),dlg=document.querySelector("#viewer"),full=document.querySelector("#full"),caption=document.querySelector("#caption"),download=document.querySelector("#download");
 let current=0,startX=0;
 count.textContent=photos.length+" fotografias";
 empty.hidden=photos.length>0;
 photos.forEach((p,i)=>{
   const link=document.createElement("a");link.className="tile gallery-link";link.href=p.src;link.title=p.caption||p.alt||"Rota Carybé";link.setAttribute("aria-label","Ampliar fotografia "+(i+1));
   const figure=document.createElement("figure");figure.className="gallery-image";
   const img=document.createElement("img");img.src=p.src;img.alt=p.alt||"";img.loading="lazy";img.decoding="async";
   const figcaption=document.createElement("figcaption");figcaption.textContent=p.caption||p.alt||"Rota Carybé";
   figure.append(img,figcaption);link.append(figure);link.addEventListener("click",e=>{e.preventDefault();show(i)});grid.append(link);
 });
 function show(i){if(!photos.length)return;current=(i+photos.length)%photos.length;const p=photos[current];full.src=p.src;full.alt=p.alt||"";caption.textContent=p.caption||p.alt||"Fotografia";download.href=p.src;download.download=p.src.split("/").pop()||"rota-carybe.jpg";if(!dlg.open)dlg.showModal()}
 document.querySelector("#close").onclick=()=>dlg.close();
 document.querySelector("#prev").onclick=()=>show(current-1);document.querySelector("#next").onclick=()=>show(current+1);
 dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
 document.addEventListener("keydown",e=>{if(!dlg.open)return;if(e.key==="ArrowLeft")show(current-1);if(e.key==="ArrowRight")show(current+1)});
 dlg.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});
 dlg.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)show(current+(dx<0?1:-1))},{passive:true});
})();