/* ============ SORIACO — CSS 3D snack pouch interaction ============ */
(function(){
  const stage=document.getElementById('heroVisual');
  const pouch=document.getElementById('heroPouch');
  if(!stage||!pouch) return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced) return;
  let frame=0, x=0, y=0, tx=0, ty=0;
  function move(event){
    const rect=stage.getBoundingClientRect();
    tx=((event.clientX-rect.left)/rect.width-.5)*19;
    ty=((event.clientY-rect.top)/rect.height-.5)*-13;
    if(!frame) frame=requestAnimationFrame(update);
  }
  function update(){
    x+=(tx-x)*.16; y+=(ty-y)*.16;
    pouch.style.setProperty('--tilt-y',`${-16+x}deg`);
    pouch.style.setProperty('--tilt-x',`${3+y}deg`);
    if(Math.abs(tx-x)>.08||Math.abs(ty-y)>.08) frame=requestAnimationFrame(update);
    else frame=0;
  }
  stage.addEventListener('pointermove',move,{passive:true});
  stage.addEventListener('pointerleave',()=>{tx=0;ty=0;if(!frame)frame=requestAnimationFrame(update);},{passive:true});
})();
