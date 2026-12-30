import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "Your api key",
  authDomain: "put it in here",
  projectId: "put it in here",
  storageBucket: "put it in here",
  messagingSenderId: "put it in here",
  appId: "put it in here",
  apiKey: "Put your apikey",
  authDomain: "", // put all your related confiq from firebase here
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
}

export { firebase };
