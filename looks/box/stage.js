// The stage, first half (the second is stage.html). On a desktop the Box look is shown the way it was composed, for a
// window of about 1477 by 1033: whatever the window's size, the page is laid out for that one and scaled as a whole to
// fit, and what the window has beyond that proportion goes to the stage the Bey stands on.
//
// The page cannot do that to itself: under a zoom or a transform its media queries, its window units and every
// measurement a script takes would still be the real window's. So the page is shown inside a frame of the composed
// size, which stage.html scales. To the page, that frame is simply its window: nothing in it knows about the scale.
//
// This half is printed into the page's head by the build and only sends a desktop browser to stage.html, which then
// loads this same address in its frame (and puts the address back in the bar). A phone or a tablet stays here, as the
// page always was; so does an automated browser (a test drives the page itself), unless it asks with ?stage=on.
// To see the page plain on a desktop: ?stage=off in the address, or localStorage 'bbx.stage' = 'off'.
(()=>{
 if(self!==top)return
 let off=false,on=false
 try{
  off=/[?&]stage=off\b/.test(location.search)||localStorage.getItem('bbx.stage')==='off'
  on=/[?&]stage=on\b/.test(location.search)
 }catch{}
 if(off||!matchMedia('(hover:hover) and (pointer:fine)').matches||(navigator.webdriver&&!on))return
 // (Nothing of this page is to be seen or heard in the instant before the other one takes over.)
 document.documentElement.style.visibility='hidden'
 window.bbxSoundLab=true
 location.replace('/stage.html#'+encodeURIComponent(location.pathname+location.search+location.hash))
})()
