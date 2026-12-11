/* Renders the mock lobby and auction over each background, and the pause control. */
(function () {
  var owners = [["MI","Asha","Admin",""],["RCB","Ravi","","you"],["CSK","Meera","",""],["KKR","Dev","",""]];
  function rows(extra) {
    return owners.map(function (o, i) {
      return '<li class="row' + (o[3] ? " you" : "") + '"><span class="ab' + (o[2] ? " admin" : "") + '">' + o[0] + '</span><span><span class="nm">' + o[1] +
        (o[2] ? ' <span class="badge">Admin</span>' : "") + (o[3] ? ' <span class="badge you">You</span>' : "") + '</span><span class="sm">' + (extra ? ["Leading at ₹3.50cr","Bidding","Priced out of this lot","Squad 1 of 15"][i] : ["Locked in","Locked in","Picking","Not joined yet"][i]) + '</span></span><span class="v">' + (extra ? ["₹92.00cr","₹98.50cr","₹93.00cr","₹100.00cr"][i] : "") + '</span></li>';
    }).join("");
  }
  var teams = ["MI","RCB","CSK","KKR","DC","SRH","RR","PBKS","GT","LSG"];
  var lobby = '<div class="grid lobby"><section class="card" aria-labelledby="l1"><p class="kick">Lobby</p><h1 class="t" id="l1">Sunday League</h1><p class="muted" style="margin:6px 0 16px">4 of 10 owners joined</p><p class="sm">Lobby code</p><p class="plate">K7M2QX</p><div style="display:flex;gap:10px;margin-top:14px"><button class="btn alt" type="button">Copy code</button><button class="btn alt" type="button">Share</button></div></section>' +
    '<div class="grid"><section class="card" aria-labelledby="l2"><h2 class="h" id="l2">Pick your franchise</h2><ul class="fr">' + teams.map(function (t, i) { return '<li class="' + (i === 1 ? "mine" : i < 4 ? "taken" : "") + '">' + t + '</li>'; }).join("") + '</ul><button class="btn" type="button" style="margin-top:16px;width:100%">Lock RCB</button></section>' +
    '<section class="card" aria-labelledby="l3"><h2 class="h" id="l3" style="margin-bottom:12px">Owners</h2><ul class="list">' + rows(false) + '</ul></section></div></div>';
  var auc = '<p class="kick">Auction</p><h1 class="t" style="margin-bottom:16px">Sunday League</h1><section class="card" aria-label="Auction progress" style="margin-bottom:16px"><ul class="tiles"><li class="tile"><b>3</b><span class="sm">Sold</span></li><li class="tile"><b>1</b><span class="sm">Unsold</span></li><li class="tile"><b>3</b><span class="sm">Left</span></li></ul></section>' +
    '<div class="grid auc"><section class="card" aria-labelledby="a1"><p class="kick">On the block</p><h2 class="t" id="a1" style="margin-top:6px">Hardik Pandya</h2><div class="pills"><span class="pill">All-rounder</span><span class="pill m">Marquee</span></div><dl class="figs"><div class="fig"><dt class="sm">Base price</dt><dd>₹2.00cr</dd></div><div class="fig"><dt class="sm">Current bid</dt><dd style="color:var(--lime)">₹3.50cr</dd></div></dl><div class="timer"><b>3</b><span class="track"><i></i></span><span class="sm">Time left</span></div><button class="btn bid" type="button">Bid ₹4.00cr</button></section>' +
    '<section aria-labelledby="a2"><h2 class="h" id="a2" style="margin-bottom:12px">Owners</h2><ul class="list">' + rows(true) + '</ul></section></div>';
  var app = document.getElementById("app");
  function show(which) {
    app.innerHTML = which === "auction" ? auc : lobby;
    document.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === which)); });
    document.body.dataset.view = which;
  }
  document.querySelectorAll(".seg button").forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.view); }); });
  var p = document.querySelector(".pause");
  p.addEventListener("click", function () {
    var on = p.getAttribute("aria-pressed") !== "true";
    p.setAttribute("aria-pressed", String(on)); p.textContent = on ? "Resume background motion" : "Pause background motion";
    if (on) document.body.setAttribute("data-paused", ""); else document.body.removeAttribute("data-paused");
  });
  show(location.hash === "#auction" ? "auction" : "lobby");
})();
