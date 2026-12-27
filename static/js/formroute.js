/* FormRoute 联系表单前端提交：拦截表单 POST，以 JSON 方式提交并展示结果 */
(function () {
  'use strict';

  var forms = document.querySelectorAll('form[data-formroute]');

  forms.forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    var buttonText = button ? button.textContent : '';
    var sendingText = form.dataset.sending || 'Sending…';
    var successText = form.dataset.success || 'Thank you for your submission!';
    var errorText = form.dataset.error || 'Submission failed.';
    var rateLimitText = form.dataset.errorRateLimit || errorText;
    var spamText = form.dataset.errorSpam || errorText;
    var email = form.dataset.email || '';

    function show(message, type, withEmail) {
      if (!status) return;
      status.textContent = '';
      status.className = 'form-status ' + (type || '');
      status.hidden = false;

      var span = document.createElement('span');
      span.textContent = message;
      status.appendChild(span);

      if (withEmail && email) {
        status.appendChild(document.createTextNode(' '));
        var link = document.createElement('a');
        link.href = 'mailto:' + email;
        link.textContent = email;
        status.appendChild(link);
      }
    }

    function clearStatus() {
      if (!status) return;
      status.hidden = true;
      status.textContent = '';
      status.className = 'form-status';
    }

    function setBusy(busy) {
      if (!button) return;
      button.disabled = busy;
      button.textContent = busy ? sendingText : buttonText;
    }

    form.addEventListener('input', clearStatus);
    form.addEventListener('change', clearStatus);

    form.addEventListener('submit', function (event) {
      if (!form.getAttribute('action')) return; // 未配置时保持原生行为（fieldset 禁用）
      event.preventDefault();
      clearStatus();
      setBusy(true);

      var payload = new FormData(form);

      fetch(form.getAttribute('action'), {
        method: form.getAttribute('method') || 'POST',
        body: payload,
        headers: { 'Accept': 'application/json' },
        credentials: 'omit'
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            return { ok: response.ok, status: response.status, data: data };
          });
        })
        .then(function (result) {
          var data = result.data || {};
          if (result.ok && data.success !== false) {
            show(data.message || successText, 'is-success', false);
            form.reset();
          } else if (result.status === 429) {
            show(rateLimitText, 'is-error', false);
          } else if (data.reason === 'Spam detected') {
            show(spamText, 'is-error', false);
          } else {
            show(errorText, 'is-error', true);
          }
        })
        .catch(function () {
          show(errorText, 'is-error', true);
        })
        .finally(function () {
          setBusy(false);
        });
    });
  });
})();
