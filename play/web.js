// Web version only (tools/web-build.cjs). The game handles every key itself; on a link, the browser should.
document.addEventListener('keydown',e=>{if(e.target.closest?.('a'))e.stopPropagation()})
// Some browsers list their voices only after the first question about them.
window.speechSynthesis?.getVoices()
