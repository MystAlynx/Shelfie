import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,setDoc,onSnapshot,getDoc,getDocs,updateDoc,deleteDoc,addDoc,query,where,orderBy,limit,limitToLast,serverTimestamp,deleteField,arrayUnion,arrayRemove,writeBatch,Bytes} from 'firebase/firestore';
let app,auth,db;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
window.SFB={
 init(conf){app=initializeApp(conf);auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});auth.languageCode='ru';
  try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}catch(e){db=initializeFirestore(app,{})}
  getRedirectResult(auth).catch(e=>{window.SFB.redirectError=e});},
 onUser(cb){return onAuthStateChanged(auth,cb)},
 login(e,p){return signInWithEmailAndPassword(auth,e,p)},
 signup(e,p){return createUserWithEmailAndPassword(auth,e,p)},
 reset(e){return sendPasswordResetEmail(auth,e)},
 logout(){return signOut(auth)},
 async google(){const pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
  // iPhone: вход через переадресацию ломается (Safari блокирует хранилище firebaseapp.com), поэтому всегда окно
  try{return await signInWithPopup(auth,pr)}catch(e){if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'))return signInWithRedirect(auth,pr);throw e}},
 watch(uid,cb,err){return onSnapshot(collection(db,'users',uid,'parts'),s=>cb(s.docChanges().map(c=>({id:c.doc.id,type:c.type,json:(c.doc.data()||{}).json,pending:c.doc.metadata.hasPendingWrites})),s.metadata.fromCache,s.size),err)},
 fs(){return {db,doc,collection,getDoc,getDocs,setDoc,updateDoc,deleteDoc,addDoc,query,where,orderBy,limit,limitToLast,onSnapshot,serverTimestamp,deleteField,arrayUnion,arrayRemove,writeBatch,Bytes}},
 me(){return auth&&auth.currentUser},
 put(uid,id,json){return setDoc(doc(db,'users',uid,'parts',id),{json,t:Date.now()})}
};
