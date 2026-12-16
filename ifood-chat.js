// Starts the official iFood Widget with the ids passed by the desktop app (they are not secrets).
// Authorization happens inside the Widget ("Ir para o Portal do Parceiro") and has no deadline,
// so the Widget is never hidden while waiting.
(function () {
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  var params = new URLSearchParams(window.location.search)
  var widgetId = String(params.get('widgetId') || '').trim()
  var merchantIds = String(params.get('merchantIds') || '').split(',')
    .map(function (value) { return value.trim().toLowerCase() })
    .filter(function (value, index, all) { return UUID.test(value) && all.indexOf(value) === index })
    .slice(0, 10)
  var status = document.getElementById('status')
  var say = function (text) { status.textContent = text; status.hidden = !text }

  if (!UUID.test(widgetId) || merchantIds.length === 0) {
    say('Configure o Widget ID e as lojas do iFood antes de abrir o chat.')
    return
  }
  if (!window.iFoodWidget) {
    say('Não foi possível carregar o Widget do iFood. Confira a internet e tente novamente.')
    return
  }

  var slow = window.setTimeout(function () {
    say('O iFood ainda está carregando o chat. Se aparecer o botão do Portal do Parceiro, autorize por lá.')
  }, 15000)
  window.iFoodWidget.ready.then(function () {
    window.clearTimeout(slow)
    say('')
  })
  Promise.resolve()
    .then(function () { return window.iFoodWidget.init({ widgetId: widgetId, merchantIds: merchantIds, autoShow: true, containerSelector: '#widget' }) })
    .catch(function (error) {
      window.clearTimeout(slow)
      say('O iFood recusou abrir o chat: ' + (error && error.message ? error.message : 'erro desconhecido') + '. Confira o Widget ID e as lojas.')
    })
})()
