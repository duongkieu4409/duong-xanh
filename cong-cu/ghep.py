"""Ghép danh sách ga, line và số sân vùng Osaka.
Chạy: python3 ghep.py <thư mục chứa stops.json rel.json sta.json wiki.json keihan.json>
Nguồn: Transitous (ga), OpenStreetMap (line, sân), Wikipedia tiếng Nhật (sân, chữ trên biển)."""
import json,re,sys,math,unicodedata,collections,html
D=sys.argv[1].rstrip('/')+'/'
J=lambda f:json.load(open(D+f))
def ch(s):
    s=unicodedata.normalize('NFKC',s or '');s=re.sub(r'[(（].*?[)）]','',s)
    s=re.sub(r'駅\d.*$','駅',s);s=re.sub(r'(駅|停留場|駅前駅)$','',s) if s.endswith(('駅','停留場')) else s
    return s.replace('ヶ','ケ').replace('ヵ','カ').replace('　','').replace(' ','').replace('・','').strip()
def km(a,b):
    return math.hypot((a[0]-b[0])*111,(a[1]-b[1])*91.5)
# id, tên Nhật, tên Latin, ký hiệu, màu, hãng, relation, tên khác trong Wikipedia
L=[x.split('|') for x in '''M|御堂筋線|Midosuji Line|M|#e5171f|Osaka Metro|8028808|
KK|北大阪急行線|Kita-Osaka Kyuko|M|#b8860b|Kita-Osaka Kyuko|21371798|北大阪急行,南北線
T|谷町線|Tanimachi Line|T|#522886|Osaka Metro|444907|
Y|四つ橋線|Yotsubashi Line|Y|#0078ba|Osaka Metro|444899|
C|中央線|Chuo Line|C|#019a66|Osaka Metro|444881|
S|千日前線|Sennichimae Line|S|#d6307f|Osaka Metro|8028803|
K|堺筋線|Sakaisuji Line|K|#814721|Osaka Metro|444905|
N|長堀鶴見緑地線|Nagahori Tsurumi-ryokuchi Line|N|#8fb52c|Osaka Metro|444878|
I|今里筋線|Imazatosuji Line|I|#d9650a|Osaka Metro|444889|
P|ニュートラム|New Tram|P|#0093c4|Osaka Metro|444913|南港ポートタウン線
JO|大阪環状線|Osaka Loop Line|O|#e8414a|JR|10073683|
JP|JRゆめ咲線|JR Yumesaki Line|P|#1b5fae|JR|6088924|桜島線,ゆめ咲線
JA1|JR京都線|JR Kyoto Line|A|#0072bc|JR|11808753|東海道本線,東海道線
JA2|JR神戸線|JR Kobe Line|A|#0072bc|JR|16784421|東海道本線,山陽本線,東海道線
JG|JR宝塚線|JR Takarazuka Line|G|#d39b00|JR|11808856|福知山線
JH1|JR東西線|JR Tozai Line|H|#d6247f|JR|11816511|
JH2|学研都市線|Gakkentoshi Line|H|#d6247f|JR|11815533|片町線
JF|おおさか東線|Osaka Higashi Line|F|#4f7a92|JR|11818367|
JQ|大和路線|Yamatoji Line|Q|#00905a|JR|11810048|関西本線
JR|阪和線|Hanwa Line|R|#f39a12|JR|11000052|
JRH|羽衣線|Hagoromo Line|R|#f39a12|JR|10956741|東羽衣支線,阪和線支線
JS|関西空港線|Kansai Airport Line|S|#0f62ac|JR|11232175|
JD|奈良線|Nara Line|D|#a8672a|JR|11370090|
JE|嵯峨野線|Sagano Line|E|#6a79b8|JR|10154357|山陰本線
JB|湖西線|Kosei Line|B|#0098c9|JR|11809992|
NK|南海本線|Nankai Main Line|NK|#0065af|Nankai|11930463|南海線
NKA|空港線|Nankai Airport Line|NK|#0065af|Nankai|9583743|南海空港線
NKK|高野線|Koya Line|NK|#009a41|Nankai|11940316|
NKS|泉北線|Semboku Line|NK|#7c962b|Nankai|9583677|泉北高速鉄道線
NKB|汐見橋線|Shiomibashi Line|NK|#009a41|Nankai|11999471|高野線
NKT|高師浜線|Takashinohama Line|NK|#0065af|Nankai|11984576|
NKN|多奈川線|Tanagawa Line|NK|#0065af|Nankai|11984568|
HK|阪急京都線|Hankyu Kyoto Line|HK|#1f9a33|Hankyu|10255878|京都線,京都本線
HKS|阪急千里線|Hankyu Senri Line|HK|#1f9a33|Hankyu|11824439|千里線
HKK|阪急神戸線|Hankyu Kobe Line|HK|#0d6fb8|Hankyu|11966252|神戸線,神戸本線
HKT|阪急宝塚線|Hankyu Takarazuka Line|HK|#d9561a|Hankyu|11982563|宝塚線,宝塚本線
HKM|阪急箕面線|Hankyu Minoo Line|HK|#d9561a|Hankyu|11985115|箕面線
HKI|阪急今津線|Hankyu Imazu Line|HK|#0d6fb8|Hankyu|11982170|今津線,今津北線
HKJ|阪急今津線|Hankyu Imazu Line|HK|#0d6fb8|Hankyu|11982171|今津線,今津南線
HKC|阪急伊丹線|Hankyu Itami Line|HK|#0d6fb8|Hankyu|6024245|伊丹線
HKA|阪急嵐山線|Hankyu Arashiyama Line|HK|#1f9a33|Hankyu|11985598|嵐山線
HKY|阪急甲陽線|Hankyu Koyo Line|HK|#0d6fb8|Hankyu|6024236|甲陽線
HS|阪神本線|Hanshin Main Line|HS|#d9480f|Hanshin|11662344|本線
HSN|阪神なんば線|Hanshin Namba Line|HS|#d9480f|Hanshin|11923501|
HSM|武庫川線|Mukogawa Line|HS|#d9480f|Hanshin|11970484|
KB1|神戸高速線|Kobe Kosoku Line|HS|#d9480f|Hanshin|11356518|東西線
KB2|神戸高速線|Kobe Kosoku Line|HK|#0d6fb8|Hankyu|11981765|東西線
SY|山陽電鉄本線|Sanyo Railway Line|SY|#d9301a|Sanyo|11971044|本線
KH|京阪本線|Keihan Main Line|KH|#1d3f8f|Keihan|keihan0|
KHN|京阪中之島線|Keihan Nakanoshima Line|KH|#1d3f8f|Keihan|keihan1|中之島線
KHK|京阪交野線|Keihan Katano Line|KH|#4b8a80|Keihan|11981442|交野線
KHU|京阪宇治線|Keihan Uji Line|KH|#4b8a80|Keihan|11102876|宇治線
KTA|近鉄奈良線|Kintetsu Nara Line|A|#c8321f|Kintetsu|11955751r+11958106|奈良線,難波線
KTD|近鉄大阪線|Kintetsu Osaka Line|D|#2e7fc0|Kintetsu|11601510|大阪線
KTF|近鉄南大阪線|Kintetsu Minami-Osaka Line|F|#028e46|Kintetsu|11942103|南大阪線
KTO|近鉄長野線|Kintetsu Nagano Line|O|#028e46|Kintetsu|11944238|長野線
KTC|近鉄けいはんな線|Kintetsu Keihanna Line|C|#4f9a2b|Kintetsu|1864803|けいはんな線
KTB|近鉄京都線|Kintetsu Kyoto Line|B|#c98a00|Kintetsu|11958447|京都線
KTG|近鉄生駒線|Kintetsu Ikoma Line|G|#c8321f|Kintetsu|11962096|生駒線
KTJ|近鉄信貴線|Kintetsu Shigi Line|J|#2e7fc0|Kintetsu|11955062|信貴線
KTI|近鉄道明寺線|Kintetsu Domyoji Line|N|#028e46|Kintetsu|11942335|道明寺線
KTH|近鉄天理線|Kintetsu Tenri Line|H|#c98a00|Kintetsu|11965677|天理線
OM|大阪モノレール|Osaka Monorail|OM|#2e4fb5|Osaka Monorail|6011645|大阪モノレール線,本線
OMS|彩都線|Osaka Monorail Saito Line|OM|#2e4fb5|Osaka Monorail|7709848|国際文化公園都市線
HNU|上町線|Hankai Uemachi Line|HN|#b8720a|Hankai|3969571|
HN|阪堺線|Hankai Line|HN|#2f8f4e|Hankai|6028430|
NS|能勢電鉄妙見線|Nose Railway|NS|#8a3436|Nose|11981613|妙見線
MZ|水間線|Mizuma Line|MZ|#3b6fb0|Mizuma|10996112|
KS|烏丸線|Karasuma Line|K|#2a9150|Kyoto Subway|536800|
KT|東西線|Tozai Line|T|#e0440a|Kyoto Subway|536803|
KBS|西神・山手線|Seishin-Yamate Line|S|#00937a|Kobe Subway|7720727|西神山手線,北神線
KBK|海岸線|Kaigan Line|K|#267dce|Kobe Subway|7712959|
PL|ポートライナー|Port Liner|P|#3573bd|Kobe|6031863|ポートアイランド線
RL|六甲ライナー|Rokko Liner|R|#3e754e|Kobe|6015207|六甲アイランド線'''.split('\n')]
rel=J('rel.json')['elements'];ST=[s for s in J('stops.json') if 'BUS' not in s['modes'] and s['stopId'].startswith('jp-japan-rail')]
sta=J('sta.json')['elements'];W=J('wiki.json');KE=J('keihan.json')
N={e['id']:e for e in rel if e['type']=='node'};R={str(e['id']):e for e in rel if e['type']=='relation'}
HINT={'Osaka Metro':'メトロ','JR':'JR','Hankyu':'阪急','Hanshin':'阪神','Keihan':'京阪','Kintetsu':'近鉄','Nankai':'南海','Osaka Monorail':'モノレール','Hankai':'阪堺','Kobe Subway':'神戸市','Kyoto Subway':'京都市','Sanyo':'山陽','Kita-Osaka Kyuko':'北大阪'}
def tim(ten,p,hang=''):
    n=ch(ten);h=HINT.get(hang,'');best=None
    if hang=='Nankai' and n=='なんば':return next(s for s in ST if s['name']=='難波')
    for s in ST:
        k=km(p,(s['lat'],s['lon']))
        if k>1.0:continue
        m=ch(s['name']);raw=unicodedata.normalize('NFKC',s['name'])
        tt=re.findall(r'[(（](.*?)[)）]',raw);d=0
        if m==n:d=0
        elif m.replace('JR','').replace('近鉄','').replace('南海','').replace('阪神','')==n.replace('JR','').replace('近鉄','').replace('南海','').replace('阪神','') :d=.3
        elif ch(n) in('なんば','難波') and m in('なんば','難波','JR難波','大阪難波'):d=.6
        else:continue
        if tt and any(v in tt[0] for v in HINT.values()):d+=-.5 if h and h in tt[0] else .8
        d+=k
        if best is None or d<best[0]:best=(d,s)
    return best and best[1]
