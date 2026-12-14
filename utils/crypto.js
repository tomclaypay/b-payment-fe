import NodeRSA from "node-rsa";

export const rsaEncrypt = (publicKey, data) => {
  const rsa = new NodeRSA();
  rsa.importKey(atob(publicKey), "public");
  return rsa.encrypt(data, "base64");
};
