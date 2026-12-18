// Node 22+. Only public city catalogues. No user data leaves the device.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const dir=__dirname,cache=path.join(dir,'public','prices-nn.js'),file=path.join(dir,'Меню Маши.html')
const networks=['Магнит','Пятёрочка','Перекрёсток','Лента','Ашан','Чижик']
const slugs=['magnit','pyaterochka','perekrestok','lenta','ashan','chizhik']
const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})
const group=['moloko','yayca','syr','ptica','bobovye','smetana','farsh-i-polufabrikaty','muka-smesi-dlya-vypechki','zamorozka-yagody','slivochnoe-maslo','delikatesy-i-vetchina','produkty-bystrogo-prigotovleniya','sous','ketchup-tomatnaya-pasta','yabloki','kislomolochka','krupy','hleb','tvorog','makarony','maslo-podsolnechnoe','hlopya-myusli-kashi','ovoshchi','orehi','rybnye-konservy','zamorozka-ovoshchi-griby']
function classify(t,g){
 if(g==="zamorozka-ovoshchi-griby"&&/^картофель/i.test(t)||/^груш.*суш/i.test(t))return
 if(/вкусом|добавлен|корейск|смесь|заменител|маринован|солен|солён|консерв|начинк|обжар|с сахар|шоколад|десерт|печенье|суп |батончик|лапша|по-деревенски|полуфабрикат/i.test(t))return
 if(g==='moloko'&&/^(домик в деревне|княгинино|северная долина|простоквашино|село зел|городецк|княгининское)/i.test(t))return 'Молоко'
 if(g==='smetana')return 'Сметана'
 if(g==='slivochnoe-maslo')return 'Сливочное'
 if(g==='syr'&&/творожный/i.test(t))return 'Кремсыр'
 if(g==='syr'&&/российский|голландский|гауда|тильзитер|полутвердый|полутвёрдый/i.test(t))return 'Сыр'
 if(g==='farsh-i-polufabrikaty'&&/^фарш /i.test(t))return 'Фарш'
 if(g==='ptica'&&/^грудка (индилайт|пава-пава)/i.test(t))return 'Индейка'
 if(g==='yayca'&&/^яйца [сc][012о]/i.test(t))return 'Яйца'
 if(g==='muka-smesi-dlya-vypechki'&&/^мука (макфа|щедрый год|сокольническая)/i.test(t))return 'Мука'
 if(g==='bobovye'&&/^горох /i.test(t))return 'Горох'
 if(g==='bobovye'&&/^чечевица /i.test(t))return 'Чечевица'
 if(g==='delikatesy-i-vetchina'&&/^ветчина /i.test(t))return 'Ветчина'
 if(g==='produkty-bystrogo-prigotovleniya'&&/^картофельное пюре /i.test(t))return 'Пюре'
 if(g==='sous'&&/^соус томатный /i.test(t))return 'Соус'
 if(g==='ketchup-tomatnaya-pasta'&&/^томатная паста /i.test(t))return 'Томатпаста'
 if(g==='zamorozka-yagody'&&!/фрамбини|в глазури/i.test(t))return t.match(/^(клубника|малина|вишня|черника) /i)?.[1]?.replace(/^./,s=>s.toUpperCase())
 if(g==='kislomolochka'&&/^кефир /i.test(t))return 'Кефир'
 if(g==='makarony'&&/макфа|барилла|макарон|barilla|de cecco|maltagliati/i.test(t))return 'Паста'
 if(g==='tvorog'&&/простоквашино|княгининское|северная долина|домик в деревне|село зел/i.test(t))return 'Творог'
 return Object.entries({Тунец:/^тунец /i,Хлеб:/^хлеб /i,Томаты:/^томаты (черри|коктейльные|flamenco|фламенко|сливовидные|розовые)/i,Яблоко:/^яблоки /i,Картофель:/^картофель /i,Паста:/^макароны /i,Гречка:/^(гречка|гречневая крупа) /i,Рис:/^рис (мистраль|националь|prosto|кругло|длинно|увелка)/i,Масло:/^масло подсолнечное /i,Морковь:/^морковь /i,Овсянка:/^(хлопья овсяные|овсяные хлопья|геркулес )/i,Творог:/^творог .* 5%/i,Чечевица:/^чечевица красная/i,Брокколи:/^(капуста )?брокколи /i,Шампиньоны:/^шампиньоны /i,Огурцы:/^огурцы /i,Арахис:/^арахис /i,Лук:/^лук репчатый/i,Изюм:/^изюм /i,Кабачок:/^кабачки /i,Банан:/^бананы /i,Груша:/^груш[аи] /i}).find(([,re])=>re.test(t))?.[0]
}
function put(items,name,price,url,weight,g,until){
 name=name.replaceAll('&amp;','&').replaceAll('&nbsp;',' ').replace(/\s+/g,' ').trim()
 if(g==='yayca'&&/^\d+ шт/.test(weight))weight=(parseInt(weight)*50)+'г'
 const k=classify(name,g),m=weight.replace(/\s+/g,'').match(/(?:(\d+)[хx×])?(\d+(?:[.,]\d+)?)(кг|г|мл|л)$/i)
 if(!k||!m||!(price>0&&price<5000))return
 let size=Number(m[1]||1)*Number(m[2].replace(',','.'))*(/^(кг|л)$/.test(m[3])?1000:1)
 if(!size||size>2200||(/л/.test(m[3])!==['Молоко','Кефир','Масло'].includes(k)))return
 let old=items[k]
 if(!old||old.until<day()&&until>=day()||(old.until>=day())===(until>=day())&&price/size<old.price/old.size)items[k]={name,price,size,url,until}
}
function shop(t,url,g,items,city){
 let stamp=t.match(/Цены обновлены (\d\d)\.(\d\d)\.(\d{4})/)
 const date=stamp?.slice(1).reverse().join('-');if(!date||date<yesterday||date>day()||!t.match(/<title>[^<]+/i)?.[0].includes(city))return
 for(let [,w,p,n] of t.matchAll(/<tr data-v="([^"]*)"[^>]*data-p="([\d.]+)"[^>]*data-s="([^"]+)"/g))put(items,n,+p,url,w||n.match(/\d+ шт/)?.[0]||'',g,date)
}
function promo(t,url,items,city){
 if(!t.match(/<title>[^<]+/i)?.[0].includes(city))return
 let m=t.match(/с (\d+) ?([а-я]+)? по (\d+) ([а-я]+) (\d{4})/i)
 if(!m)return
 let month=v=>'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ').indexOf(v)+1
 let a=month(m[2]||m[4]),b=month(m[4]),iso=(d,n,y)=>[y,('0'+n).slice(-2),('0'+d).slice(-2)].join('-')
 let until=iso(m[3],b,m[5])
 if(!a||!b||day()>until||day()<iso(m[1],a,+m[5]-(a>b?1:0)))return
 for(let part of t.split('</article>')){
 let n=part.match(/class="product__name">\s*([^<]+)</)?.[1]?.trim(),p=part.match(/class="product__price-new">(\d+)<span[^>]*>(\d\d)</)
 if(p&&n)put(items,n,Number(p[1]+'.'+p[2]),url,n,'',until)
 }}
