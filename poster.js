// v7.1: romantic copy moved lower, with safe bottom margin; 5-color themes kept
const ROMANTIC_LINES = [
  "今晚的月色很乖，像把心事藏好替我说喜欢；风从操场尽头吹过来，你的名字就顺着晚霞亮了一下。",
  "我们不必很厉害，刚好彼此喜欢就已经很浪漫；从图书馆到食堂的路灯，都在把温柔分给来回的我们。",
  "愿你所有的等待都有回应，所有的奔赴都被珍惜；在人海拥挤的大学四年，我们要做彼此独一份的惊喜。",
  "喜欢是一件不着急的事，我把日常慢慢叠好，一点点放进与你有关的未来；星星也在夜里练习如何更亮。",
  "想把秋天的晚风借来给你，把操场的月亮偷偷放进口袋；当我叫你的名字，灯光都轻轻点头。",
  "我走过很多路，最喜欢的还是从你那里出发再回到你那里；愿此刻不谈未来，也已经和未来撞了满怀。",
];

const THEME_TABLE = {
  rosy: {from:'#ffd1dc', to:'#ffe8d2', deco:'#ff7aa2', text:'#2e2a2a'},      // ENFP/ENTP
  lavender: {from:'#e9dcff', to:'#ffe4f3', deco:'#c09bff', text:'#2e2a2a'}, // INFJ/INFP
  mint: {from:'#d9f6ef', to:'#eefcf8', deco:'#8fd9c7', text:'#2e2a2a'},     // ISTJ/ISFJ
  amber: {from:'#ffe3bf', to:'#fff0d8', deco:'#ffb86b', text:'#2e2a2a'},     // ENTJ/ESTJ
  galaxy: {from:'#d9e7ff', to:'#ebe4ff', deco:'#7aa7ff', text:'#243447'},    // INTJ/INTP
};

function themeForMBTI(mbti){
  const t = mbti.toUpperCase();
  if(/^(ENFP|ENTP)$/.test(t)) return 'rosy';
  if(/^(INFJ|INFP)$/.test(t)) return 'lavender';
  if(/^(ISTJ|ISFJ)$/.test(t)) return 'mint';
  if(/^(ENTJ|ESTJ)$/.test(t)) return 'amber';
  if(/^(INTJ|INTP)$/.test(t)) return 'galaxy';
  return 'lavender';
}

function traitsFromMBTI(mbti){
  const map = {
    E:["热场玩家","能量电台","社交体质"],
    I:["安静发光","自洽自洽","内心宇宙"],
    S:["脚踏实地","细节捕手","务实靠谱"],
    N:["点子工厂","浪漫脑洞","想象力+"],
    T:["理性派","逻辑清晰","效率优先"],
    F:["共情高手","温柔体贴","气氛组长"],
    J:["规划控","执行力强","井井有条"],
    P:["灵感即兴","弹性大师","拥抱变化"],
  };
  const out=[]; mbti.split('').forEach(ch=>{ const arr=map[ch]||[]; if(arr.length) out.push(arr[Math.floor(Math.random()*arr.length)]); });
  return [...new Set(out)].slice(0,4);
}

function baseCanvas(){
  const canvas = document.getElementById('posterCanvas');
  const exportW = 1080, exportH = 1080;
  const dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
  canvas.width = exportW * (dpr/2);
  canvas.height = exportH * (dpr/2);
  canvas.style.aspectRatio = `${exportW} / ${exportH}`;
  const ctx = canvas.getContext('2d');
  return {canvas, ctx, w:canvas.width, h:canvas.height, dpr};
}

