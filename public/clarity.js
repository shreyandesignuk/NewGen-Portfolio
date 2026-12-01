(function (window, document, name, tag, projectId) {
  window[name] = window[name] || function () {
    (window[name].q = window[name].q || []).push(arguments);
  };
  var script = document.createElement(tag);
  script.async = true;
  script.src = 'https://www.clarity.ms/tag/' + projectId;
  var firstScript = document.getElementsByTagName(tag)[0];
  firstScript.parentNode.insertBefore(script, firstScript);
})(window, document, 'clarity', 'script', 'zmdtymp44i');
