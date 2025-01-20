import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    collection,
    getDocs,
    deleteDoc,
  } from "firebase/firestore";
  import {
    getStorage,
    ref,
    uploadString,
    getDownloadURL,
    deleteObject,
  } from "firebase/storage";
  
  // Save a file to Firestore (metadata) and Cloud Storage (content)
  export const saveFile = async (fileName, content) => {
    const storage = getStorage();
    const firestore = getFirestore();
  
    // Upload file content to Cloud Storage
    const fileRef = ref(storage, `files/${fileName}`);
    await uploadString(fileRef, content);
    console.log("File uploaded to Cloud Storage!");
  
    // Save file metadata to Firestore
    const fileMetadata = {
      name: fileName,
      path: `files/${fileName}`,
      size: content.length,
      type: "text/plain", // Adjust type if necessary
      createdAt: new Date().toISOString(),
    };
    const metadataRef = doc(firestore, "files", fileName);
    await setDoc(metadataRef, fileMetadata);
    console.log("Metadata saved to Firestore!");
  };
  
  // Load a file's content from Cloud Storage
  export const loadFile = async (fileName) => {
    const storage = getStorage();
    const firestore = getFirestore();
  
    // Fetch metadata (optional)
    const metadataRef = doc(firestore, "files", fileName);
    const metadataSnap = await getDoc(metadataRef);
    if (metadataSnap.exists()) {
      console.log("File metadata:", metadataSnap.data());
    } else {
      console.error("File metadata not found!");
    }
  
    // Fetch file content from Cloud Storage
    const fileRef = ref(storage, `files/${fileName}`);
    const fileUrl = await getDownloadURL(fileRef);
    const response = await fetch(fileUrl);
    const content = await response.text(); // Assuming the file is text-based
    return content;
  };
  
  // List all files in Firestore
  export const listFiles = async () => {
    const firestore = getFirestore();
    const filesCollection = collection(firestore, "files");
    const querySnapshot = await getDocs(filesCollection);
    return querySnapshot.docs.map((doc) => doc.data());
  };
  
  // Delete a file from Cloud Storage and Firestore
  export const deleteFile = async (fileName) => {
    const storage = getStorage();
    const firestore = getFirestore();
  
    // Delete file from Cloud Storage
    const fileRef = ref(storage, `files/${fileName}`);
    await deleteObject(fileRef);
    console.log("File deleted from Cloud Storage!");
  
    // Delete metadata from Firestore
    const metadataRef = doc(firestore, "files", fileName);
    await deleteDoc(metadataRef);
    console.log("Metadata deleted from Firestore!");
  };
  