lines=[];thieu=[]
for i,ja,en,ky,mau,hang,rid,al in L:
    if rid.startswith('keihan'):ds=[(x['name'],(x['lat'],x['lon'])) for x in KE[int(rid[-1])]]
    else:
        ds=[];seen=set()
        for m in [m for q in rid.split('+') for m in (R[q.strip('r')]['members'][::-1] if q.endswith('r') else R[q]['members'])]:
            e=N.get(m['ref']) if m['type']=='node' else None
            n=e and e.get('tags',{}).get('name')
            if n and ch(n) not in seen:seen.add(ch(n));ds.append((n,(e['lat'],e['lon'])))
    if i=='KTA':
        k=next(i for i,x in enumerate(ds) if '上本町' in x[0]);t=next(x for x in KE[2] if x['name'].startswith('鶴橋'));ds.insert(k+1,('鶴橋',(t['lat'],t['lon'])));u=next(x for x in ST if x['name'].startswith('今里') and '近鉄' in unicodedata.normalize('NFKC',x['name']));ds.insert(k+2,(u['name'],(u['lat'],u['lon'])))
    if i=='NKA':ds=[x for x in ds if ch(x[0]) in('泉佐野','りんくうタウン','関西空港')]
    g=[]
    for n,p in ds:
        s=tim(n,p,hang)
        if not s:thieu.append((ja,n));continue
        if s['stopId'] not in g:g.append(s['stopId'])
    lines.append(dict(id=i,ja=ja,en=en,ky=ky,mau=mau,hang=hang,ga=g,vong=i=='JO',al=[ja]+[a for a in al.split(',') if a]))
