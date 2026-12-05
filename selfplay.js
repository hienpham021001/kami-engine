#!/usr/bin/env node
'use strict';
/* Quy tắc cờ tướng lấy từ Book Tool (đã kiểm tra với hàng chục nghìn nước) */
var CT=(function(){
var B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function code(sr,sc,nr,nc){var n=(sr*9+sc)*90+(nr*9+nc);return B64[(n>>12)&63]+B64[(n>>6)&63]+B64[n&63];}
function newBoard(){var r=['rnbakabnr','         ',' c     c ','p p p p p','         ','         ','P P P P P',' C     C ','         ','RNBAKABNR'];return r.map(function(s){return s.split('');});}
function isRed(ch){return ch>='A'&&ch<='Z';}
function inb(r,c){return r>=0&&r<10&&c>=0&&c<9;}
var KN=[[2,1,1,0],[2,-1,1,0],[-2,1,-1,0],[-2,-1,-1,0],[1,2,0,1],[-1,2,0,1],[1,-2,0,-1],[-1,-2,0,-1]];
function pseudo(bd,r,c){
var ch=bd[r][c],red=isRed(ch),t=ch.toUpperCase(),out=[],i,d,nr,nc,p;
function add(a,b){var q=bd[a][b];if(q===' '||isRed(q)!==red)out.push([a,b]);}
if(t==='R'){var D=[[1,0],[-1,0],[0,1],[0,-1]];for(d=0;d<4;d++){nr=r+D[d][0];nc=c+D[d][1];while(inb(nr,nc)){p=bd[nr][nc];if(p===' ')out.push([nr,nc]);else{if(isRed(p)!==red)out.push([nr,nc]);break;}nr+=D[d][0];nc+=D[d][1];}}}
else if(t==='C'){var D2=[[1,0],[-1,0],[0,1],[0,-1]];for(d=0;d<4;d++){nr=r+D2[d][0];nc=c+D2[d][1];var j=false;while(inb(nr,nc)){p=bd[nr][nc];if(!j){if(p===' ')out.push([nr,nc]);else j=true;}else if(p!==' '){if(isRed(p)!==red)out.push([nr,nc]);break;}nr+=D2[d][0];nc+=D2[d][1];}}}
else if(t==='N'){for(i=0;i<8;i++){var q=KN[i];nr=r+q[0];nc=c+q[1];if(!inb(nr,nc))continue;if(bd[r+q[2]][c+q[3]]!==' ')continue;add(nr,nc);}}
else if(t==='B'){var E=[[2,2],[2,-2],[-2,2],[-2,-2]];for(i=0;i<4;i++){nr=r+E[i][0];nc=c+E[i][1];if(!inb(nr,nc))continue;if(red?nr<5:nr>4)continue;if(bd[r+E[i][0]/2][c+E[i][1]/2]!==' ')continue;add(nr,nc);}}
else if(t==='A'){var A=[[1,1],[1,-1],[-1,1],[-1,-1]];for(i=0;i<4;i++){nr=r+A[i][0];nc=c+A[i][1];if(!inb(nr,nc)||nc<3||nc>5)continue;if(red?nr<7:nr>2)continue;add(nr,nc);}}
else if(t==='K'){var K=[[1,0],[-1,0],[0,1],[0,-1]];for(i=0;i<4;i++){nr=r+K[i][0];nc=c+K[i][1];if(!inb(nr,nc)||nc<3||nc>5)continue;if(red?nr<7:nr>2)continue;add(nr,nc);}}
else if(t==='P'){var f=red?-1:1;nr=r+f;if(inb(nr,c))add(nr,c);if(red?r<=4:r>=5){if(inb(r,c-1))add(r,c-1);if(inb(r,c+1))add(r,c+1);}}
return out;}
function inCheck(bd,red){
var kr=-1,kc=-1,r,c;
for(r=0;r<10;r++)for(c=0;c<9;c++)if(bd[r][c]===(red?'K':'k')){kr=r;kc=c;}
if(kr<0)return true;
var eR=red?'r':'R',eC=red?'c':'C',eN=red?'n':'N',eP=red?'p':'P',eK=red?'k':'K';
var D=[[1,0],[-1,0],[0,1],[0,-1]],d,nr,nc,p,scr;
for(d=0;d<4;d++){nr=kr+D[d][0];nc=kc+D[d][1];scr=false;while(inb(nr,nc)){p=bd[nr][nc];if(p!==' '){if(!scr){if(p===eR||(D[d][1]===0&&p===eK))return true;scr=true;}else{if(p===eC)return true;break;}}nr+=D[d][0];nc+=D[d][1];}}
for(var i=0;i<8;i++){var a=KN[i][0],b=KN[i][1],hr=kr+a,hc=kc+b;if(!inb(hr,hc)||bd[hr][hc]!==eN)continue;var tall=(a===2||a===-2),lr=tall?hr-a/2:hr,lc=tall?hc:hc-b/2;if(bd[lr][lc]===' ')return true;}
var pr=red?kr-1:kr+1;if(inb(pr,kc)&&bd[pr][kc]===eP)return true;
if(kc>0&&bd[kr][kc-1]===eP)return true;if(kc<8&&bd[kr][kc+1]===eP)return true;
return false;}
function applyMove(bd,m){var cp=bd[m[2]][m[3]];bd[m[2]][m[3]]=bd[m[0]][m[1]];bd[m[0]][m[1]]=' ';return cp;}
function legalMoves(bd,red){
var out=[],r,c;
for(r=0;r<10;r++)for(c=0;c<9;c++){var ch=bd[r][c];if(ch===' '||isRed(ch)!==red)continue;
var ps=pseudo(bd,r,c);
for(var i=0;i<ps.length;i++){var m=[r,c,ps[i][0],ps[i][1]],cp=applyMove(bd,m);var bad=inCheck(bd,red);bd[m[0]][m[1]]=bd[m[2]][m[3]];bd[m[2]][m[3]]=cp;if(!bad)out.push(m);}}
return out;}
/* file number counted from the mover's right: red col 8 -> 1, black col 0 -> 1 */
function fileOf(red,c){return red?9-c:c+1;}
var PN={R:'Xe',N:'M\u00e3',B:'T\u01b0\u1ee3ng',A:'S\u0129',K:'T\u01b0\u1edbng',C:'Ph\u00e1o',P:'T\u1ed1t'};
function sameTypeOnFile(bd,ch,c){var rows=[];for(var r=0;r<10;r++)if(bd[r][c]===ch)rows.push(r);return rows;}
function fmtMove(bd,m){
var ch=bd[m[0]][m[1]],red=isRed(ch),t=ch.toUpperCase(),dr=m[2]-m[0],fw=red?-1:1,verb,arg;
if(dr===0){verb='b\u00ecnh';arg=fileOf(red,m[3]);}
else{verb=(dr*fw>0)?'ti\u1ebfn':'tho\u00e1i';arg=(t==='N'||t==='B'||t==='A')?fileOf(red,m[3]):Math.abs(dr);}
var rows=sameTypeOnFile(bd,ch,m[1]),head;
if(rows.length>=2){rows.sort(function(a,b){return red?a-b:b-a;});var idx=rows.indexOf(m[0]);var lab=idx===0?'tr\u01b0\u1edbc':(idx===rows.length-1?'sau':'gi\u1eefa');head=PN[t]+' '+lab+' '+fileOf(red,m[1]);}
else head=PN[t]+' '+fileOf(red,m[1]);
return head+' '+verb+' '+arg;}
/* ---------------- parsing Vietnamese notation ---------------- */
var PIECE_RE=/^(xe|xa|m\u00e3|ma|ph\u00e1o|phao|t\u1ed1t|tot|ch\u1ed1t|chot|s\u0129|s\u1ef9|si|sy|t\u01b0\u1ee3ng|t\u01b0\u01a1ng|tuong|t\u01b0\u1edbng)$/;
function pieceSet(tok){
if(tok==='xe'||tok==='xa')return ['R'];
if(tok==='m\u00e3'||tok==='ma')return ['N'];
if(tok==='ph\u00e1o'||tok==='phao')return ['C'];
if(tok==='t\u1ed1t'||tok==='tot'||tok==='ch\u1ed1t'||tok==='chot')return ['P'];
if(tok==='s\u0129'||tok==='s\u1ef9'||tok==='si'||tok==='sy')return ['A'];
if(tok==='t\u01b0\u1ee3ng')return ['B'];
if(tok==='t\u01b0\u1edbng')return ['K'];
return ['K','B'];}
function verbOf(tok){
if(/^(ti\u1ebfn|tien|t\u1edbi|toi)$/.test(tok))return 'f';
if(/^(tho\u00e1i|thoai|lui)$/.test(tok))return 'b';
if(/^(b\u00ecnh|binh|ngang)$/.test(tok))return 'h';
return null;}
function prefixOf(tok){
if(/^(tr\u01b0\u1edbc|truoc)$/.test(tok))return 'F';
if(/^(sau)$/.test(tok))return 'L';
if(/^(gi\u1eefa|giua)$/.test(tok))return 'M';
return null;}
function numOf(tok){if(/^[1-9]$/.test(tok))return +tok;if(/^[lI|!i]$/.test(tok))return 1;return 0;}
function tokenize(text){
var s=text.normalize('NFC').replace(/[\u00b7\u2022.,;:()\[\]{}\u2014\u2013\-_*]/g,' ').replace(/([^\s\d])(\d)/g,'$1 $2').replace(/(\d)([^\s\d])/g,'$1 $2');
var raw=s.split(/\s+/).filter(Boolean),out=[];
for(var i=0;i<raw.length;i++){var w=raw[i];out.push(/^[lI|!]$/.test(w)?w:w.toLowerCase());}
return out;}
/* returns list of {text, pieces, prefix, file, verb, arg} ; skips junk such as move numbers */
function parseMovesVn(text){
var tk=tokenize(text),res=[],i=0;
while(i<tk.length){
var t=tk[i];
if(!PIECE_RE.test(t)){i++;continue;}
var j=i+1,prefix=null,file=0;
var pf=j<tk.length?prefixOf(tk[j]):null;
if(pf){prefix=pf;j++;}
var f=j<tk.length?numOf(tk[j]):0;
if(f){file=f;j++;}
var v=j<tk.length?verbOf(tk[j]):null;
if(!v||(!file&&!prefix)){i++;continue;}
j++;
var a=j<tk.length?numOf(tk[j]):0;
if(!a){i++;continue;}
j++;
res.push({text:tk.slice(i,j).join(' '),pieces:pieceSet(t),prefix:prefix,file:file,verb:v,arg:a});
i=j;}
return res;}
var COMPACT=/^(Tg|X|M|P|C|B|T|S)([tsgTSG])?([1-9])?([.\-\/\\])([1-9])(\+)?$/;
function compactMove(tok){
var m=COMPACT.exec(tok);if(!m)return null;
var pc=m[1],pre=m[2]||'',file=m[3]?+m[3]:0;
if(pc==='Tg'&&pre)return null;
var pieces={X:['R'],M:['N'],P:['C'],C:['P'],B:['P'],T:['B'],S:['A'],Tg:['K']}[pc];
var prefix=pre?{t:'F',s:'L',g:'M'}[pre.toLowerCase()]:null;
if(!file&&!prefix)return null;
var verb=m[4]==='.'?'f':(m[4]==='-'?'h':'b');
return {text:tok,pieces:pieces,prefix:prefix,file:file,verb:verb,arg:+m[5],check:!!m[6]};}
/* toa do: H2-E2 (cot A-I trai->phai theo Do, hang 0 = hang cuoi cua Do, hang 9 = hang cuoi cua Den) */
var COORD=/^(?:\d+\.+)?([A-Ia-i])([0-9])[-\u2013\u2014x\u00d7:]?([A-Ia-i])([0-9])(\+)?$/;
function coordMove(tok){
var m=COORD.exec(tok);if(!m)return null;
var fc=m[1].toUpperCase().charCodeAt(0)-65,tc=m[3].toUpperCase().charCodeAt(0)-65,fr=9-(+m[2]),tr=9-(+m[4]);
if(fr===tr&&fc===tc)return null;
return {text:m[1].toUpperCase()+m[2]+'-'+m[3].toUpperCase()+m[4],coord:true,fr:fr,fc:fc,tr:tr,tc:tc,check:!!m[5]};}
function parseMoves(text){
var raw=text.replace(/\r/g,'').split(/\s+/).filter(Boolean),res=[],buf=[],i;
function flush(){if(buf.length){var seg=buf.join(' ');buf=[];var p=parseMovesVn(seg);for(var k=0;k<p.length;k++)res.push(p[k]);}}
for(i=0;i<raw.length;i++){var t=raw[i].replace(/^[(\[]+/,'').replace(/[,;:)\]]+$/,'');var cm=compactMove(t)||coordMove(t);if(cm){flush();res.push(cm);}else buf.push(raw[i]);}
flush();return res;}
function resolve(bd,red,pm){
var legal=legalMoves(bd,red),fw=red?-1:1,cand=[];
if(pm.coord){
for(var q=0;q<legal.length;q++){var L=legal[q];if(L[0]===pm.fr&&L[1]===pm.fc&&L[2]===pm.tr&&L[3]===pm.tc)return {mv:L};}
var pc=bd[pm.fr][pm.fc],why=pc===' '?'ô xuất phát không có quân':(isRed(pc)!==red?'quân của bên kia, chưa đến lượt':'sai luật đi hoặc để Tướng bị chiếu');
return {err:'Nước '+pm.text+' không hợp lệ ('+why+')'};}
for(var i=0;i<legal.length;i++){
var m=legal[i],ch=bd[m[0]][m[1]],t=ch.toUpperCase();
if(pm.pieces.indexOf(t)<0)continue;
var dr=m[2]-m[0],dc=m[3]-m[1];
if(pm.verb==='h'){if(dr!==0)continue;if(fileOf(red,m[3])!==pm.arg)continue;}
else{
if(dr===0)continue;
if(pm.verb==='f'&&dr*fw<0)continue;if(pm.verb==='b'&&dr*fw>0)continue;
if(t==='N'||t==='B'||t==='A'){if(fileOf(red,m[3])!==pm.arg)continue;}
else{if(Math.abs(dr)!==pm.arg)continue;if(dc!==0)continue;}}
if(pm.file&&fileOf(red,m[1])!==pm.file)continue;
if(pm.prefix){var rows=sameTypeOnFile(bd,ch,m[1]);if(rows.length<2)continue;rows.sort(function(a,b){return red?a-b:b-a;});var idx=rows.indexOf(m[0]);var lab=idx===0?'F':(idx===rows.length-1?'L':'M');if(lab!==pm.prefix)continue;}
else{var rows2=sameTypeOnFile(bd,ch,m[1]);
/* two identical pieces on the file that could both make the same move: ambiguous without tr/sau */
}
cand.push(m);}
if(cand.length===1)return {mv:cand[0]};
if(cand.length===0)return {err:'Không có nước đi hợp lệ khớp với: '+pm.text};
/* several candidates: ambiguous only if they come from different squares */
return {err:'Nước mơ hồ (cần thêm trước/sau): '+pm.text};}
/* plays a game from the start; returns {moves:[{text,vn,code,mv}], error:{ply,msg}|null} */
function playGame(text,firstRed){
var pms=parseMoves(text),bd=newBoard(),red=(firstRed!==false),rot=(firstRed===false),out=[],err=null;
for(var i=0;i<pms.length;i++){
var r=resolve(bd,red,pms[i]);
if(r.err){err={ply:i+1,msg:r.err};break;}
var m=r.mv,vn=fmtMove(bd,m),nm=rot?[9-m[0],8-m[1],9-m[2],8-m[3]]:m;
out.push({text:pms[i].text,vn:vn,code:code(nm[0],nm[1],nm[2],nm[3]),mv:m,nm:nm});
applyMove(bd,m);
if(pms[i].check&&!inCheck(bd,!red)){out.pop();err={ply:i+1,msg:'Có dấu + (chiếu) nhưng nước này không chiếu: '+pms[i].text+' (có thể đọc sai nước)'};break;}
red=!red;}
return {moves:out,error:err,parsed:pms.length};}
function mirrorMoves(moves){
return moves.map(function(x){var n=x.nm,q=[n[0],8-n[1],n[2],8-n[3]];return {code:code(q[0],q[1],q[2],q[3]),nm:q,mv:q,text:x.text,vn:x.vn};});}
function decodeCode(cd){var n=(B64.indexOf(cd[0])<<12)|(B64.indexOf(cd[1])<<6)|B64.indexOf(cd[2]),s=Math.floor(n/90),d=n%90;return [Math.floor(s/9),s%9,Math.floor(d/9),d%9];}
function mirrorCode(cd){var m=decodeCode(cd);return code(m[0],8-m[1],m[2],8-m[3]);}
function mirrorKey(k){var o='';for(var i=0;i<k.length;i+=3)o+=mirrorCode(k.slice(i,i+3));return o;}
function pathExists(book,moves,maxPly){
var key='',n=Math.min(moves.length,maxPly);
for(var i=0;i<n;i++){var e=book.map[key],f=false;if(e)for(var j=0;j<e.length;j++)if(e[j][0]===moves[i].code){f=true;break;}if(!f)return false;key+=moves[i].code;}
return n>0;}
function fnv(s,seed){var h=seed>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function seqId(codes){var s=codes.join(''),a=fnv(s,2166136261).toString(36),b=(fnv(s,305419896)%1296).toString(36);while(a.length<7)a='0'+a;while(b.length<2)b='0'+b;return a+b;}
function gameId(moves){
var a=moves.map(function(x){return x.code;}),b=a.map(mirrorCode),ia=seqId(a),ib=seqId(b);
return ia<ib?ia:ib;}
function sameSeq(a,b){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i].code!==b[i].code)return false;return true;}
/* checks symmetry of touched positions: mirror key must exist with identical weights */
function symmetryBad(book){
var bad=0,k;
for(k in (book.touched||{})){var mk=mirrorKey(k),e=book.map[k],me=book.map[mk];
if(!me||me.length!==e.length){bad++;continue;}
for(var i=0;i<e.length;i++){var mc=mirrorCode(e[i][0]),f=null;for(var j=0;j<me.length;j++)if(me[j][0]===mc){f=me[j];break;}if(!f||f[1]!==e[i][1]){bad++;break;}}}
return bad;}
function detectFirst(text){
var t=text.normalize('NFC').toLowerCase(),re=/(\u0111\u1ecf|do|\u0111en|den)\s+(\u0111i|di)\s+(tr\u01b0\u1edbc|truoc)/g,m,last=null;
while((m=re.exec(t)))last=(m[1]==='\u0111\u1ecf'||m[1]==='do')?true:false;
return last;}
/* ---------------- ct_book1.java reading / writing ---------------- */
function javaStrings(src){
var out='',i=0,n=src.length;
while(i<n){var c=src[i];
if(c==='/'&&src[i+1]==='/'){while(i<n&&src[i]!=='\n')i++;continue;}
if(c==='/'&&src[i+1]==='*'){var e=src.indexOf('*/',i+2);i=e<0?n:e+2;continue;}
if(c==='"'){i++;var buf='';while(i<n&&src[i]!=='"'){if(src[i]==='\\'){var d=src[i+1];if(d==='n'){buf+='\n';i+=2;}else if(d==='t'){buf+='\t';i+=2;}else if(d==='r'){buf+='\r';i+=2;}else if(d==='u'){buf+=String.fromCharCode(parseInt(src.substr(i+2,4),16));i+=6;}else{buf+=d;i+=2;}}else buf+=src[i++];}i++;out+=buf;continue;}
i++;}
return out;}
function parseCompact(D,ver){
var keys=[],map={},p=0,L=D.length,q=0;
function nd(k){var a=[],c,e;keys.push(k);map[k]=a;
while(p<L&&D[p]!==')'){c=D.substr(p,3);p+=3;e=p;if(D[e]==='-')e++;while(e<L&&D.charCodeAt(e)>47&&D.charCodeAt(e)<58)e++;var ws=D.slice(p,e);if(ws==='')ws='3';else if(ws==='-')ws='-1';a.push([c,+ws]);p=e;if(D[p]==='('){p++;nd(k+c);p++;}}}
function nd3(k){var a=[],c,e,v,w;keys.push(k);map[k]=a;
for(;;){if(q>0){q--;break;}if(p>=L)break;v=B64.indexOf(D.charAt(p));
if(v>3){q=RUN3.indexOf(D.charAt(p))+1;p++;continue;}
c=B64.charAt(v&1)+D.substr(p+1,2);p+=3;e=p;if(D.charAt(e)==='-')e++;while(e<L&&D.charCodeAt(e)>47&&D.charCodeAt(e)<58)e++;
w=D.slice(p,e);if(w==='')w='3';else if(w==='-')w='-1';a.push([c,+w]);p=e;if(v<2)nd3(k+c);}}
if(ver===3)nd3('');else nd('');
var ks=keys.slice();
for(var i=0;i<ks.length;i++){var k=ks[i],m=mirrorKey(k);if(m!==k&&!(m in map)){map[m]=mirEnt(map[k]);keys.push(m);}}
return {keys:keys,map:map};}
function parseBook(javaText){
var js=javaStrings(javaText),cm=/var A='[^']*',(?:V=([23]),)?D='([A-Za-z0-9_()-]*)'/.exec(js);
if(cm)return parseCompact(cm[2],cm[1]==='3'?3:2);
var re=/"([A-Za-z0-9_-]*)":"([^"]*)"/g,m,keys=[],map={};
while((m=re.exec(js))){var k=m[1];if(!(k in map))keys.push(k);var ent=[],parts=m[2]?m[2].split(','):[];
for(var i=0;i<parts.length;i++){var p=parts[i].split(':');if(p.length===2&&p[0].length===3&&/^-?\d+$/.test(p[1]))ent.push([p[0],+p[1]]);}
map[k]=ent;}
return {keys:keys,map:map};}
function validKey(k){return k.length<=300&&/^(?:[A-Za-z0-9_-]{3})*$/.test(k);}
/* adds a game: plies [0,maxPly); returns {newPos,newMv,bumped} */
function addGame(book,moves,maxPly,gain,loss,winnerFirst,onlyNew){
var key='',st={newPos:0,newMv:0,raised:0,lowered:0,kept:0},n=Math.min(moves.length,maxPly);if(!book.touched)book.touched={};
for(var i=0;i<n;i++){
var cd=moves[i].code,win=((i%2===0)===winnerFirst),d=win?gain:-loss;
var ent=book.map[key],f=null;
if(ent)for(var j=0;j<ent.length;j++)if(ent[j][0]===cd){f=ent[j];break;}
if(!ent){ent=book.map[key]=[];book.keys.push(key);st.newPos++;}
if(f){if(onlyNew)st.kept++;else if(d!==0){f[1]+=d;book.touched[key]=1;if(d>0)st.raised++;else st.lowered++;}else st.kept++;}
else{ent.push([cd,d]);st.newMv++;book.touched[key]=1;}
key+=cd;}
return st;}
function detectResult(text){
var t=text.normalize('NFC').toLowerCase(),re=/(\u0111\u1ecf|do|\u0111en|den)\s+(th\u1eafng|thang)/g,m,last=null,at=-1;
while((m=re.exec(t))){last=(m[1]==='\u0111\u1ecf'||m[1]==='do')?'R':'B';at=m.index;}
var r2=/(?:^|\s)(1\/2-1\/2|1-0|0-1)(?=\s|$)/g;
while((m=r2.exec(t))){if(m.index>=at){last=m[1]==='1-0'?'F':(m[1]==='0-1'?'S':'D');at=m.index;}}
return last;}
function sortEntries(book){
for(var k in (book.touched||{})){var e=book.map[k];e.sort(function(a,b){return b[1]-a[1];});}}
function mirEnt(e){return e.map(function(x){return [mirrorCode(x[0]),x[1]];});}
function sameEnt(a,b){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i][0]!==b[i][0]||a[i][1]!==b[i][1])return false;return true;}
/* subtree of c is the exact mirror image of the subtree of m */
function eqSub(map,c,m){
var ec=map[c],em=map[m];if(!ec||!em||!sameEnt(ec,mirEnt(em)))return false;
for(var i=0;i<ec.length;i++){var kc=c+ec[i][0],km=m+em[i][0];if(!map[kc]!==!map[km])return false;if(map[kc]&&!eqSub(map,kc,km))return false;}
return true;}
/* compact tree: move+weight, optional (children) right after; the mirror half is not stored */
var RUN3='EFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_';
function wtok(w,c){var f=c.charAt(0);if(f!=='A'&&f!=='B')throw new Error('code');return w===3?'':w===-1?'-':String(w);}
function compactEncode(book){
var map=book.map,kept={'':1},layer=[''],i,j;
if(!map[''])return null;
while(layer.length){
var cand=[],seen={};
for(i=0;i<layer.length;i++){var e=map[layer[i]];for(j=0;j<e.length;j++){var ck=layer[i]+e[j][0];if(map[ck]&&!seen[ck]){seen[ck]=1;cand.push(ck);}}}
cand.sort();
var next=[];
for(i=0;i<cand.length;i++){var c=cand[i],mk=mirrorKey(c);if(mk<c&&kept[mk]&&eqSub(map,c,mk))continue;kept[c]=1;next.push(c);}
layer=next;}
function emit(key){var e=map[key],o='';for(var i=0;i<e.length;i++){var c=e[i][0],ck=key+c,has=!!kept[ck],f=c.charAt(0);o+=(has?f:(f==='A'?'C':'D'))+c.substr(1)+wtok(e[i][1],c);if(has)o+=emit(ck)+'\u0001';}return o;}
return emit('').replace(/\u0001+/g,function(m){var n=m.length,r='',t;while(n>0){t=Math.min(n,49);r+=RUN3.charAt(t-1);n-=t;}return r;});}
function compactVerify(book,data){
var b=parseCompact(data,3),n=0,bad=0,k;
for(k in book.map){n++;var x=b.map[k];if(!x||!sameEnt(x,book.map[k]))bad++;}
if(b.keys.length!==book.keys.length)bad++;
return {n:n,bad:bad};}
var DEC_HEAD="const BOOK1=(function(){var A='"+B64+"',V=3,D='";
var DEC_TAIL="',B={},p=0,q=0,L=D.length,R='"+RUN3+"';\n"
+"function mc(c){var n=(A.indexOf(c[0])<<12)|(A.indexOf(c[1])<<6)|A.indexOf(c[2]),s=Math.floor(n/90),t=n%90,m=(Math.floor(s/9)*9+8-s%9)*90+Math.floor(t/9)*9+8-t%9;return A[(m>>12)&63]+A[(m>>6)&63]+A[m&63];}\n"
+"function mk(k){var o='';for(var j=0;j<k.length;j+=3)o+=mc(k.substr(j,3));return o;}\n"
+"function nd(k){var a=[],c,e,v,w;for(;;){if(q>0){q--;break;}if(p>=L)break;v=A.indexOf(D[p]);if(v>3){q=R.indexOf(D[p])+1;p++;continue;}c=A[v&1]+D.substr(p+1,2);p+=3;e=p;if(D[e]==='-')e++;while(D.charCodeAt(e)>47&&D.charCodeAt(e)<58)e++;w=D.slice(p,e);if(w==='')w='3';else if(w==='-')w='-1';a.push(c+':'+w);p=e;if(v<2)nd(k+c);}B[k]=a.join(',');}\n"
+"nd('');\n"
+"Object.keys(B).forEach(function(k){var m=mk(k);if(m!==k&&!(m in B))B[m]=B[k]===''?'':B[k].split(',').map(function(t){var x=t.split(':');return mc(x[0])+':'+x[1];}).join(',');});\n"
+"return B;})();";
/* Định dạng xuất duy nhất: v3. fmtInfo.ok=false nghĩa là giải mã ngược không khớp, không được lưu file. */
function bookJs(book){
var data=null;try{data=compactEncode(book);}catch(ex){data=null;}
if(data===null){book.fmtInfo={ok:false,n:book.keys.length,bad:-1};return '';}
var v=compactVerify(book,data);
book.fmtInfo={ok:v.bad===0,n:v.n,bad:v.bad,dataLen:data.length};
return DEC_HEAD+data+DEC_TAIL;}
function jesc(s){return s.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n');}
function parseRegistry(javaText){var ids={},re=/^\/\/ ctgames:(.*)$/gm,m;while((m=re.exec(javaText))){var p=m[1].trim().split(/\s+/);for(var i=0;i<p.length;i++)if(p[i])ids[p[i]]=1;}return ids;}
function toJava(js,reg){
var chunks=[];
for(var p=0;p<js.length;p+=4000)chunks.push(js.slice(p,p+4000));
var out=['StringBuilder b = new StringBuilder();'];
for(var c=0;c<chunks.length;c++)out.push('b.append("'+jesc(chunks[c])+'");');
out.push('return b.toString();');
var ids=Object.keys(reg||{}).sort(),ln='';
for(var q=0;q<ids.length;q++){if(ln.length>3000){out.push('// ctgames:'+ln);ln='';}ln+=' '+ids[q];}
if(ln)out.push('// ctgames:'+ln);
return out.join('\n');}
return {parseCompact:parseCompact,detectFirst:detectFirst,parseRegistry:parseRegistry,mirrorMoves:mirrorMoves,mirrorCode:mirrorCode,mirrorKey:mirrorKey,pathExists:pathExists,gameId:gameId,sameSeq:sameSeq,symmetryBad:symmetryBad,decodeCode:decodeCode,detectResult:detectResult,code:code,newBoard:newBoard,legalMoves:legalMoves,inCheck:inCheck,applyMove:applyMove,fmtMove:fmtMove,parseMoves:parseMoves,resolve:resolve,playGame:playGame,javaStrings:javaStrings,parseBook:parseBook,addGame:addGame,sortEntries:sortEntries,bookJs:bookJs,toJava:toJava,validKey:validKey,parseCompact:parseCompact,compactEncode:compactEncode,compactVerify:compactVerify};
})();

