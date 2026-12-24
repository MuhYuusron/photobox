// Client-side AI Face Landmark tracking using MediaPipe Tasks Vision (ESM CDN)
// Computes normalized face anchors (headTop, forehead, eyes, cheeks, nose, mouth, chin, rollAngle)
(function () {
  const MEDIAPIPE_ESM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';
  const WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

  class StudioFaceTrack {
    constructor() {
      this.videoLandmarker = null;
      this.imageLandmarker = null;
      this.status = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
      this.lastError = null;
      this.lastVideoTime = -1;
      this.lastAnchor = null;
      this.lastDetectMs = 0;
      this._initPromise = null;
    }

    async init() {
      if (this.status === 'ready') return true;
      if (this._initPromise) return this._initPromise;

      this.status = 'loading';
      this._initPromise = (async () => {
        try {
          const vision = await import(MEDIAPIPE_ESM);
          const filesetResolver = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);

          this.videoLandmarker = await vision.FaceLandmarker.createFromOptions(filesetResolver, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'GPU'
            },
            runningMode: 'VIDEO',
            numFaces: 1,
            minFaceDetectionConfidence: 0.45,
            minFacePresenceConfidence: 0.45,
            minTrackingConfidence: 0.45
          });

          this.status = 'ready';
          return true;
        } catch (gpuErr) {
          // Fallback to CPU delegate if WebGL/GPU delegate fails
          try {
            const vision = await import(MEDIAPIPE_ESM);
            const filesetResolver = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);
            this.videoLandmarker = await vision.FaceLandmarker.createFromOptions(filesetResolver, {
              baseOptions: {
                modelAssetPath: MODEL_URL,
                delegate: 'CPU'
              },
              runningMode: 'VIDEO',
              numFaces: 1,
              minFaceDetectionConfidence: 0.45,
              minFacePresenceConfidence: 0.45,
              minTrackingConfidence: 0.45
            });
            this.status = 'ready';
            return true;
          } catch (err) {
            console.warn('FaceLandmarker init failed:', err);
            this.status = 'error';
            this.lastError = err;
            this._initPromise = null;
            return false;
          }
        }
      })();

      return this._initPromise;
    }

    async ensureImageLandmarker() {
      if (this.imageLandmarker) return this.imageLandmarker;
      try {
        const vision = await import(MEDIAPIPE_ESM);
        const filesetResolver = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);
        this.imageLandmarker = await vision.FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'CPU'
          },
          runningMode: 'IMAGE',
          numFaces: 1,
          minFaceDetectionConfidence: 0.4
        });
        return this.imageLandmarker;
      } catch (err) {
        console.warn('Image FaceLandmarker init failed:', err);
        return null;
      }
    }

    // Convert 478 normalized landmarks into geometric anchors (with optional horizontal mirroring)
    extractAnchor(lm, mirror = false) {
      if (!lm || lm.length < 400) return null;

      const pt = (idx) => {
        const p = lm[idx];
        return {
          x: mirror ? 1 - p.x : p.x,
          y: p.y
        };
      };

      const leftEyeOuterRaw = pt(33);
      const rightEyeOuterRaw = pt(263);
      const leftEye = mirror ? rightEyeOuterRaw : leftEyeOuterRaw;
      const rightEye = mirror ? leftEyeOuterRaw : rightEyeOuterRaw;

      const leftTempleRaw = pt(234);
      const rightTempleRaw = pt(454);
      const leftSide = mirror ? rightTempleRaw : leftTempleRaw;
      const rightSide = mirror ? leftTempleRaw : rightTempleRaw;

      const leftCheekRaw = pt(116);
      const rightCheekRaw = pt(345);
      const cheekL = mirror ? rightCheekRaw : leftCheekRaw;
      const cheekR = mirror ? leftCheekRaw : rightCheekRaw;

      const underEyeLRaw = pt(118);
      const underEyeRRaw = pt(347);
      const underEyeL = mirror ? underEyeRRaw : underEyeLRaw;
      const underEyeR = mirror ? underEyeLRaw : underEyeRRaw;

      const foreheadTop = pt(10);
      const foreheadMid = pt(151);
      const noseTip = pt(1);
      const upperLip = pt(13);
      const lowerLip = pt(14);
      const chin = pt(152);

      const eyeCenter = {
        x: (leftEye.x + rightEye.x) / 2,
        y: (leftEye.y + rightEye.y) / 2
      };
      const mouthCenter = {
        x: (upperLip.x + lowerLip.x) / 2,
        y: (upperLip.y + lowerLip.y) / 2
      };

      const dx = rightEye.x - leftEye.x;
      const dy = rightEye.y - leftEye.y;
      const roll = Math.atan2(dy, dx);

      const faceWidth = Math.hypot(rightSide.x - leftSide.x, rightSide.y - leftSide.y);
      const faceHeight = Math.hypot(chin.x - foreheadTop.x, chin.y - foreheadTop.y);

      // Up vector from chin to foreheadTop
      const vx = foreheadTop.x - chin.x;
      const vy = foreheadTop.y - chin.y;
      const vLen = Math.hypot(vx, vy) || 1;
      const upX = vx / vLen;
      const upY = vy / vLen;

      const headTop = {
        x: foreheadTop.x + upX * (faceHeight * 0.24),
        y: foreheadTop.y + upY * (faceHeight * 0.24)
      };

      return {
        detected: true,
        roll,
        faceWidth,
        faceHeight,
        headTop,
        forehead: {
          x: (foreheadTop.x + foreheadMid.x) / 2,
          y: (foreheadTop.y + foreheadMid.y) / 2
        },
        eyeCenter,
        leftEye,
        rightEye,
        cheekL,
        cheekR,
        underEyeL,
        underEyeR,
        noseTip,
        mouthCenter,
        chin,
        leftSide,
        rightSide
      };
    }

    // Smooth jitter slightly between frames
    smoothAnchor(prev, next, alpha = 0.58) {
      if (!prev || !next) return next;
      const lerp = (a, b) => a + (b - a) * alpha;
      const lerpPt = (p1, p2) => ({ x: lerp(p1.x, p2.x), y: lerp(p1.y, p2.y) });
      // Shortest angle interpolation
      let dAngle = next.roll - prev.roll;
      while (dAngle > Math.PI) dAngle -= Math.PI * 2;
      while (dAngle < -Math.PI) dAngle += Math.PI * 2;
      return {
        detected: true,
        roll: prev.roll + dAngle * alpha,
        faceWidth: lerp(prev.faceWidth, next.faceWidth),
        faceHeight: lerp(prev.faceHeight, next.faceHeight),
        headTop: lerpPt(prev.headTop, next.headTop),
        forehead: lerpPt(prev.forehead, next.forehead),
        eyeCenter: lerpPt(prev.eyeCenter, next.eyeCenter),
        leftEye: lerpPt(prev.leftEye, next.leftEye),
        rightEye: lerpPt(prev.rightEye, next.rightEye),
        cheekL: lerpPt(prev.cheekL, next.cheekL),
        cheekR: lerpPt(prev.cheekR, next.cheekR),
        underEyeL: lerpPt(prev.underEyeL, next.underEyeL),
        underEyeR: lerpPt(prev.underEyeR, next.underEyeR),
        noseTip: lerpPt(prev.noseTip, next.noseTip),
        mouthCenter: lerpPt(prev.mouthCenter, next.mouthCenter),
        chin: lerpPt(prev.chin, next.chin),
        leftSide: lerpPt(prev.leftSide, next.leftSide),
        rightSide: lerpPt(prev.rightSide, next.rightSide)
      };
    }

    // Real-time detection on <video> element (throttled ~28ms for smooth FPS)
    detectVideo(videoEl, mirror = false) {
      if (this.status !== 'ready' || !this.videoLandmarker) return this.lastAnchor;
      if (!videoEl || videoEl.readyState < 2) return null;

      const now = performance.now();
      if (videoEl.currentTime === this.lastVideoTime && now - this.lastDetectMs < 80) {
        return this.lastAnchor;
      }
      this.lastVideoTime = videoEl.currentTime;
      this.lastDetectMs = now;

      try {
        const res = this.videoLandmarker.detectForVideo(videoEl, now);
        if (res.faceLandmarks && res.faceLandmarks.length > 0) {
          const raw = this.extractAnchor(res.faceLandmarks[0], mirror);
          this.lastAnchor = this.smoothAnchor(this.lastAnchor, raw, 0.55);
        } else {
          this.lastAnchor = null;
        }
      } catch (err) {
        // Ignore transient video frame errors
      }
      return this.lastAnchor;
    }

    // One-shot detection on an uploaded image/canvas
    async detectImage(sourceEl) {
      const lm = await this.ensureImageLandmarker();
      if (!lm) return null;
      try {
        const res = lm.detect(sourceEl);
        if (res.faceLandmarks && res.faceLandmarks.length > 0) {
          return this.extractAnchor(res.faceLandmarks[0], false);
        }
      } catch (err) {
        console.warn('detectImage error:', err);
      }
      return null;
    }

    // Default synthetic anchor (used for Demo mode silhouette portrait when no real face exists)
    getDemoAnchor() {
      return {
        detected: true,
        isDemo: true,
        roll: 0,
        faceWidth: 0.21,
        faceHeight: 0.27,
        headTop: { x: 0.5, y: 0.34 },
        forehead: { x: 0.5, y: 0.40 },
        eyeCenter: { x: 0.5, y: 0.48 },
        leftEye: { x: 0.44, y: 0.48 },
        rightEye: { x: 0.56, y: 0.48 },
        cheekL: { x: 0.43, y: 0.54 },
        cheekR: { x: 0.57, y: 0.54 },
        underEyeL: { x: 0.445, y: 0.515 },
        underEyeR: { x: 0.555, y: 0.515 },
        noseTip: { x: 0.5, y: 0.53 },
        mouthCenter: { x: 0.5, y: 0.59 },
        chin: { x: 0.5, y: 0.64 },
        leftSide: { x: 0.395, y: 0.49 },
        rightSide: { x: 0.605, y: 0.49 }
      };
    }

    // Convert normalized anchor coords (for 4:3 cover-cropped region) to canvas pixel coords
    mapToRect(anchor, x, y, w, h, sourceAspect = 4 / 3) {
      if (!anchor) return null;
      const dRatio = w / h;
      let ox = 0, oy = 0, rw = w, rh = h;
      if (sourceAspect > dRatio) {
        rw = h * sourceAspect;
        ox = (w - rw) / 2;
      } else {
        rh = w / sourceAspect;
        oy = (h - rh) / 2;
      }
      const mp = (p) => ({ x: x + ox + p.x * rw, y: y + oy + p.y * rh });
      return {
        detected: anchor.detected,
        roll: anchor.roll,
        faceWidth: anchor.faceWidth * rw,
        faceHeight: anchor.faceHeight * rh,
        headTop: mp(anchor.headTop),
        forehead: mp(anchor.forehead),
        eyeCenter: mp(anchor.eyeCenter),
        leftEye: mp(anchor.leftEye),
        rightEye: mp(anchor.rightEye),
        cheekL: mp(anchor.cheekL),
        cheekR: mp(anchor.cheekR),
        underEyeL: mp(anchor.underEyeL),
        underEyeR: mp(anchor.underEyeR),
        noseTip: mp(anchor.noseTip),
        mouthCenter: mp(anchor.mouthCenter),
        chin: mp(anchor.chin),
        leftSide: mp(anchor.leftSide),
        rightSide: mp(anchor.rightSide)
      };
    }
  }

  window.StudioFaceTrack = new StudioFaceTrack();
})();