print('ga không khớp:',thieu)
SID={s['stopId']:s for s in ST};LG=collections.defaultdict(list)
for l in lines:
    for g in l['ga']:LG[g].append(l)
def chieu(l,a,b):
    g=l['ga']
    if a not in g or b not in g or a==b:return 0
    d=g.index(b)-g.index(a)
    if l['vong']:
        n=len(g);d%=n;return 1 if d<n/2 else -1
    return 1 if d>0 else -1
def so(t):
    t=unicodedata.normalize('NFKC',t);r=set()
    for m in re.finditer(r'(\d+)(?:\s*[〜~\-–]\s*(\d+))?',t):
        a=int(m[1]);b=int(m[2] or a)
        if b<a or b-a>6 or b>40:continue
        r|=set(range(a,b+1))
    return r
def loai(t):
    if re.search('当駅始発|当駅折返|始発',t) and not re.search('普通|快速|急行|特急|各停|各駅',t):return 's'
    f={k for k,p in(('d','普通|各駅停車|各停'),('n','快速|急行|準急'),('t','特急'))if re.search(p,t)}
    return f.pop() if len(f)==1 else 'x'
O=collections.defaultdict(lambda:collections.defaultdict(set))
for r in R.values():
    t=r['tags'].get('name','');q=[N[m['ref']] for m in r['members'] if m['type']=='node' and m['ref'] in N and N[m['ref']].get('tags',{}).get('name')]
    lo='d' if '普通' in t else 't' if '特急' in t else 'n' if re.search('快速|急|快',t) else 'x'
    op=next((h for h,k in HINT.items() if k in unicodedata.normalize('NFKC',t+r['tags'].get('operator','')+r['tags'].get('network',''))),'')
    gs=[tim(e['tags']['name'],(e['lat'],e['lon']),op) for e in q]
    for k in range(len(q)-1):
        ref=q[k]['tags'].get('local_ref')
        a,b=gs[k],gs[k+1]
        if not(ref and a and b) or a is b:continue
        for l in LG[a['stopId']]:
            c=chieu(l,a['stopId'],b['stopId'])
            if c and (not op or op==l['hang']):
                for x in so(ref):O[a['stopId'],l['id'],c][lo].add(x)
