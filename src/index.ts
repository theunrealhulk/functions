
import functions from "firebase-functions";
import * as admin from "firebase-admin";
import express from "express";
import cors from "cors";
import serviceAccount from "../../serviceAccountKey.json";

const app = express();
app.use(cors({origin: true}));
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});
const db = admin.firestore();

// Routes
app.get("/", (req, res) => {
  return res.status(200).send("<h1>Hello World !!</h1>");
});

app.post("/api/create", async (req, res) => {
  try {
    await db.collection("products").doc(req.body.id)
      .create({
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
      });
    return res.status(200).send();
  } catch (err) {
    console.error(err);
    return res.status(500).send(err);
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const document = db.collection("products").doc(req.params.id);
    await document.update({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
    });
    return res.status(201).send();
  } catch (err) {
    console.error(err);
    return res.status(500).send(err);
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const document = db.collection("products").doc(req.params.id);
    await document.delete();
    return res.status(200).send();
  } catch (err) {
    console.error(err);
    return res.status(500).send(err);
  }
});
app.get("/api/products/:id", async (req, res) => {
  try {
    const document = db.collection("products").doc(req.params.id);
    const product = (await document.get()).data();
    return res.status(200).send(product);
  } catch (err) {
    console.error(err);
    return res.status(500).send(err);
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const query = db.collection("products");
    const products: {
      id: string,
      name: string,
      description: string,
      price: number
    }[] = [];
    await query.get().then((querySnapshot) => {
      const docs = querySnapshot.docs;
      for (const doc of docs) {
        const selectedItem = {
          id: doc.id,
          name: doc.data().name,
          description: doc.data().description,
          price: doc.data().price,
        };
        products.push(selectedItem);
      }
    });
    return res.status(200).send(products);
  } catch (err) {
    console.error(err);
    return res.status(500).send(err);
  }
});
exports.app = functions.https.onRequest(app);
