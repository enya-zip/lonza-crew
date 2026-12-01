// Original 102 BPM electro/breakbeat arrangement, 128 bars (~3m49s).
// Audio-clock scheduling avoids timer jitter; separate buses keep FX and music independent.
export function createAudio(getPrefs,getState,getPage){
 const A={
 ctx:null,musicTimer:null,step:0,next:0,
 attach(c){
  this.ctx=c;this.master=c.createGain();this.master.gain.value=.85;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=18;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.16;
  this.music=c.createGain();this.music.gain.value=.34;this.effects=c.createGain();this.effects.gain.value=.5;
  this.music.connect(comp);this.effects.connect(comp);comp.connect(this.master).connect(c.destination);
  this.noiseBuffer=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.noiseBuffer.getChannelData(0);let seed=819;
  for(let i=0;i<d.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;d[i]=(seed>>>0)/2147483648-1;}
 },
 init(){
  if(!this.ctx){try{this.attach(new(window.AudioContext||window.webkitAudioContext)());}catch{return;}}
  if(this.ctx.state==='suspended')this.ctx.resume().then(()=>this.sync()).catch(()=>{});
  this.sync();
 },
 synth(freq,dur,vol,wave,t,bus,cutoff=5000,to=0){
  const c=this.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
  o.type=wave;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.85);
  f.type='lowpass';f.frequency.setValueAtTime(cutoff,t);f.frequency.exponentialRampToValueAtTime(Math.max(100,cutoff*.28),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(f).connect(g).connect(bus);o.start(t);o.stop(t+dur+.02);
  o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();};
 },
 noise(dur,vol,cut,t,bus,type='highpass'){
  const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  n.buffer=this.noiseBuffer;f.type=type;f.frequency.value=cut;f.Q.value=.7;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  n.connect(f).connect(g).connect(bus);n.start(t);n.stop(t+dur);
  n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};
 },
 kick(t,vol=.65){this.synth(140,.22,vol,'sine',t,this.music,170,43);this.noise(.018,.07,3000,t,this.music);},
 snare(t){this.noise(.13,.23,1600,t,this.music,'bandpass');this.synth(190,.105,.2,'triangle',t,this.music,1400,125);this.noise(.08,.09,2300,t+.018,this.music);},
 beat(t,step){
  const s=getState(),playing=getPage()==='game',bar=Math.floor(step/16)%128,k=step%16,phrase=Math.floor(bar/8),section=Math.floor(bar/16);
  const root=[73.416,58.27,65.406,55][Math.floor(bar/2)%4];
  const breakdown=section===3||section===6,energy=playing?Math.min(3,1+Math.floor(s.combo/3)):0;
  const full=!breakdown&&(section>0||bar>=4||playing);
  if(k===0||(full&&[6,8,11].includes(k))||(energy>1&&k===14))this.kick(t,k===11?.38:.65);
  if(full&&(k===4||k===12))this.snare(t);
  if(k%2===0)this.noise(k===6||k===14?.12:.04,full?.11:.065,6500,t,this.music);
  if(full&&energy>1&&k%4===3)this.noise(.025,.035,8000,t+.008,this.music);
  const bassPatterns=[[0,3,6,8,10,14],[0,2,7,8,11,14],[0,6,8,12,15],[0,3,8,10,13]];
  if(bassPatterns[phrase%4].includes(k)){
   const octave=k===14||k===15?2:1;
   this.synth(root*octave,.20,.22,'sine',t,this.music,700);
   this.synth(root*octave,.16,.07,'sawtooth',t,this.music,450+energy*300);
  }
  const motifs=[[0,7,12,10,7,3,5,7],[12,10,7,5,3,7,0,3],[0,3,7,14,12,7,10,5],[7,12,15,14,10,7,5,3]];
  if(k%2===0&&(full||k%4===0)){
   const sem=motifs[phrase%4][(k/2+(bar%2)*3)%8];
   const f=root*4*2**(sem/12);this.synth(f,.20,.045,'triangle',t,this.music,2300+energy*600);
   this.synth(f,.17,.014,'triangle',t+.16,this.music,1800);
  }
  if(k===0){
   [0,3,7].forEach((semi,i)=>this.synth(root*2*2**(semi/12),1.5,.028,'triangle',t+i*.012,this.music,900));
   if(bar%8===7&&full)this.noise(.32,.04,3000,t,this.music);
  }
  if(full&&bar%4===3&&k>=13){if(k%2===1)this.snare(t);else this.noise(.04,.07,5500,t,this.music);}
 },
 sync(){
  if(!this.ctx)return;const p=getPrefs(),s=getState(),wanted=p.music&&!document.hidden&&s.mode!=='paused',t=this.ctx.currentTime;
  this.music.gain.cancelScheduledValues(t);this.music.gain.setTargetAtTime(wanted?.34:0,t,.025);
  this.effects.gain.cancelScheduledValues(t);this.effects.gain.setTargetAtTime(p.sound&&!document.hidden&&s.mode!=='paused'?.5:0,t,.015);
  if(wanted&&!this.musicTimer){this.next=t+.04;this.musicTimer=setInterval(()=>this.schedule(),25);this.schedule();}
  if(!wanted&&this.musicTimer){clearInterval(this.musicTimer);this.musicTimer=null;}
 },
 schedule(){
  if(!this.ctx||this.ctx.state!=='running')return;
  const now=this.ctx.currentTime;if(this.next<now-.2)this.next=now+.02;
  while(this.next<now+.12){this.beat(this.next,this.step++);this.next+=60/102/4;}
 },
 signal(pad){
  if(!this.ctx||!getPrefs().sound)return;const t=this.ctx.currentTime;this.synth([587.33,739.99,880][pad],.15,.13,'sine',t,this.effects,4000);
 },
 fx(kind){
  if(!getPrefs().sound||!this.ctx||document.hidden)return;
  const t=this.ctx.currentTime,s=getState(),b=this.effects;
  if(kind==='hit'){
   const f=[660,880,440,554,698,784,523,587,988,466,622,554,740,880,659][s.station%15]*2**(Math.min(s.combo,8)/24);
   this.synth(f,.12,.14,'triangle',t,b,4200);this.synth(f*1.5,.14,.065,'sine',t+.035,b);
   this.noise(.025,.065,s.station===2?1300:3500,t,b,'bandpass');
  }else if(kind==='complete'){
   [587.33,739.99,880,1174.66].forEach((f,i)=>this.synth(f,.28,.16,'triangle',t+i*.065,b,5000));
   this.synth(110,.3,.17,'sine',t,b,300,55);this.noise(.18,.06,2500,t,b);
   if(s.combo>=3)this.synth(1760,.4,.06,'sine',t+.22,b);
  }else if(kind==='miss'||kind==='timeout'){
   this.synth(230,.19,.18,'sawtooth',t,b,900,80);this.noise(.08,.065,1200,t,b,'bandpass');
  }else if(kind==='warning'){
   this.synth(880,.065,.08,'sine',t,b);this.synth(880,.065,.06,'sine',t+.1,b);
  }else this.synth(600,.04,.06,'triangle',t,b,2200);
 },
 stop(){if(this.musicTimer)clearInterval(this.musicTimer);this.musicTimer=null;if(this.ctx){this.music.gain.setValueAtTime(0,this.ctx.currentTime);this.effects.gain.setValueAtTime(0,this.ctx.currentTime);}}
 };return A;
}
