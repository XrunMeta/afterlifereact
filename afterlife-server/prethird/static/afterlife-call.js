

(function (v_d81f02) {
  "use strict";

  const v_16edc1 = [
    { urls: "stun:stun.cloudflare.com:3478" },
    { urls: "stun:stun.l.google.com:19302" },
  ];

  async function v_b2a158(v_1923fa) {
    try {
      const v_3935b3 = new AbortController();
      setTimeout(() => v_3935b3.abort(), 2500);
      const v_cb35cb = await fetch(v_1923fa, { signal: v_3935b3.signal });
      const v_b75e36 = await v_cb35cb.json();
      if (Array.isArray(v_b75e36.iceServers) && v_b75e36.iceServers.length) return v_b75e36.iceServers;
    } catch (v_37eab7) {  }
    return v_16edc1;
  }

  async function v_965edf(v_328259) {
    const v_f9c914 = v_328259.videoEl;
    const v_12cd99 = new RTCPeerConnection({ iceServers: await v_b2a158(v_328259.iceUrl) });
    const v_32dc97 = v_12cd99.createDataChannel("say");
    const v_f13980 = {
      pc: v_12cd99,
      dc: v_32dc97,
      connected: false,
      send: function (v_8839e3) {
        if (v_32dc97.readyState !== "open") return false;
        try { v_32dc97.send(JSON.stringify(v_8839e3)); return true; } catch (v_37eab7) { return false; }
      },
      close: function () {
        try { v_12cd99.close(); } catch (v_37eab7) {}
      },
    };

    v_32dc97.onmessage = function (v_1d299c) {
      var v_35f85c;
      try { v_35f85c = JSON.parse(v_1d299c.data); } catch (v_37eab7) { return; }
      if (v_328259.onEvent) v_328259.onEvent(v_35f85c);
    };
    v_32dc97.onopen = function () {
      v_f13980.connected = true;
      if (v_328259.onOpen) v_328259.onOpen(v_f13980);
    };
    v_12cd99.addTransceiver("video", { direction: "recvonly" });
    v_12cd99.addTransceiver("audio", { direction: "recvonly" });
    v_12cd99.ontrack = function (v_9e86fd) {
      if (!v_f9c914 || v_f9c914.srcObject === v_9e86fd.streams[0]) return;
      v_f9c914.srcObject = v_9e86fd.streams[0];
      v_f9c914.play().catch(function () {});
    };
    v_12cd99.onconnectionstatechange = function () {
      if (v_328259.onEvent) v_328259.onEvent({ type: "pc", state: v_12cd99.connectionState });
    };

    await v_12cd99.setLocalDescription(await v_12cd99.createOffer());
    await new Promise(function (v_8f00b9) {
      if (v_12cd99.iceGatheringState === "complete") return v_8f00b9();
      var v_8d41d7 = setTimeout(v_8f00b9, 3000);
      v_12cd99.addEventListener("icegatheringstatechange", function () {
        if (v_12cd99.iceGatheringState === "complete") { clearTimeout(v_8d41d7); v_8f00b9(); }
      });
    });
    if (v_328259.isActive && !v_328259.isActive()) {
      v_f13980.close();
      return v_f13980;
    }

    const v_3f4675 = { "Content-Type": "application/json" };
    if (v_328259.token) v_3f4675.Authorization = "Bearer " + v_328259.token;
    const v_eb792a = await fetch(v_328259.offerUrl, {
      method: "POST",
      headers: v_3f4675,
      body: JSON.stringify({
        type: "offer",
        sdp: v_12cd99.localDescription.sdp,
        public: true,
        user_lang: v_328259.lang || "ko",
      }),
    });
    if (!v_eb792a.ok) {
      var v_c99bd2 = "";
      try { v_c99bd2 = (await v_eb792a.json()).error || ""; } catch (v_37eab7) {}
      v_f13980.close();
      var v_49263d = new Error(v_c99bd2 || "offer_failed");
      v_49263d.code = v_c99bd2;
      v_49263d.status = v_eb792a.status;
      throw v_49263d;
    }
    const v_7c0968 = await v_eb792a.json();
    await v_12cd99.setRemoteDescription({ type: v_7c0968.type, sdp: v_7c0968.sdp });
    return v_f13980;
  }

  v_d81f02.AfterlifeCall = { start: v_965edf };
})(window);