/* ===================================================================
   BỘ CHẠY VÁN PIKAFISH ĐẤU PIKAFISH (UCI)  -  xuất ván để nhập vào BOOK
   Cách dùng: node selfplay.js [--games 100] [--depth 15] [--movetime 3000] ...
   =================================================================== */
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');

const FILES = 'abcdefghi';
const uciToMove = u => [9 - (+u[1]), FILES.indexOf(u[0]), 9 - (+u[3]), FILES.indexOf(u[2])];
const moveToUci = m => FILES[m[1]] + (9 - m[0]) + FILES[m[3]] + (9 - m[2]);
const sameMove = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
const PT = { r: 'R', n: 'N', b: 'B', a: 'A', k: 'K', c: 'C', p: 'P' };

function boardFromFen(fen) {
  const parts = fen.trim().split(/\s+/);
  const bd = parts[0].split('/').map(r => { const o = []; for (const ch of r) { if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) o.push(' '); else o.push(ch); } return o; });
  return { bd, red: parts[1] !== 'b' };
}
const posKey = (bd, red) => bd.map(r => r.join('')).join('/') + (red ? 'w' : 'b');
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

/* ---------- ghi ván ra văn bản: ký hiệu đại số a-i / 1-10 (giống file game.pgn) và tọa độ ---------- */
function replay(ucis, startFen) {
  const st = startFen ? boardFromFen(startFen) : { bd: CT.newBoard(), red: true };
  let bd = st.bd, red = st.red; const out = [];
  for (const u of ucis) { out.push({ bd: bd.map(r => r.slice()), red, m: uciToMove(u), uci: u }); const m = uciToMove(u); CT.applyMove(bd, m); red = !red; }
  return out;
}
function algToken(bd, red, m) {
  const legal = CT.legalMoves(bd, red);
  const T = PT[bd[m[0]][m[1]].toLowerCase()];
  const cand = legal.filter(L => PT[bd[L[0]][L[1]].toLowerCase()] === T && L[2] === m[2] && L[3] === m[3]);
  const wantFile = (T !== 'K' && m[1] !== m[3]);               // quy ước: chỉ ghi cột xuất phát khi quân đổi cột (trừ Tướng)
  const match = cand.filter(L => wantFile ? L[1] === m[1] : (T === 'K' || L[1] === L[3]));
  let s = T;
  if (match.length > 1) s += FILES[m[1]] + (10 - m[0]);        // vẫn mơ hồ -> ghi đủ ô xuất phát, ví dụ Bc5e3
  else if (wantFile) s += FILES[m[1]];
  if (bd[m[2]][m[3]] !== ' ') s += 'x';
  s += FILES[m[3]] + (10 - m[2]);
  const nb = bd.map(r => r.slice()); CT.applyMove(nb, m); if (CT.inCheck(nb, !red)) s += '+';
  return s;
}
const coordToken = m => FILES[m[1]].toUpperCase() + (9 - m[0]) + '-' + FILES[m[3]].toUpperCase() + (9 - m[2]);
function gameText(ucis, startFen, result, kind) {
  const steps = replay(ucis, startFen); const toks = steps.map(s => kind === 'alg' ? algToken(s.bd, s.red, s.m) : coordToken(s.m));
  const pairs = []; for (let i = 0; i < toks.length; i += 2) pairs.push((i / 2 + 1) + '. ' + toks[i] + (toks[i + 1] ? ' ' + toks[i + 1] : ''));
  return pairs.join(' ') + '\n' + result + '\n...\n';
}

