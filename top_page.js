var T={"no_players": "لسه مفيش لاعبين", "lb_net": "💵 أغنى اللاعبين", "lb_level": "💼 أعلى المستويات", "lb_msgs": "💬 أكثر رسايل", "lb_streak": "🔥 أطول ستريك", "lb_streak_sub": "أطول سلسلة صور متواصلة · بيتحدث لايف", "cur": "جنيه", "lvl": "لفل", "msgs": "رسالة", "days": "يوم", "lb_fail": "القايمة مش متاحة دلوقتي"};
fetch('/api/public/top?ts='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return fetch('../data.json?ts='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()})}).then(function(d){
  var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
  var fmt=function(n){return Math.round(Number(n)||0).toLocaleString('en-US')};
  var med=['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'];
  var board=function(t,rows,f){
    var h='<div class="card"><h3>'+t+'</h3>';
    if(!rows||!rows.length) return h+'<p class="sub">'+T.no_players+'</p></div>';
    return h+rows.slice(0,10).map(function(r,i){
      var cls=i===0?' g1':(i===1?' g2':(i===2?' g3':''));
      var pre=i<3?'<span class="sl-med">'+med[i]+'</span>':(i+1)+'.';
      var val=f(r);
      return '<div class="lb-row'+cls+'"><span class="sl-l">'+pre+' '+esc(r.name)+'</span>'+(i<3?'<span class="sl-pill">'+val+'</span>':'<b>'+val+'</b>')+'</div>';
    }).join('')+'</div>';
  };
  var sboard=function(t,rows){
    var h='<div class="card"><h3>'+t+'</h3><p class="cs">'+T.lb_streak_sub+'</p>';
    if(!rows||!rows.length) return h+'<p class="sub">'+T.no_players+'</p></div>';
    return h+rows.slice(0,10).map(function(r,i){
      var cls=i===0?' g1':(i===1?' g2':(i===2?' g3':''));
      var pre=i<3?'<span class="sl-med">'+med[i]+'</span>':(i+1)+'.';
      var day=fmt(r.streak)+' '+(Number(r.streak)===1?T.day:T.days);
      return '<div class="lb-row'+cls+'"><span class="sl-l">'+pre+' '+esc(r.name)+'</span>'+(i<3?'<span class="sl-pill">'+day+'</span>':'<b>'+day+'</b>')+'</div>';
    }).join('')+'</div>';
  };
  document.getElementById('topgrid').innerHTML =
    board(T.lb_net, d.top_net, function(r){return fmt(r.net)+' '+T.cur}) +
    board(T.lb_level, d.top_level, function(r){return T.lvl+' '+fmt(r.lvl)}) +
    board(T.lb_msgs, d.top_msgs, function(r){return fmt(r.msgs)+' '+T.msgs}) +
    sboard(T.lb_streak, d.top_streak);
}).catch(function(){var el=document.getElementById('topgrid'); if(el) el.innerHTML='<p class="sub">'+T.lb_fail+'</p>';});