# --- Wikipedia
def o_bang(tx):
    tx=re.sub(r'<!--.*?-->','',tx,flags=re.S);tx=re.sub(r'<ref[^>]*/>','',tx);tx=re.sub(r'<ref.*?</ref>','',tx,flags=re.S)
    tx=re.sub(r'\{\{(?:JR西路線記号|近鉄駅番号|駅番号[^|]*)\|[^{}]*\}\}','',tx)
    for _ in range(4):tx=re.sub(r'\{\{(?:[Cc]olor\w*|Nowrap|nowrap|Small|small|Font\w*)\|(?:[^{}]*\|)?([^{}|]*)\}\}',r'\1',tx);tx=re.sub(r'\{\{[^{}]*\}\}','',tx)
    tx=re.sub(r'\[\[(?:ファイル|File|画像|Image):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]','',tx)
    for b in re.findall(r'^\{\|.*?^\|\}',tx,flags=re.S|re.M):yield b
def hang_o(b):
    grid=[];treo={}
    for row in re.split(r'^\|-.*$',b,flags=re.M):
        cs=[]
        for ln in row.split('\n'):
            if ln.startswith(('{|','|}','|+')):continue
            if ln[:1] in '|!' and ln:
                for c in re.split(r'\|\||!!' if ln[0]=='!' else r'\|\|',ln[1:]):cs.append(c)
            elif cs:cs[-1]+='\n'+ln
        if not cs:continue
        out=[];c=0;it=iter(cs)
        while True:
            if c in treo and treo[c][0]>0:
                treo[c][0]-=1;out.append(treo[c][1]);c+=1;continue
            x=next(it,None)
            if x is None:
                if any(k>=c and v[0]>0 for k,v in treo.items()):out.append('');c+=1;continue
                break
            rs=cspan=1;a=re.match(r'^((?:[^|\[]|\[(?!\[))*?)\|(?!\|)(.*)$',x,re.S)
            if a and re.search(r'(span|style|class|align|width|bgcolor|scope|nowrap)',a[1]):
                m=re.search(r'rowspan\s*=\s*"?(\d+)',a[1]);rs=int(m[1]) if m else 1
                m=re.search(r'colspan\s*=\s*"?(\d+)',a[1]);cspan=int(m[1]) if m else 1
                x=a[2]
            for _ in range(min(cspan,12)):
                out.append(x.strip() if _==0 or cspan>1 else '')
                if rs>1:treo[c]=[rs-1,x.strip()]
                c+=1
        grid.append((out,len(cs)))
    return grid
