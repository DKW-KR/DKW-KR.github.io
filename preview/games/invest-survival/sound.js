// 효과음. 원본의 소리를 그대로 옮겼다.
export const Sfx = {
  ctx:null,
  muted:false,
  init(){
    if(!this.ctx){
      try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ this.ctx=null; }
    }
    if(this.ctx && this.ctx.state==='suspended'){ this.ctx.resume().catch(()=>{}); }
  },
  beep(freq,dur,type,vol,delay,slideTo){
    if(!this.ctx||this.muted) return;
    try{
      const t0=this.ctx.currentTime+(delay||0);
      const o=this.ctx.createOscillator();
      const g=this.ctx.createGain();
      o.type=type||'sine';
      o.frequency.setValueAtTime(freq,t0);
      if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t0+dur);
      g.gain.setValueAtTime(0.0001,t0);
      g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t0); o.stop(t0+dur+0.04);
    }catch(e){}
  },
  tap(){ this.init(); this.beep(760,.05,'sine',.05); },
  select(){ this.init(); this.beep(980,.06,'triangle',.06); },
  tick(){ this.beep(1350,.035,'square',.028); },
  up(){ this.init(); this.beep(523.25,.11,'triangle',.13,0); this.beep(659.25,.11,'triangle',.13,.07); this.beep(880,.22,'triangle',.12,.14); },
  down(){ this.init(); this.beep(392,.12,'sawtooth',.07,0); this.beep(311,.14,'sawtooth',.07,.08); this.beep(233,.26,'sawtooth',.07,.16); },
  hold(){ this.init(); this.beep(440,.08,'sine',.05); this.beep(440,.08,'sine',.03,.09); },
  bankrupt(){ this.init();
    this.beep(160,.5,'sine',.16,0,60); this.beep(120,.6,'triangle',.1,.08,45);
    this.beep(80,.7,'sawtooth',.06,.16,40);
  },
  goal(){ this.init();
    [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>this.beep(f,.26,'triangle',.13,i*.09));
    this.beep(1568,.5,'sine',.08,.46);
  }
};
