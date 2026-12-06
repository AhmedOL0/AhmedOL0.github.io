(function () {
  function formatTime(value) {
    var total = Math.max(0, Math.round(Number(value) || 0));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  document.querySelectorAll('.demo-shell').forEach(function (shell) {
    var video = shell.querySelector('video');
    var play = shell.querySelector('.demo-play');
    var controls = shell.querySelector('.demo-controls');
    var toggle = shell.querySelector('.demo-toggle');
    var seek = shell.querySelector('.demo-seek');
    var time = shell.querySelector('.demo-time');
    var fullscreen = shell.querySelector('.demo-fullscreen');
    if (!video || !play || !controls || !toggle || !seek || !time || !fullscreen) return;

    // Progressive enhancement: without JS the native controls stay available.
    video.controls = false;
    play.hidden = false;
    controls.hidden = false;

    var playLabel = toggle.getAttribute('data-play-label') || 'Play';
    var pauseLabel = toggle.getAttribute('data-pause-label') || 'Pause';
    var enterFullscreen = fullscreen.getAttribute('data-enter') || 'Fullscreen';
    var exitFullscreen = fullscreen.getAttribute('data-exit') || 'Exit fullscreen';

    function setPlaying(playing) {
      controls.classList.toggle('is-playing', playing);
      toggle.setAttribute('aria-label', playing ? pauseLabel : playLabel);
    }

    function syncTime() {
      if (isFinite(video.duration) && video.duration > 0) {
        seek.max = String(video.duration);
      }
      seek.value = String(video.currentTime || 0);
      var total = isFinite(video.duration) ? video.duration : 0;
      time.textContent = formatTime(video.currentTime) + ' / ' + formatTime(total);
    }

    function startPlayback() {
      video.controls = false;
      var playback = video.play();
      if (playback && playback.catch) {
        playback.catch(function () {
          video.controls = true;
        });
      }
      play.hidden = true;
      if (video.focus) video.focus({ preventScroll: true });
    }

    play.addEventListener('click', startPlayback);

    toggle.addEventListener('click', function () {
      if (video.paused || video.ended) {
        startPlayback();
      } else {
        video.pause();
      }
    });

    video.addEventListener('play', function () {
      setPlaying(true);
      play.hidden = true;
    });

    video.addEventListener('pause', function () {
      setPlaying(false);
    });

    video.addEventListener('ended', function () {
      setPlaying(false);
      play.hidden = false;
      var replay = play.getAttribute('data-replay') || 'Replay';
      var label = play.querySelector('.demo-play-label');
      if (label) label.textContent = replay;
      play.setAttribute('aria-label', replay);
    });

    video.addEventListener('timeupdate', syncTime);
    video.addEventListener('loadedmetadata', syncTime);

    seek.addEventListener('input', function () {
      video.currentTime = Number(seek.value);
      syncTime();
    });

    fullscreen.addEventListener('click', function () {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) {
          var exit = document.exitFullscreen();
          if (exit && exit.catch) exit.catch(function () {});
        }
      } else if (shell.requestFullscreen) {
        var enter = shell.requestFullscreen();
        if (enter && enter.catch) enter.catch(function () {});
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });

    document.addEventListener('fullscreenchange', function () {
      var active = document.fullscreenElement === shell;
      fullscreen.setAttribute('aria-label', active ? exitFullscreen : enterFullscreen);
    });

    setPlaying(false);
    syncTime();
  });
})();