def chu(x):
    x=re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]',r'\1',x);x=re.sub(r"<br\s*/?>",' ',x);x=re.sub(r"<[^>]+>|'''?",'',x);return html.unescape(x).replace('\n',' ').strip()
def dich(x):return [m[0].split('#')[0] for m in re.findall(r'\[\[([^|\]]*)(\|[^\]]*)?\]\]',x)]
V=collections.defaultdict(lambda:collections.defaultdict(set));BIEN={}
THEM=[];trang=collections.defaultdict(set)
for e in sta:
    t=e['tags'];w=t.get('wikipedia','')
    if t.get('railway')=='subway_entrance' or not w.startswith('ja:'):continue
    p=(e.get('lat') or e['center']['lat'],e.get('lon') or e['center']['lon'])
    for s in ST:
        h1=re.search('阪急|阪神|南海|近鉄|JR|京阪|阪堺',w[w.find('('):] if '(' in w else '');h2=re.search('阪急|阪神|南海|近鉄|JR|京阪|阪堺',unicodedata.normalize('NFKC',s['name'])[1:])
        if h1 and h2 and h1[0]!=h2[0]:continue
        if km(p,(s['lat'],s['lon']))<.6 and (ch(s['name'])==ch(t['name']) or ch(s['name'])==ch(w[3:])):trang[w[3:]].add(s['stopId'])
for l in lines:
    for g in l['ga']:
        if any(g in v for v in trang.values()):
            if l['hang']!='Osaka Metro' or any(g in v and l['ja'] in W.get(t,'') for t,v in trang.items()):continue
        n=re.sub(r'[(（].*','',SID[g]['name'])
        for t in(n+'駅 (Osaka Metro)',n+'駅 (大阪府)',n+'駅'):
            if t in W and l['ja'] in W[t]:trang[t].add(g);break
        else:THEM.append((n,l['ja']))
LA={}
for e in sta:
    t=e['tags']
    if t.get('railway')=='subway_entrance':continue
    la=t.get('name:ja-Latn') or t.get('name:ja_rm') or t.get('name:en')
    p=(e.get('lat') or e['center']['lat'],e.get('lon') or e['center']['lon'])
    if la:la=re.sub(r'\s*\(.*|\)','',la).split(' / ')[0].strip()
    if la:
        s=tim(t['name'],p)
        if s:LA.setdefault(s['stopId'],la)
        for s in ST:
            if ch(s['name'])==ch(t['name']) and km(p,(s['lat'],s['lon']))<1:LA.setdefault(s['stopId'],la)
