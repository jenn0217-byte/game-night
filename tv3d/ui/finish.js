/* Made by tools/one-phone-screens.js from public/ui/finish.js. Do not edit here. */
/*
 * one shared graphics finish for the 3D TV games, so they look like one set. finishLook(T, R, scene, opt):
 * call once, right after the scene's lights are made. It gives a game - real sun shadows where it had
 * none (opt.sun) and characters that cast them; - soft see-through shadows instead of black ones
 * (opt.inten, default.62); - a small sky-and-ground reflection so plastic, wood and gloves shine a
 * little (opt.env, 0 = none); - soft contact shading, a light glow and smooth edges (gfx_block, the
 * Mini Golf finish; opt.fin 0 = none). opt: { ds: scale of the world against metres, env, night, fin,
 * inten, bl, ao, cast: 1 = everything solid casts and receives, maxR: biggest thing that casts,
 * people: 0 = characters keep only their round shadow, once: 1 = shadows drawn once per frame for
 * split screens, sun: { light, w, h, at:[x,y,z], map, bias, nb } } Watches the speed: under ~42 fps
 * the contact shading goes, then the whole screen pass. Nothing about play, cameras or
 * layout changes.
 */
(() => {
  const PHONE = () => (innerWidth < 900 && innerHeight > innerWidth) || innerHeight < 500;
  let slow = 0;
  const KEY = n => n + '-' + ((window.L && L.state && L.state.key) || ''); // each game remembers its own speed
  let fno = 0;
  const tick = () => {
    fno++;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  function envOf(T, R, night) {
    const s = new T.Scene(),
      g = new T.SphereGeometry(10, 24, 16),
      n = g.attributes.position.count,
      c = new Float32Array(n * 3),
      top = new T.Color(night ? '#4a3a78' : '#bcdcff'),
      mid = new T.Color(night ? '#2a2044' : '#f4f1ea'),
      low = new T.Color(night ? '#1a1226' : '#7f8a6c'),
      k = new T.Color();
    for (let i = 0; i < n; i++) {
      const y = g.attributes.position.getY(i) / 10;
      if (y > 0) k.copy(mid).lerp(top, Math.min(1, y * 1.6));
      else k.copy(mid).lerp(low, Math.min(1, -y * 3));
      c[i * 3] = k.r;
      c[i * 3 + 1] = k.g;
      c[i * 3 + 2] = k.b;
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pan = (x, y, z, w, h, v) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 0.94), side: T.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    pan(-4, 7, 4, 4, 3, night ? 6 : 9);
    pan(6, 4, 2, 2, 4, night ? 3 : 4);
    pan(0, 3, -8, 6, 1.2, night ? 2 : 3);
    const pm = new T.PMREMGenerator(R),
      t = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    s.traverse(o => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    return t;
  }
  /*
   * soft round shadows on the ground for far scenery the sun's own shadow does not reach (one cheap
   * draw): list = [[x, z, radius],...]
   */
  let sdT = null; // soft edge for the round shadow under a character
  function softDisc(T) {
    if (sdT) return sdT;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.45, '#ccc');
    g.addColorStop(0.8, '#444');
    g.addColorStop(1, '#000');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return (sdT = new T.CanvasTexture(c));
  }
  function blobs(T, scene, list, dir, op) {
    if (!list.length) return null;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(24,44,60,.85)');
    g.addColorStop(0.55, 'rgba(24,44,60,.6)');
    g.addColorStop(1, 'rgba(24,44,60,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const geo = new T.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    const im = new T.InstancedMesh(
        geo,
        new T.MeshBasicMaterial({
          map: t,
          transparent: true,
          opacity: op || 0.55,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
        list.length,
      ),
      m = new T.Matrix4(),
      q = new T.Quaternion(),
      a = Math.atan2(-dir[1], dir[0]);
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), a);
    list.forEach((b, i) =>
      im.setMatrixAt(
        i,
        m.compose(
          new T.Vector3(b[0] + dir[0] * b[2] * 0.7, b[3] || 0.014, b[1] + dir[1] * b[2] * 0.7),
          q,
          new T.Vector3(b[2] * 1.45, 1, b[2]),
        ),
      ),
    );
    im.frustumCulled = false;
    im.userData.gfinS = 1;
    im.renderOrder = -1;
    im.name = 'gfin-blobs';
    scene.add(im);
    return im;
  }
  window.finishLook = function (T, R, scene, opt) {
    if (!T || !R || !scene) return;
    const O = Object.assign(
        { ds: 1, env: 0.16, hm: 0.82, bl: 0.06, ao: 0.42, fin: 1, inten: 0.62, people: 1, maxR: 7, bb: 0.75 },
        opt || {},
      ),
      phone = PHONE();
    let level = 2;
    slow = +(Visit.get(KEY('gfin-slow')) || 0);
    const S = { blobs: [] };
    try {
      if (O.sun && O.sun.light) {
        const s = O.sun,
          l = s.light,
          c = l.shadow.camera,
          at = new T.Vector3(...(s.at || [0, 0, 0])),
          d = l.position.clone().sub(l.target.position);
        if (s.dist) d.setLength(s.dist);
        l.target.position.copy(at);
        l.position.copy(at).add(d);
        if (!l.target.parent) scene.add(l.target);
        R.shadowMap.enabled = true;
        R.shadowMap.type = T.PCFSoftShadowMap;
        l.castShadow = true;
        const m = phone ? 1024 : s.map || 2048;
        l.shadow.mapSize.set(m, m);
        if (c.isOrthographicCamera) {
          c.left = -s.w;
          c.right = s.w;
          c.top = s.h || s.w;
          c.bottom = -(s.h || s.w);
          c.near = Math.max(0.1, d.length() - (s.deep || 40));
          c.far = d.length() + (s.deep || 40);
          c.updateProjectionMatrix();
        }
        l.shadow.bias = s.bias == null ? -0.0004 : s.bias;
        l.shadow.normalBias = s.nb == null ? 0.03 : s.nb;
        S.sun = l;
      }
      if (O.env && !scene.environment) {
        S.env = envOf(T, R, O.night);
        scene.environment = S.env;
        S.ei0 = scene.environmentIntensity;
        scene.environmentIntensity = O.env;
      }
    } catch (e) {
      console.warn('gfin', e);
    }
    const lights = [];
    scene.traverse(o => {
      if (o.isLight && o.shadow) lights.push([o, o.shadow.intensity]);
    });
    const shadowed = !!(R.shadowMap.enabled && lights.some(l => l[0].castShadow));
    const v3 = new T.Vector3(),
      hemis = [];
    scene.traverse(o => {
      if (o.isHemisphereLight || o.isAmbientLight) hemis.push([o, o.intensity]);
    });
    const look = () => {
      scene.traverse(o => {
        if (!o.isMesh || o.userData.gfinS) return;
        const m = o.material;
        if (!m) return;
        o.userData.gfinS = 1;
        if (m.transparent && m.opacity < 0.02 && m.depthWrite && !Array.isArray(m)) m.depthWrite = false;
        // see-through helper planes left dark edges in the contact shading
        if (!shadowed) return;
        if (o.customDepthMaterial && O.people) {
          if (!o.castShadow) {
            o.castShadow = true;
            S.ppl = 1;
          }
          return;
        }
        if (
          m.isMeshBasicMaterial &&
          m.transparent &&
          o.geometry.type === 'CircleGeometry' &&
          m.color.getHSL({}).l < 0.3 &&
          m.opacity > 0.1 &&
          m.opacity < 0.5 &&
          !m.userData.gfinB &&
          (O.cast || O.people)
        ) {
          m.userData.gfinB = m.opacity;
          S.blobs.push(m);
          m.opacity *= O.bb;
          if (!m.alphaMap && !m.map) {
            m.userData.gfinA = 1;
            m.alphaMap = softDisc(T);
            m.needsUpdate = true;
          }
          return;
        }
        if (
          !O.cast ||
          o.isSkinnedMesh ||
          Array.isArray(m) ||
          m.isMeshBasicMaterial ||
          m.isShaderMaterial ||
          m.side === T.BackSide ||
          o.userData.ink ||
          o.userData.gnbNo
        )
          return;
        o.receiveShadow = true;
        if (
          m.transparent ||
          o.geometry.type === 'PlaneGeometry' ||
          o.geometry.type === 'CircleGeometry' ||
          o.geometry.type === 'RingGeometry'
        )
          return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        o.getWorldScale(v3);
        if (o.geometry.boundingSphere.radius * Math.max(v3.x, v3.y, v3.z) <= O.maxR * O.ds) o.castShadow = true;
      });
    };
    /* once drawn, the light keeps its shadow slot (turning that off mid-game rebuilds every shader: a 3 second
       freeze); the map just stops being drawn */
    const setLights = () => {
      lights.forEach(([l, i0]) => {
        l.shadow.intensity = Math.min(i0, O.inten);
        if (l === S.sun) {
          if (!S.drawn) l.castShadow = !S.nosh;
          if (S.nosh) l.shadow.intensity = 0;
        }
      });
      if (S.env)
        hemis.forEach(([l, i0]) => {
          l.intensity = i0 * O.hm;
        });
      S.blobs.forEach(m => {
        m.opacity = m.userData.gfinB * (S.nosh ? 1 : O.bb);
        if (m.userData.gfinA && !m.alphaMap) {
          m.alphaMap = softDisc(T);
          m.needsUpdate = true;
        }
      });
      if (S.env) scene.environment = S.env;
    };
    /* slow device: the shadows this kit added go off again, the soft round ones stay */
    S.nosh = !!Visit.get(KEY('gfin-nosh'));
    setLights();
    let lastF = -1,
      t0 = 0,
      n = 0,
      lt = 0;
    const r1 = R.render.bind(R);
    R.render = function (sc, cam) {
      if (sc !== scene) return r1(sc, cam);

      const nw = performance.now();
      if (nw - lt > 900 || !lt) {
        lt = nw;
        try {
          look();
        } catch (e) {
          console.warn('gfin look', e);
        }
      }
      if (fno !== lastF) {
        n++;
        if (!S.born) S.born = nw;
        if (nw - S.born < 7000) {
          t0 = nw;
          n = 0;
        } else if (nw - t0 > 3000) {
          const f = (n * 1000) / (nw - t0);
          if (t0 && nw - t0 < 4500 && n > 12 && f < 42 && slow < 2 && level > 0 && !document.hidden) {
            slow++;
            Visit.set(KEY('gfin-slow'), slow);
          }
          if (t0 && nw - t0 < 6000 && n > 2 && S.sun && !S.nosh && !document.hidden && level === 0) {
            S.low = f < 34 ? (S.low || 0) + 1 : 0;
            if (S.low > 1) {
              S.nosh = true;
              Visit.set(KEY('gfin-nosh'), 1);
              setLights();
            }
          }
          t0 = nw;
          n = 0;
        }
      }

      const hold = !!S.sun && S.drawn && S.nosh;
      if (O.once || hold) {
        R.shadowMap.autoUpdate = false;
        if (hold) R.shadowMap.needsUpdate = false;
        else if (fno !== lastF) R.shadowMap.needsUpdate = true;
      } else if (S.sun) R.shadowMap.autoUpdate = true;
      lastF = fno;
      S.drawn = true;
      level = !O.fin || phone ? 0 : 2 - slow;
      return r2(sc, cam);
    };

    const outer = R.render;
    let r2 = r1;
    R.render = r1;
    if (O.fin && !phone)
      try {
        addShine(R, T, scene, { far: O.ds, glow: O.bl, corners: O.ao, smoothCorners: true, level: () => level });
      } catch (e) {
        console.warn('gfin fin', e);
      }
    r2 = R.render;
    R.render = outer;
  };
  window.finishLook.blobs = blobs;
})();