/* ---------- điều khiển engine UCI ---------- */
class UCI {
  constructor(cmd, tag, cwd) { this.cmd = cmd; this.tag = tag; this.cwd = cwd; this.options = new Set(); this.name = ''; this.handler = null; this.tail = []; this.dead = false; }
  start() {
    const parts = this.cmd.split(' ').filter(Boolean), exeIn = parts[0], isFile = fs.existsSync(exeIn);
    const exe = isFile ? path.resolve(exeIn) : exeIn;                       // đường dẫn tương đối -> tuyệt đối (vì sẽ đổi thư mục chạy)
    const cwd = this.cwd || (isFile ? path.dirname(exe) : process.cwd());   // chạy trong thư mục chứa engine để tìm được pikafish.nnue
    this.p = cp.spawn(exe, parts.slice(1), { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    this.p.stdin.on('error', () => {});
    let buf = ''; this.p.stdout.setEncoding('utf8');
    this.p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1); this.tail.push(l); if (this.tail.length > 40) this.tail.shift(); if (this.handler) this.handler(l); } });
    this.p.stderr.on('data', d => { this.tail.push('[stderr] ' + String(d).trim()); });
    this.p.on('exit', code => { this.dead = true; if (this.rejectNow) this.rejectNow(new Error('engine ' + this.tag + ' đã thoát (mã ' + code + ')')); });
    this.p.on('error', e => { this.dead = true; if (this.rejectNow) this.rejectNow(e); });
  }
  send(s) { if (!this.dead) this.p.stdin.write(s + '\n'); }
  until(test, ms) {
    return new Promise((res, rej) => {
      if (this.dead) return rej(new Error('engine ' + this.tag + ' đã chết'));
      const t = setTimeout(() => { this.handler = null; rej(new Error('quá thời gian chờ engine ' + this.tag + ' | dòng cuối: ' + this.tail.slice(-3).join(' // '))); }, ms);
      this.rejectNow = e => { clearTimeout(t); this.handler = null; rej(e); };
      this.handler = l => { let r; try { r = test(l); } catch (e) { r = false; } if (r) { clearTimeout(t); this.handler = null; this.rejectNow = null; res(l); } };
    });
  }
  async init(opts) {
    this.start(); this.send('uci');
    await this.until(l => { if (l.startsWith('id name ')) this.name = l.slice(8); const m = /^option name (.+?) type /.exec(l); if (m) this.options.add(m[1]); return l === 'uciok'; }, 60000);
    for (const [k, v] of Object.entries(opts || {})) {
      if (!this.options.has(k)) { log('  (engine', this.tag, 'không có tùy chọn', k, '- bỏ qua)'); continue; }
      this.send('setoption name ' + k + ' value ' + v);
    }
    await this.ready(120000);
  }
  async ready(ms) { this.send('isready'); await this.until(l => l === 'readyok', ms || 60000); }
  async newGame() { this.send('ucinewgame'); await this.ready(); }
  async setMultiPV(k) { if (this.options.has('MultiPV')) { this.send('setoption name MultiPV value ' + k); } }
  /* trả về {bestmove, infos:{1:{depth,type,val,pv:[]},...}} */
  async search(startFen, ucis, limitStr, timeoutMs) {
    this.send('position ' + (startFen ? 'fen ' + startFen : 'startpos') + (ucis.length ? ' moves ' + ucis.join(' ') : ''));
    this.send('go ' + limitStr);
    const infos = {};
    const line = await this.until(l => {
      if (l.startsWith('info ') && l.indexOf(' pv ') > 0) {
        const d = /\bdepth (\d+)/.exec(l), mp = /\bmultipv (\d+)/.exec(l), sc = /\bscore (cp|mate) (-?\d+)/.exec(l), pv = / pv (.+)$/.exec(l);
        if (d && sc && pv) { const k = mp ? +mp[1] : 1; if (!infos[k] || +d[1] >= infos[k].depth) infos[k] = { depth: +d[1], type: sc[1], val: +sc[2], pv: pv[1].trim().split(/\s+/) }; }
      }
      return l.startsWith('bestmove');
    }, timeoutMs);
    return { bestmove: line.split(/\s+/)[1], infos };
  }
  quit() { try { this.send('quit'); } catch (e) {} setTimeout(() => { try { this.p.kill('SIGKILL'); } catch (e) {} }, 1500); }
}
const scoreCp = i => i ? (i.type === 'cp' ? i.val : (i.val > 0 ? 10000 - i.val : -10000 - i.val)) : 0;

