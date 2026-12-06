(function(){try{var p=localStorage.getItem('lang');var cur='ar';var def='en';
if(p&&p!==cur&&["en", "ar"].indexOf(p)>-1&&!location.search.includes('nolang')&&!document.referrer.startsWith(location.origin)){location.replace(p===def?'https://mjarrahm2006.github.io/':'https://mjarrahm2006.github.io/'+p+'/');}}catch(e){}})();
function setLang(c){try{localStorage.setItem('lang',c)}catch(e){}}
