// 'use client' yazılmaz: sunucuda çizilen <head> bu metni doğrudan okur.
export const APPEARANCE_KEY = 'avlu:appearance'

/**
 * Tercihleri sayfa çizilmeden uygular; yoksa koyu temada sayfa bir an beyaz görünür.
 * <head> içine konur. Next.js: `<script dangerouslySetInnerHTML={{ __html: appearanceScript }} />`
 */
export const appearanceScript = `(function(){try{var a=JSON.parse(localStorage.getItem('${APPEARANCE_KEY}'))||{},d=document.documentElement;d.classList.toggle('dark',a.theme==='dark'||(a.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches));if(a.accent)d.dataset.accent=a.accent;if(a.textSize&&a.textSize!=='normal')d.dataset.textSize=a.textSize;if(a.motion==='reduce')d.dataset.motion='reduce'}catch(e){}})()`
