"""Builds the Kettle pages. python3 tools/build.py"""
import json,os,html
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
V=2; URL='https://kettlelb.vercel.app/'; WAH='https://wa.me/96171539204'
q=lambda s:html.escape(s,quote=True)
T=lambda en,ar:f'data-en="{q(en)}" data-ar="{q(ar)}">{en}'
S=lambda d,w=2:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" d="{d}"/></svg>'
WA='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.400-.7-2-1.300a7.500 7.500 0 0 1-1.400-1.700c-.1-.2 0-.4.1-.5l.4-.4.3-.4v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.300 1 2.500c.1.2 1.700 2.600 4.100 3.600 1.500.6 2.100.7 2.800.6.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200l-.6-.2z"/></svg>'.replace('00 ',' ') if 0 else S('M4 20l1.300-4A8 8 0 1 1 8.300 18.800zM9 8.500c0 3.500 3 6.500 6.500 6.500l.7-1.800-2.200-1-1 .9c-1-.5-1.700-1.200-2.200-2.200l.9-1-1-2.200z',1.9)
BAG=S('M5 8h14l-1.200 13H6.200zM9 11V6.500a3 3 0 0 1 6 0V11'); IG=S('M8.500 3h7A5.500 5.500 0 0 1 21 8.500v7a5.500 5.500 0 0 1-5.500 5.500h-7A5.500 5.500 0 0 1 3 15.500v-7A5.500 5.500 0 0 1 8.500 3zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM17.300 6.700h.01')
PIN=S('M12 21.500s7-6.300 7-11.700a7 7 0 1 0-14 0c0 5.400 7 11.700 7 11.700zM14.500 9.800a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'); TEL=S('M5 3h4l2 5-2.600 1.700a12 12 0 0 0 5.900 5.900L16 13l5 2v4a2 2 0 0 1-2.200 2A17 17 0 0 1 3 5.200 2 2 0 0 1 5 3z'); CLK=S('M12 7v5.500l3.500 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z')
STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z"/></svg>'
LOGO='<img src="img/logo.webp" width="600" height="207" alt="Kettle">'
LINKS=[('index.html','Home','الرئيسية'),('menu.html','Menu','المنيو'),('index.html#build','Make your own paratha','اعمل باراتا ع ذوقك'),('order.html','Your order','طلبك'),('index.html#visit','Visit us','زورونا')]
def page(name,title,desc,main,cls='',table=False,index=True,ld='',pre=''):
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==name else ""} {T(e,a)}</a>' for h,e,a in LINKS if h not in('order.html','index.html'))
    mob=''.join(f'<a href="{h}" style="--i:{i}" {T(e,a)}</a>' for i,(h,e,a) in enumerate(LINKS))
    right='<button class="lang" id="lang" type="button" aria-label="Switch language">عربي</button>'+('' if table else f'<a class="cart" id="cart" href="order.html" aria-label="Your order">{BAG}<b id="cn">0</b></a><button class="brg" id="brg" type="button" aria-label="Open menu" aria-expanded="false"><i></i><i></i></button>')
    dock='' if table else f'''<div class="dock" id="dock"><a class="btn mr" id="bar" href="menu.html"></a><a class="wa" data-wa target="_blank" rel="noopener" href="{WAH}" aria-label="WhatsApp">{WA}</a></div>
<div class="mob" id="mob" hidden><nav>{mob}</nav><p class="st" data-st><i></i><span></span></p></div>
<dialog class="sheet" id="sheet" aria-labelledby="shn"></dialog>'''
    foot='' if table else f'''<footer><div class="wrap"><a class="flogo" href="index.html">{LOGO}</a><nav><a href="menu.html" {T("Full menu","المنيو كامل")}</a><a href="order.html" {T("Your order","طلبك")}</a><a href="inhousemenu.html" {T("Table menu","منيو الطاولة")}</a><a data-ig href="https://www.instagram.com/kettle.lb/" target="_blank" rel="noopener">Instagram</a></nav><a class="by" href="https://yalawebsite.com" target="_blank" rel="noopener" {T("Website by Yalla Website","الموقع من Yalla Website")}</a></div></footer>'''
    u=URL+('' if name=='index.html' else name)
    open(name,'w').write(f'''<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
{'' if index else '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#5c1210">
<link rel="canonical" href="{u}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{u}"><meta property="og:image" content="{URL}img/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icon.png" type="image/png"><link rel="apple-touch-icon" href="img/icon.png">
<link rel="preload" href="fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>{pre}
<link rel="stylesheet" href="css/site.css?v={V}">
<script>(function(h){{h.classList.add('js');try{{if(localStorage.getItem('kt-lang')==='ar'){{h.lang='ar';h.dir='rtl'}}if(sessionStorage.getItem('kt-pg'))h.classList.add('pg')}}catch(e){{}}}})(document.documentElement)</script>
<script>window.va=window.va||function(){{(window.vaq=window.vaq||[]).push(arguments)}};</script><script defer src="/_vercel/insights/script.js"></script>
{ld}
</head>
<body class="{cls}">
<a class="skip" href="#main" {T("Skip to content","روح عالمحتوى")}</a>
<header class="hd" id="hd"><a class="logo" href="index.html">{LOGO}</a>{'' if table else f'<nav>{nav}</nav>'}<span class="sp"></span>{right}</header>
<div class="annc" data-lv-annc hidden></div><div class="shut" data-lv-closed hidden></div>
<main id="main">{main}</main>
{foot}{dock}
<div class="plate" id="plate" aria-hidden="true"><img src="img/mark.webp" width="400" height="342" alt=""></div>
<div class="sr" id="say" role="status" aria-live="polite"></div>
<script src="js/data.js?v={V}"></script>
<script src="js/live.js?v={V}" data-site="kettle"></script>
<script src="js/app.js?v={V}"></script>
</body></html>''')
LD='<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"FastFoodRestaurant","name":"Kettle","alternateName":"Kettle Karak & Paratha","servesCuisine":["Paratha","Karak chai","Burgers"],"address":{"@type":"PostalAddress","streetAddress":"Sayed Hadi Avenue","addressLocality":"Beirut","addressCountry":"LB"},"telephone":"+96171539204","url":URL,"image":URL+"img/og.jpg","menu":URL+"menu.html","priceRange":"$","openingHours":["Mo-Su 09:30-01:00"],"sameAs":["https://www.instagram.com/kettle.lb/"]})+'</script>'
W=[('smash','Double Smash Burger'),('zingker','Zingker'),('twist','The Twist'),('royal','Royal Brew karak')]
def step(i,id): return f'<div class="step" data-s="{i}" data-item="{id}"><h2 class="nm"></h2><p class="ds"></p><div class="ctas"><b class="pr"></b><button class="btn" type="button" data-add="{id}"><span {T("Add to order","زيد عالطلب")}</span></button></div></div>'
page('index.html','Kettle | Paratha burgers and karak in Beirut','Smash burgers, crispy wraps and breakfast in hot flaky paratha, with karak chai. Sayed Hadi Avenue, Beirut, 9:30 AM to 1 AM. Order on WhatsApp.',f'''
<section class="hero" id="hero"><div class="stage" id="stage" data-n="0">
<div class="copy"><h1 {T("Burgers in hot, flaky paratha.","برغر بباراتا سخنة ومورّقة.")}</h1><p {T("Smash burgers, crispy wraps, breakfast and karak on Sayed Hadi Avenue, Beirut.","سماش برغر، راب كريسبي، ترويقة وكرك عأوتوستراد السيد هادي، بيروت.")}</p><div class="ctas"><a class="btn" href="menu.html"><span {T("Start your order","ابدأ طلبك")}</span></a><span class="st" data-st><i></i><span></span></span></div></div>
{step(1,"zingker")}{step(2,"twist")}{step(3,"royal")}
<div class="disc" aria-hidden="true"><div class="whl" id="whl">{''.join(f'<div class="pt" style="--k:{i}"><img src="img/w-{a}.webp" alt="{b}"{" fetchpriority=high" if i==0 else ""}></div>' for i,(a,b) in enumerate(W))}</div></div>
</div></section>
<section class="sec cream" id="top4"><div class="wrap"><h2 class="rv" {T("Start with these","ابدأ بهودي")}</h2></div><div class="chk" id="picks"></div><div class="wrap end"><a class="btn mr" href="menu.html"><span {T("See the full menu","شوف المنيو كامل")}</span></a></div></section>
<section class="sec wrap" data-lv-offers hidden><h2 class="rv" {T("Offers right now","عروض هلّق")}</h2><div class="ofl" data-lv-list></div></section>
<section class="sec sun" id="deals"><div class="wrap"><h2 class="rv" {T("Bundles that cost less than ordering apart","عروض أرخص من ما تطلبن لحالن")}</h2><div class="dls" id="dls"></div></div></section>
<section class="sec cream" id="build"><div class="wrap bld"><div class="bph rv"><img src="img/plain.webp" width="1000" height="1000" loading="lazy" alt="Two plain parathas on a tray at Kettle"></div><div class="bui" data-build></div></div></section>
<section class="krk" id="karak"><div class="wrap"><div class="kph" aria-hidden="true"><i></i><div id="kim"></div></div><div class="kui"><h2 class="rv" {T("A paratha needs a karak.","الباراتا بدّها كرك.")}</h2><div class="kfl" id="kfl" role="radiogroup" aria-label="Karak"></div><div class="ksz" id="ksz" role="radiogroup" aria-label="Size"></div><div class="ctas"><b class="pr" id="kpr"></b><button class="btn" type="button" id="kad"><span {T("Add to order","زيد عالطلب")}</span></button></div></div></div></section>
<section class="visit" id="visit"><div class="vph rv"><img src="img/cup.webp" width="1200" height="1060" loading="lazy" alt="A cup of Kettle karak over the counter"></div><div class="vtx rv"><h2 {T("Rated 5.0 on Google by 1,235 people","تقييم 5.0 على Google من 1,235 شخص")}</h2><div class="strs" role="img" aria-label="5 out of 5">{STAR*5}</div>
<ul><li><a data-map target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Kettle+Sayed+Hadi+Beirut">{PIN}<span></span></a></li><li><div>{CLK}<span data-hours></span></div></li><li><a data-tel href="tel:+96171539204">{TEL}<span data-phonetxt dir="ltr">71 539 204</span></a></li><li><a data-ig href="https://www.instagram.com/kettle.lb/" target="_blank" rel="noopener">{IG}<span dir="ltr">@kettle.lb</span></a></li></ul><p class="dl" data-lv-delivery hidden></p>
<div class="ctas"><a class="btn mr" href="menu.html"><span {T("Start your order","ابدأ طلبك")}</span></a><span class="st" data-st><i></i><span></span></span></div></div></section>
''','p-home',ld=LD,pre='<link rel="preload" href="img/w-smash.webp" as="image">')
page('menu.html','Menu and prices | Kettle, Beirut','The full Kettle menu with prices: paratha burgers, wraps, breakfast, karak chai, loaded fries, sweet parathas and bundles.',f'''
<div class="mt"><div class="wrap"><h1 {T("Menu","المنيو")}</h1><label class="find">{S("M16 16l5 5M18 10.500a7.500 7.500 0 1 1-15 0 7.500 7.500 0 0 1 15 0z")}<input id="q" type="search" autocomplete="off" data-ph-en="Search the menu" data-ph-ar="فتّش بالمنيو" aria-label="Search the menu"></label></div></div>
<div class="tabs" id="tabs"><div></div></div><div class="list" id="list"></div><p class="none wrap" id="none" hidden {T("Nothing found. Try another word.","ما لقينا شي. جرّب كلمة تانية.")}</p>''','p-menu')
page('order.html','Your order | Kettle','Check your Kettle order and send it on WhatsApp. Pickup or delivery.',f'''
<div class="mt"><div class="wrap"><h1 {T("Your order","طلبك")}</h1></div></div>
<div class="empty wrap" id="empty" hidden><p {T("Nothing here yet.","بعد ما في شي هون.")}</p><a class="btn mr" href="menu.html"><span {T("Pick something from the menu","نقّي شي من المنيو")}</span></a></div>
<form class="ord wrap" id="oform" novalidate><div class="tk"><div id="lines"></div><div class="up" id="more"></div><div class="tot"><span {T("Total","المجموع")}</span><b id="total"></b></div></div>
<div class="fm"><h2 {T("Pickup or delivery","استلام أو توصيل")}</h2><div class="seg"><label><input type="radio" name="t" value="pickup" checked><span {T("Pickup","استلام")}</span></label><label><input type="radio" name="t" value="delivery"><span {T("Delivery","توصيل")}</span></label></div>
<p class="sm" id="dn" hidden {T("We confirm your area and the delivery fee on WhatsApp.","منأكّدلك المنطقة وكلفة التوصيل عالواتساب.")}</p>
<label class="fd"><span {T("Your name","اسمك")}</span><input name="n" autocomplete="name"></label>
<label class="fd" id="af" hidden><span {T("Address","العنوان")}</span><input name="a" autocomplete="street-address" data-ph-en="Area, street, building, floor" data-ph-ar="المنطقة، الشارع، البناية، الطابق"></label>
<label class="fd"><span {T("Notes (optional)","ملاحظات (إذا بدّك)")}</span><textarea name="o" rows="3" data-ph-en="No pickles, extra sauce..." data-ph-ar="بلا كبيس، صوص زيادة..."></textarea></label>
<p class="err" id="err" role="alert"></p><button class="btn send" type="submit">{WA}<span {T("Send order on WhatsApp","ابعت الطلب عالواتساب")}</span></button>
<p class="sm" {T("WhatsApp opens with your order written. Just tap send.","الواتساب بيفتح والطلب مكتوب. بس كبّس إرسال.")}</p><p class="sm clo" id="clo"></p></div></form>''','p-order',index=False)
page('inhousemenu.html','Table menu | Kettle','Kettle table menu.',f'<h1 class="sr" {T("Table menu","منيو الطاولة")}</h1><div class="tbl wrap" id="tbl"></div>','p-table',table=True,index=False)
print('built')