/* ---------- một ván ---------- */
function limitOf(c) {
  const mode = c.limit_mode || 'first', parts = [];
  if ((mode === 'first' || mode === 'depth') && c.depth) parts.push('depth ' + c.depth);
  if ((mode === 'first' || mode === 'time') && c.movetime_ms) parts.push('movetime ' + c.movetime_ms);
  return { str: parts.join(' '), timeout: c.movetime_ms ? c.movetime_ms + 60000 : 900000 };
}

async function playGame(gi, engA, engB, cfg, rng) {
  const swap = cfg.swap_colors && (gi % 2 === 1);
  const eRed = swap ? engB : engA, eBlack = swap ? engA : engB;
  const cRed = swap ? cfg.sideB : cfg.sideA, cBlack = swap ? cfg.sideA : cfg.sideB;
  const startFen = cfg.start_fen || null;
  const st = startFen ? boardFromFen(startFen) : { bd: CT.newBoard(), red: true };
  const bd = st.bd; let red = st.red; const startRed = red;
  const ucis = [], gaveCheck = [], redPov = [], depths = [];
  const keys = [posKey(bd, red)], seen = new Map([[keys[0], [0]]]);
  let noCap = 0, result = null, reason = null, t0 = Date.now(), randPlayed = 0;
  await eRed.newGame(); await eBlack.newGame();
  for (;;) {
    const legal = CT.legalMoves(bd, red);
    if (!legal.length) { result = red ? '0-1' : '1-0'; reason = 'checkmate'; break; }
    if (ucis.length >= cfg.max_plies) { result = '1/2-1/2'; reason = 'max-plies'; break; }
    const eng = red ? eRed : eBlack, c = red ? cRed : cBlack;
    const ro = cfg.random_opening, useRand = ro && ucis.length < ro.plies;
    let r, chosen;
    try {
      if (useRand) {
        await eng.setMultiPV(ro.multipv);
        r = await eng.search(startFen, ucis, limitOf({ limit_mode: 'first', depth: ro.depth, movetime_ms: ro.movetime_ms }).str, 120000);
        await eng.setMultiPV(1);
        const list = Object.keys(r.infos).map(k => ({ mv: r.infos[k].pv[0], sc: scoreCp(r.infos[k]) })).filter(x => x.mv);
        if (list.length) {
          const best = Math.max(...list.map(x => x.sc));
          const pool = Math.abs(best) > ro.stop_if_cp ? list.filter(x => x.sc === best) : list.filter(x => x.sc >= best - ro.window_cp);
          chosen = pool[Math.floor(rng() * pool.length)].mv; randPlayed++;
        } else chosen = r.bestmove;
      } else {
        const lim = limitOf(c);
        r = await eng.search(startFen, ucis, lim.str, lim.timeout); chosen = r.bestmove;
      }
    } catch (e) { reason = 'engine-error: ' + e.message; break; }
    const m = /^[a-i][0-9][a-i][0-9]$/.test(chosen || '') ? uciToMove(chosen) : null;
    if (!m || !legal.some(L => sameMove(L, m))) { reason = 'illegal-move: ' + chosen + ' (ply ' + (ucis.length + 1) + ')'; break; }
    const top = r.infos[1]; if (top) { depths.push(top.depth); const sc = scoreCp(top); redPov.push(useRand ? null : (red ? sc : -sc)); } else redPov.push(null);
    const cap = bd[m[2]][m[3]] !== ' ';
    CT.applyMove(bd, m); ucis.push(chosen); red = !red;
    gaveCheck.push(CT.inCheck(bd, red));
    noCap = cap ? 0 : noCap + 1;
    const k = posKey(bd, red); keys.push(k);
    const lst = seen.get(k) || []; lst.push(keys.length - 1); seen.set(k, lst);
    if (lst.length >= 3) {                                    // lặp thế lần 3: xét chiếu liên tục
      const f = lst[0]; let rAll = true, bAll = true, rN = 0, bN = 0;
      for (let i = f; i < ucis.length; i++) { const moverRed = ((i % 2 === 0) === startRed); if (moverRed) { rN++; if (!gaveCheck[i]) rAll = false; } else { bN++; if (!gaveCheck[i]) bAll = false; } }
      const rPer = rN > 0 && rAll, bPer = bN > 0 && bAll;
      if (rPer && !bPer) { result = '0-1'; reason = 'perpetual-check'; } else if (bPer && !rPer) { result = '1-0'; reason = 'perpetual-check'; } else { result = '1/2-1/2'; reason = 'repetition'; }
      break;
    }
    if (cfg.no_capture_draw_plies && noCap >= cfg.no_capture_draw_plies) { result = '1/2-1/2'; reason = 'no-capture'; break; }
    const ad = cfg.adjudicate;
    if (ad && ad.enabled && ucis.length >= (ad.min_plies || 40)) {
      const n = ad.plies, tail = redPov.slice(-n);
      if (tail.length === n && tail.every(x => x !== null)) {
        if (tail.every(x => x >= ad.win_cp)) { result = '1-0'; reason = 'adjudicated'; break; }
        if (tail.every(x => x <= -ad.win_cp)) { result = '0-1'; reason = 'adjudicated'; break; }
      }
    }
  }
  const rec = { id: gi + 1, red: swap ? 'B' : 'A', startFen, moves: ucis, plies: ucis.length, result: result || '*', reason: reason || '?', ms: Date.now() - t0, avgDepth: depths.length ? +(depths.reduce((a, b) => a + b, 0) / depths.length).toFixed(1) : 0, randomPlies: randPlayed };
  if (!result) rec.error = true;
  return rec;
}