for ti,ids in trang.items():
    if ti not in W:continue
    lh={l['id']:(l,g) for g in ids for l in LG[g]}
    for b in o_bang(W[ti]):
        g=hang_o(b)
        if not g:continue
        bo={int(m[1]) for m in re.finditer(r'(?<!\d)(\d+)(?:番?(?:のりば|線))?は降車専用',unicodedata.normalize('NFKC',chu(b)))};cho={};
        dau=' '.join(chu(c) for c in g[0][0])
        if not re.search('のりば|番線|号線|ホーム',dau) or re.search('系統|バス|担当営業所|停留所',dau) or re.search('系統|高速バス',b):continue
        for cs,_ in g[1:]:
            if len(cs)<2:continue
            t0=chu(cs[0])
            if len(set(cs))==1 or not re.match(r'^[\d０-９]',t0) or len(t0)>12:continue
            tr=so(t0);tat=' '.join(chu(c) for c in cs[1:]);
            for m in re.finditer(r'(\d+)(?:番?(?:のりば|線))?は降車専用',unicodedata.normalize('NFKC',tat)):tr.discard(int(m[1]))
            if re.search('降車専用|到着のみ|降車ホーム|通過|使用停止|臨時',re.sub(r'\d+(?:番?(?:のりば|線))?は降車専用','',unicodedata.normalize('NFKC',tat))) or not tr-bo:continue
            tr-=bo
            ih=next((i for i,c in enumerate(cs[1:],1) if '方面' in chu(c) or '行' in chu(c)[-3:]),None)
            if ih is None:
                ih=next((i for i,c in enumerate(cs[1:],1) if any(ch(x) in {ch(SID[q]['name']) for l,_ in lh.values() for q in l['ga']} for x in re.split('[・、 ]',chu(c)))),None)
            if ih is None:continue
            oh=chu(cs[ih]).split('方面')[0];ten=[ch(x) for x in re.split('[・、 ]',oh) if ch(x)]
            other=' '.join(chu(c) for i,c in enumerate(cs[1:],1) if i!=ih)+' '+chu(cs[ih])
            ot=unicodedata.normalize('NFKC',other);co=[v for v in lh.values() if any((re.search(r'(?<!\w)本線',ot) if a=='本線' else a in ot) for a in map(lambda z:unicodedata.normalize('NFKC',z),v[0]['al']))]
            if not co and len(lh)==1:co=list(lh.values())
            ghi=' '.join(chu(c) for c in cs[ih+1:]);
            for l,a in co:
                c=0
                ten=[{'高野山':'極楽橋','吉野':'橿原神宮前','賢島':'近鉄下田','五十鈴川':'近鉄下田','近鉄名古屋':'近鉄下田','姫路':'須磨','三ノ宮':'三ノ宮'}.get(n,n) for n in ten]
                for n in ten:
                    b2=next((q for q in l['ga'] if ch(SID[q]['name'])==n and q!=a),None)
                    if b2:
                        c=chieu(l,a,b2);break
                if not c:cho.setdefault((a,l['id']),{}).setdefault('?',[]).append((tr,loai(ghi),'・'.join(re.split('[・、 ]+',oh.strip())[:2])))
                if c:
                    V[a,l['id'],c][loai(ghi)]|=tr
                    cho.setdefault((a,l['id']),{}).setdefault(c,1)
                    (ten[0] in {ch(SID[q]['name']) for q in l['ga']} or '高野山' in oh) and BIEN.setdefault((a,l['id'],c),'・'.join(re.split('[・、 ]+',oh.strip())[:2]))
        for (a,li),v in cho.items():
            q=v.get('?',[]);d=[c for c in v if c!='?']
            if len(q)==1 and len(d)==1:
                V[a,li,-d[0]][q[0][1]]|=q[0][0];BIEN.setdefault((a,li,-d[0]),q[0][2])
san={};xung=[];dem=collections.Counter()
for k in set(O)|set(V):
    v,o=V.get(k,{}),O.get(k,{});va=set().union(*v.values()) if v else set();oa=set().union(*o.values()) if o else set()
    if va and oa and not va&oa:xung.append((SID[k[0]]['name'],k[1:],sorted(va),sorted(oa)));dem['lệch']+=1;continue
    src=v if va else o;tatca=va or oa
    out={}
    for lo in 'dntxs':
        x=set(src.get(lo,()))
        if x and va and oa and lo in o and x&o[lo]:x&=o[lo] if lo!='x' else x
        if x:out[lo]=sorted(x)
    out={a:b for a,b in out.items()};out['*']=sorted(tatca)
    dem['2 nguồn' if va and oa else 'wiki' if va else 'osm']+=1
    san['|'.join(map(str,k))]=out
