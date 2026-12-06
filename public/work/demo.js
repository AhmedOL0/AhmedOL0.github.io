(function () {
  document.querySelectorAll('.demo-shell').forEach(function (shell) {
    var video = shell.querySelector('video');
    var play = shell.querySelector('.demo-play');
    if (!video || !play) return;

    // Progressive enhancement: without JS the native controls stay available.
    video.controls = false;
    play.hidden = false;

    play.addEventListener('click', function () {
      video.controls = true;
      var playback = video.play();
      if (playback && playback.catch) {
        playback.catch(function () {
          video.controls = true;
        });
      }
      play.hidden = true;
      if (video.focus) video.focus({ preventScroll: true });
    });

    video.addEventListener('ended', function () {
      video.controls = false;
      play.hidden = false;
      var replay = play.getAttribute('data-replay') || 'Replay';
      var label = play.querySelector('.demo-play-label');
      if (label) label.textContent = replay;
      play.setAttribute('aria-label', replay);
    });
  });
})();
