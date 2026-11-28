const fs = require('node:fs');
process.chdir(__dirname);
const read = file => fs.readFileSync(file, 'utf8');
let shell = read('studio-shell.html');

const addButton = (id, label) => `<button type="button" id="${id}" aria-haspopup="dialog" aria-controls="library"><span aria-hidden="true">＋</span> ${label}</button>`;
const library = `<dialog id="library" aria-labelledby="libraryTitle">
  <div class="library-head"><div><div class="eyebrow"><b></b> TEMPLATE LIBRARY</div><h2 id="libraryTitle">场景模板</h2></div><button type="button" id="libraryClose" aria-label="关闭场景模板" title="关闭" autofocus>×</button></div>
  <div id="libraryGrid"></div>
  <footer class="library-foot"><span id="pickedCount" role="status">已选 0 / 11</span><button type="button" id="pickAll">全选</button><button type="button" id="addPicked" class="primary" disabled>确认添加</button></footer>
</dialog>`;
const emptyStage = `<div id="emptyStage"><strong>还没有分镜</strong>${addButton('emptyAdd', '添加第一个场景')}</div>`;
const storyNav = `<nav id="storynav" aria-label="分镜导航"><div class="tlhead"><strong>分镜序列</strong><small id="total"></small></div><div id="rail"></div><p class="project-placeholder">暂无分镜</p></nav>`;

const replacements = [
  ['<body>', '<body class="project-empty">'],
  ['TEMPLATE LIBRARY</div><h2>场景模板 <small>04</small></h2>', `STORYBOARD</div><h2>当前分镜 <small id="sceneCount">0</small></h2>${addButton('addScene', '添加场景')}`],
  ['<h1 id="title">斜向入场', '<h1 id="title">未添加场景'],
  ['V 1.0', 'V 2.0'],
  ['<button id="export"', '<select id="scope" aria-label="视频导出范围"><option value="scene">当前场景</option><option value="film">完整分镜</option></select><button id="export"'],
  ['<button id="repeat"', '<button id="sequence" title="从第一幕开始顺序播放" aria-pressed="false">顺序播放</button><button id="repeat"'],
  ['<div class="art" id="art">', `${emptyStage}<div class="art" id="art">`],
  ['</section></section><section class="inspector">', `<p class="project-placeholder">暂无时间轴</p></section>${storyNav}</section><section class="inspector">`],
  ['</button></h2><fieldset>', '</button></h2><p class="project-placeholder">添加场景后可编辑参数。</p><fieldset>'],
  ['<input id="text" maxlength="100">', '<textarea id="text" rows="2" maxlength="300"></textarea><div id="fontField"><label for="fontPreset">字体</label><select id="fontPreset"><option value="default">模板默认字体</option><option value="outfit">Outfit</option><option value="misans">MiSans</option></select></div><div id="textEffectField" hidden><label for="textEffect">文字动效</label><select id="textEffect"><option value="diagonal">斜向入场</option><option value="fly">右飞入 · 左飞出</option><option value="zoom">缩小入场 · 放大消失</option></select></div><div id="focusFields" hidden><label for="focusTextEffect">文字动效</label><select id="focusTextEffect"><option value="fade">浮现</option><option value="type">逐字</option></select><label for="focusPosition">文字位置</label><select id="focusPosition"><option value="split">上下</option><option value="left">居左</option><option value="right">居右</option><option value="top">上方</option><option value="bottom">下方</option></select><label for="hint">提示文字</label><textarea id="hint" rows="2" maxlength="160"></textarea><label for="clipFile">中央视频 · 静音，最多取前 12 秒</label><input id="clipFile" type="file" accept="video/*" style="max-width:100%"><div class="assetrow"><small id="clipStatus" role="status"></small><button type="button" id="clearClip" hidden>恢复示例</button></div></div><div id="details" hidden><label for="bullets">完成事项（每行一条）</label><textarea id="bullets" rows="3" maxlength="180"></textarea><label for="fileCount">已编辑文件数</label><input type="number" id="fileCount" min="0" max="999"></div>'],
  ['<fieldset><legend><span>02</span> 背景素材', '<fieldset id="materials"><legend><span>02</span> 分镜素材</legend><div id="assetrows"></div><input id="assetfile" type="file" accept="image/*" hidden></fieldset><fieldset><legend><span>03</span> 背景素材'],
  ['<span>03</span> 播放设置', '<span>04</span> 播放设置'],
  ['</fieldset><fieldset id="materials">', `<div id="tokenColors" hidden><div class="labelrow"><label>分词配色</label><button type="button" id="clearTokens">全部跟随基础色</button></div><p class="fieldhint">按空格分词，可为每个词单独指定颜色；未设置的词跟随「文字颜色」。</p><div id="tokenRows"></div></div></fieldset><fieldset id="materials">`],
  ['</main>', `</main>${library}`],
];
for (const [anchor, markup] of replacements) {
  if (!shell.includes(anchor)) throw Error(`Missing shell anchor: ${anchor}`);
  shell = shell.replace(anchor, () => markup);
}
const bundles = {
  STYLE: ['studio.css', 'story.css', 'project.css', 'phase-ui.css'],
  ENGINE: ['card-fonts.js', 'motion-engine.js', 'dark-scenes.js', 'light-scenes.js', 'video-focus.js', 'video-import.js', 'story-engine.js'],
  EXPORT: ['motion-export.js'],
  APP: ['phase-ui.js', 'studio-app.js'],
};
for (const [key, files] of Object.entries(bundles)) {
  shell = shell.replace(`/*${key}*/`, () => files.map(read).join('\n'));
}
shell = shell.replace('__FOCUS_POSTER_DATA__', ()=>'data:image/jpeg;base64,'+fs.readFileSync('focus-poster.jpg').toString('base64'));
const fontFaces = [['MiSans-Normal.woff2','MiSans','400'],['MiSans-Medium.woff2','MiSans','500'],['MiSans-Semibold.woff2','MiSans','600'],['Outfit.ttf','Outfit','100 900']].map(([file,name,weight])=>{const format=file.endsWith('ttf')?'truetype':'woff2';const data=fs.readFileSync(`frameform-fonts/${file}`).toString('base64');return `@font-face{font-family:"Frameform ${name}";font-style:normal;font-weight:${weight};src:url(data:font/${format==='truetype'?'ttf':format};base64,${data}) format("${format}")}`}).join('\n');
shell=shell.replace('</style>',()=>fontFaces+'</style>');
fs.mkdirSync('../studio',{recursive:true});
fs.writeFileSync('../studio/index.html', shell);
