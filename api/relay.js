export const config={runtime:'edge',regions:['iad1']};
const ALLOW=[/\.pluto\.tv$/,/\.plutotv\.net$/,/^jmp2\.uk$/,/\.amagi\.tv$/,/\.akamaized\.net$/,/\.cloudfront\.net$/,/chocolatemoo53\.com$/,/\.edgenextcdn\.net$/,/\.esite-lab\.com$/,/^indexforce\.com$/,/\.mncdn\.com$/,/^ghaasiflu\.online$/,/\.livaat\.com$/,/\.streamlock\.net$/,/\.host247\.net$/,/\.avatv\.live$/,/^ava002\.xyz$/,/\.i-news\.tv$/,/\.ishtartv\.com$/,/\.ktvlive\.online$/,/\.alabbassia\.com$/,/\.alawla\.tv$/,/\.vodu\.store$/,/^app-live\.org$/,/\.wns\.live$/,/^andam\.uk$/,/\.shams\.tv$/,/\.contaboserver\.net$/,/\.marjaeyattv\.com$/,/\.beitolabbas\.tv$/,/\.abnvideos\.com$/,/\.alaimma\.tv$/,/\.imamhossaintv\.com$/,/\.odysee\.live$/,/\.alissahost\.net$/,/\.aljawadain\.org$/,/\.channel8\.com$/,/\.mahdawioun\.tv$/,/\.samarra\.tv$/,/\.bozztv\.com$/,/\.afaq\.iq$/,/^\d+\.\d+\.\d+\.\d+$/,/\.alwifaklive\.info$/,/\.omxx\.net$/,/\.mada\.ps$/,/\.binarywaves\.com$/,/\.alalam\.ir$/,/\.smc-host\.com$/,/\.servehttp\.com$/,/\.zaytonatube\.com$/];
    export default async function handler(req){
      const u=new URL(req.url);
      const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Range,Content-Type','Access-Control-Expose-Headers':'Content-Length,Content-Range'};
      if(req.method==='OPTIONS')return new Response(null,{headers:cors});
      const id=u.searchParams.get('id'),itag=u.searchParams.get('itag')||'136';
      let target=u.searchParams.get('url');
      const headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0','Accept':'*/*','Accept-Language':'en-US,en;q=0.9'};
      if(req.headers.get('range'))headers.Range=req.headers.get('range');
      if(id){
        for(const host of ['yt-comp1.chocolatemoo53.com','yt-comp2.chocolatemoo53.com','yt-comp3.chocolatemoo53.com','yt-comp4.chocolatemoo53.com']){
          const r=await fetch('https://'+host+'/companion/latest_version?id='+id+'&itag='+itag+'&local=true',{headers});
          if(r.ok)return new Response(r.body,{status:r.status,headers:{...cors,'Content-Type':r.headers.get('content-type')||'video/mp4','Content-Length':r.headers.get('content-length')||'','Content-Range':r.headers.get('content-range')||''}});
        }
        return new Response('upstream blocked',{status:502,headers:cors});
      }
      if(!target)return new Response('missing',{status:400,headers:cors});
      let t;try{t=new URL(target);}catch(e){return new Response('bad url',{status:400,headers:cors});}
      if(!ALLOW.some(re=>re.test(t.hostname)))return new Response('host not allowed',{status:403,headers:cors});
      if(t.hostname.includes('pluto')){headers.Referer='https://pluto.tv/';headers.Origin='https://pluto.tv';}
      if(target.includes('.m3u8'))delete headers.Range;
      let r;
      for(let i=0;i<3;i++){r=await fetch(target,{headers,redirect:'follow'});if(r.status!==403&&r.status<500)break;await new Promise(s=>setTimeout(s,500));}
      const ct=r.headers.get('content-type')||'';
      if(target.includes('.m3u8')||ct.includes('mpegurl')){
        let text=await r.text();
        const base=r.url;
        text=text.split('\n').filter(l=>!l.includes('TYPE=SUBTITLES')).map(line=>{
          line=line.replace(/,?CLOSED-CAPTIONS="[^"]*"/g,'').replace(/,?SUBTITLES="[^"]*"/g,'');
          const m=line.match(/URI="([^"]+)"/);
          if(m){const abs=new URL(m[1],base).href;return line.replace(m[1],u.origin+'/api/relay?url='+encodeURIComponent(abs));}
          if(line.trim()&&!line.startsWith('#')){const abs=new URL(line.trim(),base).href;return u.origin+'/api/relay?url='+encodeURIComponent(abs);}
          return line;
        }).join('\n');
        return new Response(text,{status:r.status,headers:{...cors,'Content-Type':'application/vnd.apple.mpegurl'}});
      }
      return new Response(r.body,{status:r.status,headers:{...cors,'Content-Type':ct,'Content-Length':r.headers.get('content-length')||'','Content-Range':r.headers.get('content-range')||''}});
    }