const yesterday=new Date(Date.now()-21*3600000).toISOString().slice(0,10)
let data={},running
try{data=JSON.parse(fs.readFileSync(cache,'utf8').split('window.NN=')[1])}catch{}
async function update(){
 let cities={},jobs=[]
 for(const [city,loc,prefix] of [['Нижний Новгород','Нижнем Новгороде','nn.'],['Москва','Москве',''],['Санкт-Петербург','Санкт-Петербурге','spb.']]){
 let fresh=cities[city]={}
 for(let [i,slug] of slugs.entries()){
 let items=fresh[networks[i]]={}
 jobs.push(['https://'+prefix+'proshoper.ru/actions/'+(i?slug:'magnit-magazin')+(prefix?'/':'/moskva/'),t=>promo(t,'https://'+prefix+'proshoper.ru/actions/'+(i?slug:'magnit-magazin')+(prefix?'/':'/moskva/'),items,city)])
 for(let g of group){
 if(i===5&&!['delikatesy-i-vetchina','sous','produkty-bystrogo-prigotovleniya','farsh-i-polufabrikaty','muka-smesi-dlya-vypechki','hleb','hlopya-myusli-kashi','rybnye-konservy'].includes(g)||g==='yabloki'&&![2,3].includes(i)||g==='ovoshchi'&&i<3)continue
 let url='https://'+prefix+'shopoclick.ru/magazin/'+slug+'/'+g
 jobs.push([url,t=>shop(t,url,g,items,loc)])}}}
 let failures=0
 async function worker(){while(jobs.length){
 let [url,parse]=jobs.shift()
 try{let r=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error'});if(r.ok)parse(await r.text());else failures++}catch{failures++}
 await new Promise(r=>setTimeout(r,350))}}
 await Promise.all([worker(),worker(),worker(),worker()])
 for(let [city,fresh] of Object.entries(cities))for(let n of networks){
 let old=data.cities?.[city]?.[n]||(city==='Нижний Новгород'?data.items?.[n]:null)||{}
 for(let [k,v] of Object.entries(old))if(!fresh[n][k]&&v.until>=(v.url.includes('proshoper')?day():yesterday))fresh[n][k]=v
 console.log(city,n,Object.keys(fresh[n]).length)}
 if(!Object.values(cities).some(c=>Object.values(c).some(o=>Object.keys(o).length)))throw Error('Нет цен')
 data={version:5,day:day(),at:Date.now(),cities,failures}
 fs.writeFileSync(cache,'window.NN='+JSON.stringify(data).replaceAll('<','\\u003c'))
 fs.writeFileSync(path.join(dir,'public','prices.json'),JSON.stringify(data))
}
update()