/* ---------- đọc cấu hình ---------- */
function parseArgs(argv) { const o = {}; for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true'; o[k] = v; } } return o; }
function deepMerge(a, b) { for (const k of Object.keys(b)) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = deepMerge(a[k] && typeof a[k] === 'object' ? a[k] : {}, b[k]); } else a[k] = b[k]; } return a; }
const DEFAULTS = {
  games: 2, depth: 15, movetime_ms: 3000, limit_mode: 'first', threads: 1, hash_mb: 128, parallel: 0, swap_colors: true,
  random_opening: { plies: 8, multipv: 5, window_cp: 60, stop_if_cp: 300, depth: 10, movetime_ms: 1000 },
  max_plies: 300, no_capture_draw_plies: 120,
  adjudicate: { enabled: true, win_cp: 1000, plies: 8, min_plies: 40, in_book: true },
  seed: 20260101, engine: 'engine/pikafish', start_fen: null, out: 'results',
  sideA: {}, sideB: {}
};
function buildConfig(args) {
  let cfg = JSON.parse(JSON.stringify(DEFAULTS));
  const file = args.config || (fs.existsSync('config.json') ? 'config.json' : null);
  if (file) { cfg = deepMerge(cfg, JSON.parse(fs.readFileSync(file, 'utf8'))); }
  const num = ['games', 'depth', 'threads', 'hash_mb', 'parallel', 'max_plies', 'seed', 'no_capture_draw_plies'];
  for (const k of num) if (args[k] !== undefined) cfg[k] = +args[k];
  if (args.movetime !== undefined) cfg.movetime_ms = +args.movetime;
  if (args.engine) cfg.engine = args.engine; if (args.out) cfg.out = args.out; if (args.mode) cfg.limit_mode = args.mode;
  if (args.fen) cfg.start_fen = args.fen;
  if (args.random_plies !== undefined) cfg.random_opening.plies = +args.random_plies;
  if (args.swap !== undefined) cfg.swap_colors = args.swap !== 'false';
  if (args.adjudicate !== undefined) cfg.adjudicate.enabled = args.adjudicate !== 'false';
  for (const s of ['sideA', 'sideB']) { cfg[s] = Object.assign({ depth: cfg.depth, movetime_ms: cfg.movetime_ms, limit_mode: cfg.limit_mode, threads: cfg.threads, hash_mb: cfg.hash_mb }, cfg[s]); }
  return cfg;
}

