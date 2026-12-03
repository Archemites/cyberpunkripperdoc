(function () {
  window.CPR = window.CPR || {};
  window.CPR.UI = window.CPR.UI || {};

  // Moldura 5:6, mesma proporção do retrato na tela e na ficha impressa.
  var OUT_W = 500;
  var OUT_H = 600;

  window.CPR.UI.openPhotoCrop = function (file, onDone, onError) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onerror = function () { URL.revokeObjectURL(url); if (onError) onError(); };
    img.onload = function () { buildDialog(img, url, onDone); };
    img.src = url;
  };

  function buildDialog(img, url, onDone) {
    var dlg = document.createElement('dialog');
    dlg.className = 'crop-dialog';
    dlg.setAttribute('aria-label', 'Recortar foto');
    dlg.innerHTML =
      '<h3 class="crop-title">Recortar Foto</h3>' +
      '<canvas class="crop-canvas" width="' + OUT_W + '" height="' + OUT_H + '"></canvas>' +
      '<p class="crop-hint">Arraste para posicionar. Use a barra ou a roda do mouse para o zoom.</p>' +
      '<input type="range" class="crop-zoom" min="1" max="4" step="0.01" value="1" aria-label="Zoom">' +
      '<div class="crop-actions">' +
        '<button type="button" class="btn btn-sm" data-crop="cancel">Cancelar</button>' +
        '<button type="button" class="btn btn-sm btn-primary" data-crop="ok">Usar Foto</button>' +
      '</div>';

    var canvas = dlg.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var slider = dlg.querySelector('.crop-zoom');
    var cover = Math.max(OUT_W / img.naturalWidth, OUT_H / img.naturalHeight);
    var zoom = 1;
    var x = (OUT_W - img.naturalWidth * cover) / 2;
    var y = (OUT_H - img.naturalHeight * cover) / 2;
    var drag = null;

    function draw() {
      var w = img.naturalWidth * cover * zoom;
      var h = img.naturalHeight * cover * zoom;
      x = Math.min(0, Math.max(OUT_W - w, x));
      y = Math.min(0, Math.max(OUT_H - h, y));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, OUT_W, OUT_H);
      ctx.drawImage(img, x, y, w, h);
    }

    function setZoom(next) {
      next = Math.min(4, Math.max(1, next));
      // mantém o centro da moldura parado enquanto o zoom muda
      x = OUT_W / 2 - (OUT_W / 2 - x) * (next / zoom);
      y = OUT_H / 2 - (OUT_H / 2 - y) * (next / zoom);
      zoom = next;
      slider.value = zoom;
      draw();
    }

    slider.addEventListener('input', function () { setZoom(Number(slider.value)); });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    }, { passive: false });

    canvas.addEventListener('pointerdown', function (e) {
      drag = { px: e.clientX, py: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var ratio = OUT_W / canvas.clientWidth;
      x += (e.clientX - drag.px) * ratio;
      y += (e.clientY - drag.py) * ratio;
      drag = { px: e.clientX, py: e.clientY };
      draw();
    });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('pointercancel', function () { drag = null; });

    dlg.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-crop]');
      if (!btn) return;
      if (btn.getAttribute('data-crop') === 'ok') onDone(canvas.toDataURL('image/jpeg', 0.88));
      dlg.close();
    });
    dlg.addEventListener('close', function () { URL.revokeObjectURL(url); dlg.remove(); });

    document.body.appendChild(dlg);
    draw();
    dlg.showModal();
  }
})();
