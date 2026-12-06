/* 글씨체를 앱 안에 넣음 (인터넷 없이도 둥근 글씨체) */
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/m-plus-rounded-1c/700.css';
import '@fontsource/m-plus-rounded-1c/800.css';
import 'pretendard/dist/web/static/pretendard.css';
import ssurround from '@noonnu/cafe24-ssurround/fonts/cafe24ssurround-normal.woff?url';

const face = new FontFace('FPRound', `url(${ssurround}) format('woff')`, {
  unicodeRange: 'U+0000-00FF, U+2000-206F, U+20A9, U+2190-21FF, U+3000-3003, U+3130-318F, U+AC00-D7A3, U+1100-11FF', display: 'swap'
});
face.load().then(f => { document.fonts.add(f); window.dispatchEvent(new Event('resize')); }).catch(() => {});