/* ---------- ghi kết quả ---------- */
function writeGame(dir, rec, cfg) {
  fs.appendFileSync(path.join(dir, 'games_all.jsonl'), JSON.stringify(rec) + '\n');
  const decisive = (rec.result === '1-0' || rec.result === '0-1') && !rec.error;
  const inBook = decisive && (rec.reason !== 'adjudicated' || cfg.adjudicate.in_book !== false) && !rec.startFen;
  if (inBook) {
    fs.appendFileSync(path.join(dir, 'book_algebraic.txt'), gameText(rec.moves, rec.startFen, rec.result, 'alg'));
    fs.appendFileSync(path.join(dir, 'book_coordinate.txt'), gameText(rec.moves, rec.startFen, rec.result, 'coord'));
  }
}
function summarize(recs, cfg, engineName) {
  const S = { total: recs.length, redWins: 0, blackWins: 0, draws: 0, errors: 0, reasons: {}, plies: 0, ms: 0, depth: 0, aWins: 0, bWins: 0, unique: 0 };
  const uniq = new Set();
  for (const r of recs) {
    uniq.add(r.moves.join(' '));
    if (r.error) { S.errors++; S.reasons[r.reason.split(':')[0]] = (S.reasons[r.reason.split(':')[0]] || 0) + 1; continue; }
    S.reasons[r.reason] = (S.reasons[r.reason] || 0) + 1; S.plies += r.plies; S.ms += r.ms; S.depth += r.avgDepth;
    if (r.result === '1-0') { S.redWins++; if (r.red === 'A') S.aWins++; else S.bWins++; }
    else if (r.result === '0-1') { S.blackWins++; if (r.red === 'A') S.bWins++; else S.aWins++; }
    else S.draws++;
  }
  S.unique = uniq.size; const ok = S.total - S.errors;
  S.avgPlies = ok ? +(S.plies / ok).toFixed(1) : 0; S.avgSecPerGame = ok ? +(S.ms / ok / 1000).toFixed(1) : 0; S.avgDepth = ok ? +(S.depth / ok).toFixed(1) : 0;
  S.decisive = S.redWins + S.blackWins; S.drawRate = ok ? +(100 * S.draws / ok).toFixed(1) : 0;
  const score = ok ? (S.aWins + 0.5 * S.draws) / ok : 0.5;
  S.sideAScorePct = +(100 * score).toFixed(1); S.eloDiffAvsB = (score > 0 && score < 1) ? Math.round(-400 * Math.log10(1 / score - 1)) : null;
  S.engine = engineName; S.config = { depth: cfg.depth, movetime_ms: cfg.movetime_ms, limit_mode: cfg.limit_mode, random_opening: cfg.random_opening, sideA: cfg.sideA, sideB: cfg.sideB, max_plies: cfg.max_plies, adjudicate: cfg.adjudicate };
  return S;
}
function summaryText(S) {
  const r = S.reasons; const L = [];
  L.push('=== KẾT QUẢ ĐẤU PIKAFISH - PIKAFISH ===', 'Engine: ' + S.engine,
    'Tổng số ván: ' + S.total + ' (lỗi: ' + S.errors + ', ván khác nhau hoàn toàn: ' + S.unique + ')',
    'Đỏ thắng: ' + S.redWins + ' | Đen thắng: ' + S.blackWins + ' | Hòa: ' + S.draws + ' (' + S.drawRate + '%)',
    'Ván phân thắng bại (đưa vào file nhập BOOK): ' + S.decisive,
    'Bên A thắng: ' + S.aWins + ' | Bên B thắng: ' + S.bWins + ' | điểm bên A: ' + S.sideAScorePct + '%' + (S.eloDiffAvsB !== null ? ' | chênh Elo A-B: ' + S.eloDiffAvsB : ''),
    'Số nước trung bình: ' + S.avgPlies + ' | độ sâu trung bình: ' + S.avgDepth + ' | giây/ván: ' + S.avgSecPerGame,
    'Lý do kết thúc: ' + Object.keys(r).map(k => k + '=' + r[k]).join(', '));
  return L.join('\n') + '\n';
}

