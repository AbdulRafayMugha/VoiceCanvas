import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyCzS4a6GXtFn1pQ0lkk_WCYO3gnNaU8tsk",
    authDomain: "voicecanvas-6999b.firebaseapp.com",
    projectId: "voicecanvas-6999b",
    storageBucket: "voicecanvas-6999b.appspot.com",
    messagingSenderId: "585082588265",
    appId: "1:585082588265:web:7c9cbe8ede85684f7e66f8",
    measurementId: "G-87FGERKGR2"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app; 