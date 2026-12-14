// Mock EPAY API on port 4010. The `order` value in the page URL picks the scenario,
// e.g. http://localhost:3002/bank?order=two. Unknown values behave like `two`.
// Sequences over time (pending, then paid) are scripted in the specs instead.
import { constants, privateDecrypt } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";

const ORIGIN = "http://localhost:4010";
const FIELDS = "fullname,mobile,email,address,paymentMethodCode,hashId";

const qr =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 8 8"><path fill="#fff" d="M0 0h8v8H0z"/><path d="M1 1h2v2H1zM5 1h2v2H5zM1 5h2v2H1zM4 4h1v1H4zM6 5h1v2H6z"/></svg>'
  );

const banks = [
  {
    bankName: "vietcombank",
    bankFullname: "Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)",
    bankAccountName: "CONG TY TNHH MAU THU",
    bankAccount: "1023456789012",
  },
  {
    bankName: "techcombank",
    bankFullname: "Ngân hàng TMCP Kỹ thương Việt Nam (Techcombank)",
    bankAccountName: "CONG TY TNHH THU HAI",
    bankAccount: "19036688221015",
  },
];

const transfer = (amount, status, n) => ({
  amount,
  status,
  bankCode: "MSB",
  bankName: "MSB",
  bankAccountName: `EPAY NGUYEN VAN MAU ${n}`,
  bankAccountNo: `9680012345${n}`,
  qrUrl: `${qr}#${n}`,
});

// Extra fields per scenario, on top of a pending order.
const scenarios = {
  ok: { status: "SUCCEED" },
  cancel: { status: "CANCELED" },
  error: { status: "ERROR", error: "Card declined by issuer (05)" },
  big: { amount: 1250000000 },
  "return-ok": { status: "SUCCEED", returnUrl: `${ORIGIN}/shop` },
  "return-cancel": { status: "CANCELED", returnUrl: `${ORIGIN}/shop` },
  checkout: { cardTx: { checkoutUrl: `${ORIGIN}/gateway` } },
  "saved-card": { cardTx: { paymentMethodCode: "MASTERCARD" } },
};

export function order(path, scenario) {
  const result = {
    amount: 2500000,
    code: "EP7K29QX",
    ref: "TX-20931",
    status: "PENDING",
    ...scenarios[scenario],
  };
  if (path.startsWith("/virtual"))
    result.vitualTx =
      scenario === "multi"
        ? [
            transfer(1000000, "SUCCEED", 1),
            transfer(1000000, "INITIAL", 2),
            transfer(500000, "INITIAL", 3),
          ]
        : scenario === "big"
          ? transfer(1250000000, "INITIAL", 1)
          : transfer(2500000, "INITIAL", 1);
  else if (!path.startsWith("/card"))
    result.banks = scenario === "one" ? banks.slice(0, 1) : banks;
  return result;
}

function decrypt(data) {
  const key = readFileSync(new URL("./.keys/private.pem", import.meta.url));
  const bytes = Buffer.from(data, "base64");
  const blocks = [];
  for (let i = 0; i < bytes.length; i += 256)
    blocks.push(
      privateDecrypt(
        { key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha1" },
        bytes.subarray(i, i + 256)
      )
    );
  return JSON.parse(Buffer.concat(blocks).toString());
}

function createOrder(data) {
  let form;
  try {
    form = decrypt(data);
  } catch (e) {
    return [400, { message: `Cannot decrypt: ${e.message}` }];
  }
  if (Object.keys(form).join() !== FIELDS)
    return [400, { message: `Unexpected fields: ${Object.keys(form)}` }];
  if (form.hashId === "reject")
    return [400, { message: "Card gateway unavailable" }];
  // Echoed back so a spec can check what was really sent.
  const echo = new URLSearchParams(form);
  return [200, { checkoutUrl: `${ORIGIN}/gateway?${echo}` }];
}

if (process.argv[1]?.endsWith("mock-api.mjs"))
  http
    .createServer(async (req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Headers", "*");
      const send = (status, type, body) =>
        res.writeHead(status, { "Content-Type": type }).end(body);

      if (req.method === "OPTIONS") return res.end();
      if (req.method === "GET")
        return send(200, "text/html", `<h1>mock ${req.url.split("?")[0]}</h1>`);

      let body = "";
      for await (const chunk of req) body += chunk;
      const { data } = JSON.parse(body);

      if (req.url === "/card/deposits/create-order") {
        const [status, result] = createOrder(data);
        return send(status, "application/json", JSON.stringify(result));
      }
      const scenario = decodeURIComponent(data);
      if (scenario === "slow") return; // never answers
      if (scenario === "html500")
        return send(500, "text/html", "<h1>Bad gateway</h1>");
      if (scenario === "missing")
        return send(404, "application/json", '{"message":"Order not found"}');
      send(200, "application/json", JSON.stringify(order(req.url, scenario)));
    })
    .listen(4010, () => console.log(`mock API on ${ORIGIN}`));