/* ---------- gộp kết quả các máy ---------- */
function walk(dir, out) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); const s = fs.statSync(p); if (s.isDirectory()) walk(p, out); else if (f === 'games_all.jsonl') out.push(p); } return out; }
function mergeAll(root, outDir, cfg) {
  const files = walk(root, []); const recs = [], seen = new Set(); let dup = 0, engineName = '';
  for (const f of files) for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!line.trim()) continue; const r = JSON.parse(line); const k = r.moves.join(' ');
    if (!r.error && seen.has(k)) { dup++; continue; } seen.add(k); recs.push(r);
  }
  recs.sort((a, b) => a.id - b.id); fs.mkdirSync(outDir, { recursive: true });
  for (const f of ['games_all.jsonl', 'book_algebraic.txt', 'book_coordinate.txt']) { try { fs.unlinkSync(path.join(outDir, f)); } catch (e) {} }
  let n = 0; for (const r of recs) { writeGame(outDir, r, cfg); n++; }
  const en = path.join(root, 'engine_name.txt'); try { engineName = fs.readFileSync(en, 'utf8').trim(); } catch (e) { for (const f of files) { const p = path.join(path.dirname(f), 'engine_name.txt'); if (fs.existsSync(p)) { engineName = fs.readFileSync(p, 'utf8').trim(); break; } } }
  const S = summarize(recs, cfg, engineName); S.duplicatesRemoved = dup;
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(S, null, 1));
  fs.writeFileSync(path.join(outDir, 'summary.txt'), summaryText(S) + (dup ? 'Đã loại ' + dup + ' ván trùng hệt nhau.\n' : ''));
  return S;
}


