import { useState, useEffect } from 'react'
export function usePWAInstall(){
 const [deferredPrompt,setDeferredPrompt]=useState(null),[showBanner,setShowBanner]=useState(false)
 useEffect(()=>{
  if(window.matchMedia('(display-mode: standalone)').matches)return
  const handler=e=>{e.preventDefault();setDeferredPrompt(e);try{if(sessionStorage.getItem('exambrain-install-dismissed'))return}catch{}setShowBanner(true)}
  const installed=()=>{setShowBanner(false);setDeferredPrompt(null)}
  window.addEventListener('beforeinstallprompt',handler);window.addEventListener('appinstalled',installed)
  return()=>{window.removeEventListener('beforeinstallprompt',handler);window.removeEventListener('appinstalled',installed)}
 },[])
 function dismiss(){setShowBanner(false);try{sessionStorage.setItem('exambrain-install-dismissed','1')}catch{}}
 async function install(){if(!deferredPrompt)return;const prompt=deferredPrompt;setDeferredPrompt(null);try{await prompt.prompt();await prompt.userChoice}catch{}finally{dismiss()}}
 return {showBanner,install,dismiss}
}
