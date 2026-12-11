/* Roda antes da página aparecer: liga as animações e aplica o tema salvo, sem piscar. */
document.documentElement.classList.add("js");try{const m=localStorage.getItem("ls-theme");if(m==="light"||m==="dark")document.documentElement.dataset.theme=m}catch(e){}
