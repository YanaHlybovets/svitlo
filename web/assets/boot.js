// Runs before the page paints: picks day or night from the last status this
// browser saw, so a building without power doesn't flash a light page first.
(function () {
  var root = document.documentElement;
  var key = "svitlo.power";
  var match = location.pathname.match(/^\/b\/([a-z0-9-]{1,64})/);
  if (match) key += "." + match[1];
  if (/[?&]demo\b/.test(location.search)) key += ".demo";
  try {
    var saved = localStorage.getItem(key);
    if (saved === "off" || saved === "on") root.dataset.power = saved;
    if (localStorage.getItem("svitlo.still") === "1") root.classList.add("still");
  } catch (e) { /* storage blocked: start in day */ }
})();