function bg(ctx, w, h, themeKey){
  const t = THEME_TABLE[themeKey];
  const g = ctx.createLinearGradient(0,0,w,h);
  g.addColorStop(0, t.from); g.addColorStop(1, t.to);
  ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  ctx.save();
  ctx.globalAlpha = .12; ctx.strokeStyle = t.deco; ctx.lineWidth = Math.max(2, w/400);
  for(let i=0;i<7;i++){ const x=Math.random()*w, y=Math.random()*h; ctx.beginPath(); ctx.moveTo(x,y); ctx.bezierCurveTo(x+80,y-40,x+120,y+40,x+200,y); ctx.stroke(); }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fill, stroke){
  if (typeof r === 'number') r = {tl:r, tr:r, br:r, bl:r};
  ctx.beginPath();
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + w - r.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
  ctx.lineTo(x + w, y + h - r.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
  ctx.lineTo(x + r.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function drawTags(ctx, tags, w, startY, decoColor){
  const padX=18, padY=10, r=14;
  let x = w*0.08, y = startY;
  const maxX = w*0.92;
  ctx.font = `28px "Inter", system-ui`;
  tags.forEach((tag,i)=>{
    const tw = ctx.measureText(tag).width;
    const bw = tw + padX*2, bh = 46;
    if(x + bw > maxX){ x = w*0.08; y += bh + 12; }
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = decoColor; ctx.lineWidth = 3;
    roundRect(ctx, x, y, bw, bh, 14, true, true);
    ctx.fillStyle = '#333'; ctx.textAlign='left';
    ctx.fillText(tag, x+padX, y+bh-14);
    ctx.restore();
    x += bw + 10;
  });
  return y + 46;
}

function drawPoster({name, college, mbti}){
  const {canvas, ctx, w, h} = baseCanvas();
  const themeKey = themeForMBTI(mbti);
  const theme = THEME_TABLE[themeKey];
  bg(ctx, w, h, themeKey);

  // top: name left, college right
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.font = `700 ${Math.min(w,h)/12}px "ZCOOL XiaoWei","Noto Serif SC", serif`;
  ctx.fillText(name, w*0.06, h*0.16);
  ctx.textAlign = 'right';
  ctx.font = `600 ${Math.min(w,h)/22}px "Inter", system-ui`;
  ctx.fillText(college, w*0.94, h*0.16);

  // center: MBTI big
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.deco;
  ctx.font = `800 ${Math.min(w,h)/5.8}px "Inter", system-ui`;
  ctx.fillText(mbti, w/2, h*0.42);

  // tags
  const traits = traitsFromMBTI(mbti);
  const afterTagsY = drawTags(ctx, traits, w, h*0.49, theme.deco) + 20;

  // romantic line: move lower with safe bottom margin
  const SAFE_BOTTOM = 110;       // keep distance to bottom
  const MIN_TOP = h*0.62;        // ensure it is noticeably lower than before
  const MAX_TOP = h - SAFE_BOTTOM - 120; // 3~4 lines room
  let quoteTop = Math.max(MIN_TOP, afterTagsY + h*0.08);
  quoteTop = Math.min(quoteTop, MAX_TOP);

  const line = ROMANTIC_LINES[Math.floor(Math.random()*ROMANTIC_LINES.length)];
  ctx.fillStyle = '#3b3636';
  ctx.font = `40px "Ma Shan Zheng","ZCOOL XiaoWei", serif`;
  ctx.textAlign = 'center';
  const maxW = w*0.82;
  const chars = line.split('');
  let buf='', lines=[];
  chars.forEach(ch=>{
    const test = buf + ch;
    if(ctx.measureText(test).width <= maxW){ buf = test; }
    else { lines.push(buf); buf = ch; }
  });
  if(buf) lines.push(buf);
  lines.slice(0,4).forEach((ln,i)=> ctx.fillText(ln, w/2, quoteTop + i*50));

  // watermark
  ctx.globalAlpha = .22;
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${Math.min(w,h)/12}px "ZCOOL XiaoWei", serif`;
  ctx.textAlign='right'; ctx.fillText('湖北大学', w-36, h-36);
  ctx.globalAlpha = 1;

  return canvas.toDataURL('image/png');
}

window.Poster = { drawPoster, ROMANTIC_LINES };