/* ---------- tự tải và cài Pikafish (dùng trong GitHub Actions) ---------- */
function listAll(dir, out) { out = out || []; for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); let s; try { s = fs.statSync(p); } catch (e) { continue; } if (s.isDirectory()) listAll(p, out); else out.push(p); } return out; }
function isExec(f) { try { const fd = fs.openSync(f, 'r'); const b = Buffer.alloc(4); fs.readSync(fd, b, 0, 4, 0); fs.closeSync(fd); return (b[0] === 0x7f && b[1] === 0x45 && b[2] === 0x4c && b[3] === 0x46) || (b[0] === 0x23 && b[1] === 0x21); } catch (e) { return false; } }
const PREF = [/avx512.*vnni|vnni.*avx512/i, /avx512/i, /avxvnni|vnni/i, /bmi2/i, /avx2/i, /sse41/i, /ssse3/i, /sse2/i];
const prefRank = f => { const n = path.basename(f); for (let i = 0; i < PREF.length; i++) if (PREF[i].test(n)) return i; return PREF.length; };
function tryUci(f) { try { fs.chmodSync(f, 0o755); } catch (e) {} const r = cp.spawnSync(f, [], { input: 'uci\nquit\n', timeout: 30000, encoding: 'utf8', cwd: path.dirname(f) }); return r.status === 0 && /uciok/.test(r.stdout || ''); }
async function ghJson(url) { const h = { 'User-Agent': 'xiangqi-selfplay', Accept: 'application/vnd.github+json' }; if (process.env.GITHUB_TOKEN) h.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN; const r = await fetch(url, { headers: h }); if (!r.ok) throw new Error(url + ' -> HTTP ' + r.status); return r.json(); }
async function downloadTo(url, file) { const r = await fetch(url, { headers: { 'User-Agent': 'xiangqi-selfplay', Accept: 'application/octet-stream' }, redirect: 'follow' }); if (!r.ok) throw new Error(url + ' -> HTTP ' + r.status); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); }
function extract(f, d) {
  let r;
  if (/\.7z$/i.test(f)) r = cp.spawnSync('7z', ['x', '-y', '-o' + d, f], { encoding: 'utf8' });
  else if (/\.zip$/i.test(f)) r = cp.spawnSync('unzip', ['-q', '-o', f, '-d', d], { encoding: 'utf8' });
  else if (/\.nnue$/i.test(f)) { fs.copyFileSync(f, path.join(d, path.basename(f))); return; }
  else r = cp.spawnSync('tar', ['xf', f, '-C', d], { encoding: 'utf8' });
  if (r && r.status !== 0) log('  cảnh báo giải nén', path.basename(f), ':', String(r.stderr || r.stdout || r.error).slice(0, 200));
}
async function downloadRelease(tmp) {
  const rel = await ghJson('https://api.github.com/repos/official-pikafish/Pikafish/releases/latest');
  log('Bản phát hành Pikafish:', rel.tag_name || rel.name, '| tệp:', (rel.assets || []).map(a => a.name).join(', '));
  const roots = [];
  for (const a of (rel.assets || [])) {
    if (!/\.(7z|zip|tar\.gz|tgz|tar\.xz|nnue)$/i.test(a.name)) continue;
    const f = path.join(tmp, a.name); log('Tải', a.name, (a.size / 1e6).toFixed(1) + ' MB'); await downloadTo(a.browser_download_url, f);
    const d = path.join(tmp, 'x' + roots.length); fs.mkdirSync(d); extract(f, d); roots.push(d);
  }
  return roots;
}
async function fetchNetwork(tmp) {
  for (const url of ['https://api.github.com/repos/official-pikafish/Networks/releases/latest', 'https://api.github.com/repos/official-pikafish/Networks/releases/tags/master-net']) {
    try { const rel = await ghJson(url); const a = (rel.assets || []).find(x => /\.nnue$/i.test(x.name)); if (a) { const d = path.join(tmp, 'net'); fs.mkdirSync(d, { recursive: true }); await downloadTo(a.browser_download_url, path.join(d, a.name)); log('Đã tải mạng NNUE', a.name); return d; } } catch (e) { log('  không tải được mạng NNUE từ', url, '-', e.message); }
  }
  return null;
}
function buildFromSource(tmp) {
  log('Không có bản chạy sẵn dùng được -> thử biên dịch từ mã nguồn (vài phút)...');
  const src = path.join(tmp, 'src'); let r = cp.spawnSync('git', ['clone', '--depth', '1', 'https://github.com/official-pikafish/Pikafish.git', src], { encoding: 'utf8', stdio: 'inherit' });
  if (r.status !== 0) return null;
  for (const arch of ['x86-64-avx2', 'x86-64-sse41-popcnt', 'x86-64']) {
    r = cp.spawnSync('make', ['-C', path.join(src, 'src'), '-j', String(os.cpus().length), 'build', 'ARCH=' + arch], { encoding: 'utf8', stdio: 'inherit' });
    if (r.status === 0 && fs.existsSync(path.join(src, 'src', 'pikafish'))) return src;
  }
  return null;
}
async function installEngine(args) {
  const dest = path.resolve(args.dest || 'engine'); fs.mkdirSync(dest, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-')); let roots;
  if (args['install-from']) roots = [path.resolve(args['install-from'])]; else roots = await downloadRelease(tmp);
  const find = rs => { const files = rs.flatMap(r => listAll(r)); return { files, nnue: files.find(f => /\.nnue$/i.test(f)), cands: files.filter(f => /pikafish/i.test(path.basename(f)) && !/\.(exe|nnue|txt|md|7z|zip|gz|xz|bat|json|dll|so|a|o|cpp|h|py|yml|yaml|html)$/i.test(f) && isExec(f)).sort((a, b) => prefRank(a) - prefRank(b)) }; };
  let F = find(roots), chosen = null;
  log('Tìm thấy', F.files.length, 'tệp;', F.cands.length, 'bản chạy ứng viên cho Linux;', F.nnue ? 'có' : 'CHƯA có', 'tệp NNUE');
  for (const f of F.cands) { log('Thử chạy', path.relative(roots[0] || '.', f)); if (tryUci(f)) { chosen = f; break; } log('  -> không chạy được trên CPU này'); }
  if (!chosen && !args['install-from']) { const s = buildFromSource(tmp); if (s) { chosen = path.join(s, 'src', 'pikafish'); roots.push(s); F = find(roots); } }
  if (!F.nnue && !args['install-from']) { const n = await fetchNetwork(tmp); if (n) { roots.push(n); F = find(roots); } }
  if (!chosen) { log('KHÔNG cài được engine. Danh sách tệp để chẩn đoán:'); F.files.slice(0, 80).forEach(f => log('  ', f)); throw new Error('không tìm được bản Pikafish chạy được'); }
  if (!F.nnue) log('CẢNH BÁO: không thấy tệp .nnue; engine có thể tự có mạng nhúng sẵn, nếu không sẽ báo lỗi khi chạy.');
  fs.copyFileSync(chosen, path.join(dest, 'pikafish')); fs.chmodSync(path.join(dest, 'pikafish'), 0o755);
  if (F.nnue) fs.copyFileSync(F.nnue, path.join(dest, 'pikafish.nnue'));
  const ok = tryUci(path.join(dest, 'pikafish')); log('Đã cài vào', dest, '| bản chạy:', path.basename(chosen), '| kiểm tra uci:', ok ? 'ĐẠT' : 'LỖI');
  if (!ok) throw new Error('bản đã cài không trả lời lệnh uci');
}

/* ---------- chương trình chính ---------- */
async function main() {
  const args = parseArgs(process.argv.slice(2)); const cfg = buildConfig(args);
  if (args['install-engine']) { await installEngine(args); return; }
  if (args.merge) { const S = mergeAll(args.merge, args.out || path.join(args.merge, 'final'), cfg); console.log(summaryText(S)); return; }
  const shard = +(args.shard || 1), shards = +(args.shards || 1);
  const dir = path.join(cfg.out, 'shard-' + shard); fs.mkdirSync(dir, { recursive: true });
  const mine = []; for (let i = 0; i < cfg.games; i++) if (i % shards === shard - 1) mine.push(i);
  const workers = Math.max(1, Math.min(mine.length, cfg.parallel || Math.max(1, Math.floor(os.cpus().length / Math.max(1, cfg.threads)))));
  log('Máy', shard + '/' + shards, '| ván của máy này:', mine.length, '| chạy song song:', workers, '| engine:', cfg.engine);
  log('Giới hạn mỗi nước: ' + limitOf(cfg.sideA).str + ' | mở đầu ngẫu nhiên: ' + cfg.random_opening.plies + ' nước đầu | đổi màu: ' + cfg.swap_colors);
  const queue = mine.slice(); const results = []; let engineName = '';
  async function worker(w) {
    const mkOpts = s => Object.assign({ Threads: s.threads, Hash: s.hash_mb }, s.options || {});
    const A = new UCI(cfg.engine, 'A' + w), B = new UCI(cfg.engine, 'B' + w);
    await A.init(mkOpts(cfg.sideA)); await B.init(mkOpts(cfg.sideB)); engineName = A.name;
    while (queue.length) {
      const gi = queue.shift(); const rng = mulberry32(cfg.seed + 1000003 * gi);
      log('Bắt đầu ván', gi + 1);
      let rec; try { rec = await playGame(gi, A, B, cfg, rng); } catch (e) { rec = { id: gi + 1, red: 'A', moves: [], plies: 0, result: '*', reason: 'crash: ' + e.message, ms: 0, avgDepth: 0, error: true }; }
      results.push(rec); writeGame(dir, rec, cfg);
      log('Xong ván', rec.id, '|', rec.result, '|', rec.reason, '|', rec.plies, 'nước |', (rec.ms / 1000).toFixed(0) + 's | sâu TB', rec.avgDepth);
      if (rec.error && /engine|chết|thoát/.test(rec.reason)) { try { A.quit(); B.quit(); } catch (e) {} await sleep(500); return worker(w); }
    }
    A.quit(); B.quit();
  }
  await Promise.all(Array.from({ length: workers }, (_, w) => worker(w)));
  fs.writeFileSync(path.join(dir, 'engine_name.txt'), engineName + '\n');
  const S = summarize(results, cfg, engineName); fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(S, null, 1)); fs.writeFileSync(path.join(dir, 'summary.txt'), summaryText(S));
  console.log(summaryText(S));
  if (S.errors === S.total && S.total > 0) process.exitCode = 1;
}
if (require.main === module) main().catch(e => { console.error('LỖI:', e); process.exit(1); });
module.exports = { gameText, algToken, coordToken, uciToMove, moveToUci, replay, boardFromFen, buildConfig, playGame, UCI, mergeAll, summarize };