can={(g,l['id'],c) for l in lines for i,g in enumerate(l['ga']) for c in(1,-1) if l['vong'] or 0<=i+c<len(l['ga'])}
id_=lambda t,l:next((g for x in lines if x['id']==l for g in x['ga'] if SID[g]['name']==t),None)
for t,l,c,v,b in(('天王寺','JO',-1,{'d':[14],'n':[17,18],'*':[14,17,18]},None),('難波','NK',1,{'d':[7,8],'n':[5,6],'t':[5,6,9],'*':[5,6,7,8,9]},'和歌山市・関西空港'),('難波','NKK',1,{'d':[1],'n':[2,3,4],'t':[3,4],'*':[1,2,3,4]},'高野山・和泉中央')):
    g=id_(t,l)
    if g:
        san[f'{g}|{l}|{c}']=v
        if b:BIEN[g,l,c]=b
    else:print('TAY_SAN không thấy',t,l)
san[f"{id_('天王寺','JR')}|JR|-1"].update(t=[15],d=[7,8],n=[3,4,15],tay=1)
san[f"{id_('天王寺','JR')}|JR|-1"].pop('s',0)
san[f"{id_('天王寺','JO')}|JO|-1"].update(d=[14],n=[14,17,18],tay=1)
for t,b in(('鶴橋','京橋・大阪'),('大阪城公園','京橋・大阪'),('桜ノ宮','大阪・西九条')):BIEN[id_(t,'JO'),'JO',1]=b
json.dump(sorted(set(THEM)),open(D+'them.json','w'),ensure_ascii=False);print('thiếu trang',len(set(THEM)))
co=[k for k in can if '|'.join(map(str,k)) in san]
print('sân cần',len(can),'có',len(co),dict(dem));print('lệch:',xung[:40])
OS=[k for k in can if k[0] in SID and 34.27<SID[k[0]]['lat']<34.93 and 135.35<SID[k[0]]['lon']<135.7]
print('riêng Osaka',len(OS),sum('|'.join(map(str,k)) in san for k in OS),sum(len(san['|'.join(map(str,k))]['*'])==1 for k in OS if '|'.join(map(str,k)) in san))
ga={}
DE={'難波':'Namba','なんば':'Namba','ＪＲ難波':'JR Namba','大阪難波':'Osaka-Namba','関西空港':'Kansai Airport','大阪阿部野橋':'Osaka-Abenobashi','南海なんば':'Namba'}
TAY={'天王寺駅前':'Tennoji-ekimae','平野(ＪＲ)':'Hirano','あびこ':'Abiko','浜寺公園':'Hamadera-koen','諏訪ノ森':'Suwanomori','高石':'Takaishi'}
for s in ST:
    ga[s['stopId'][len('jp-japan-rail_'):]]=[s['name'],DE.get(s['name']) or LA.get(s['stopId']) or TAY.get(s['name'],''),round(s['lat'],5),round(s['lon'],5)]
print('ga',len(ga),'thiếu tên Latin',[v[0] for k,v in ga.items() if not v[1]][:60])
cua=[[e['tags']['ref'],round(e['lat'],5),round(e['lon'],5)] for e in sta if e['tags'].get('railway')=='subway_entrance' and len(e['tags']['ref'])<=6]
c=lambda g:g.replace('jp-japan-rail_','')
# nguồn giờ tàu ghi sai vị trí hai ga này, lấy theo OpenStreetMap
for k,la,lo in(('9846',34.66872,135.54400),('10048',34.69442,135.47618)):ga[k if k in ga else 'jp-japan-rail_'+k][2:]=[la,lo]
json.dump(dict(ga=ga,line=[{k:([c(x) for x in v] if k=='ga' else v) for k,v in l.items() if k!='al'} for l in lines],san={c(k):v for k,v in san.items()},bien={c('|'.join(map(str,k))):v for k,v in BIEN.items()},cua=cua),open('../du-lieu/osaka.json','w'),ensure_ascii=False,separators=(',',':'))
