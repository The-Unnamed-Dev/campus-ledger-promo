import { continueRender, delayRender, staticFile } from 'remotion';

// 字体必须在第一帧渲染前就绪，否则会出现回退字体。
const handle = delayRender('加载字体');

const faces = [
  { family: 'Fredoka', url: staticFile('fonts/Fredoka.ttf'), weight: '300 700' },
  { family: 'Noto Sans SC', url: staticFile('fonts/NotoSansSC-VF.ttf'), weight: '100 900' },
];

Promise.all(faces.map(async (face) => {
  const loaded = new FontFace(face.family, `url(${face.url})`, { weight: face.weight });
  await loaded.load();
  (document.fonts as unknown as { add: (face: FontFace) => void }).add(loaded);
}))
  .then(() => continueRender(handle))
  .catch((error) => {
    console.error('字体加载失败', error);
    continueRender(handle);
  });
