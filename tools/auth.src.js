// Google sign-in for comments. Bundled into assets/auth.js; see README. __TEST__ code is stripped from the real bundle.
import{initializeApp}from'firebase/app';
import{initializeAuth,browserLocalPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,signOut,connectAuthEmulator,signInWithCredential}from'firebase/auth';
window.FathomAuth=cfg=>{
  const auth=initializeAuth(initializeApp(cfg),{persistence:browserLocalPersistence,popupRedirectResolver:browserPopupRedirectResolver});
  if(__TEST__)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  return{
    ready:auth.authStateReady(),
    who:async()=>{const u=auth.currentUser;if(!u)return null;const t=await u.getIdTokenResult();return{uid:u.uid,name:t.claims.name||'Reader',token:t.token}},
    signIn:()=>__TEST__?signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify(window.TESTER))):signInWithPopup(auth,new GoogleAuthProvider()),
    signOut:()=>signOut(auth)};
};
